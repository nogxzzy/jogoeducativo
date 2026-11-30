    function tradeLedger() {
      if (chronicle.trade.day !== worldDay) chronicle.trade = {day:worldDay,items:{}};
      return chronicle.trade.items;
    }

    function shopHours(key,id) {
      const start = {market:7,weapons:8,armors:8,alchemy:9,bakery:6,stable:7,refine:8}[key] ?? 0;
      const end = {market:chronicle.fair.route==='open'?22:20,weapons:18,armors:19,alchemy:21,bakery:17,stable:18,refine:18}[key] ?? 24;
      const hour = worldClockMinutes/60;
      const essential = key==='market' && ['hp_pot','sp_pot','seeds'].includes(id);
      return {open:essential || (hour>=start && hour<end),start,end};
    }

    function buyPrice(id) {
      const base=ITEMS_DB[id].price;
      const pressure=tradeLedger()[id]||0;
      const multipliers = (1+pressure*0.035) * (hasTalent('balanca')?0.91:1)
        * (1-Math.min(0.08,Math.max(0,chronicle.regional[currentRegionId]||0)*0.002))
        * (chronicle.charter.route==='village' && currentRegionId==='village' ? 0.95 : 1);
      return Math.max(1,Math.ceil(base*multipliers));
    }

    function salePrice(id) {
      const base=ITEMS_DB[id].price;
      const pressure=tradeLedger()[id]||0;
      const factor=hasTalent('feira') ? 0.57 : 0.50;
      return Math.max(1,Math.floor(base*(factor+pressure*0.016)));
    }

    function recordTrade(id, count) {
      const ledger=tradeLedger();
      ledger[id]=Math.max(-5,Math.min(5,(ledger[id]||0)+count));
      earnProfession('trade',1);
    }

    function purchaseCatalogItem(key,id) {
      if (!SHOPS_CATALOG[key]?.items.includes(id) || !shopHours(key,id).open) return false;
      if (!buyShopItem(id,buyPrice(id))) return false;
      recordTrade(id,1);
      return true;
    }

    function sellTradedStack(stack) {
      const item=stack && Object.hasOwn(ITEMS_DB,stack.id) ? ITEMS_DB[stack.id] : null;
      if (!item || item.protected || !sellShopItem(stack,salePrice(stack.id))) return false;
      recordTrade(stack.id,-1);
      return true;
    }
