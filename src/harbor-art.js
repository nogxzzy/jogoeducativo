    const harborDeck={left:17.75,right:35.4,top:25.5,bottom:29.2};
    const harborMoorings=[
      {x:20.85,z:25.7,scheme:'vermilion',beat:0.3,scale:1},
      {x:30.7,z:24.2,scheme:'jade',beat:2.9,scale:0.77},
      {x:34.3,z:26.05,scheme:'indigo',beat:4.5,scale:0.67}
    ];
    const harborLamps=[[18.4,28.6],[24.4,28.6],[31.5,28.6],[35,28.6],[24.3,34],[29.6,34]];
    const harborWood=['#413b37','#655146','#86684e','#aa815a','#c19668','#d3ae78'];

    function isHarborDeck(x,z) {
      return x>=harborDeck.left && x<=harborDeck.right && z>=27.6 && z<=harborDeck.bottom;
    }

    function paintPixelShape(ctx,color,points) {
      const first=Math.min(...points.map(p=>p[1]));
      const last=Math.max(...points.map(p=>p[1]));
      ctx.fillStyle=color;
      for(let y=first;y<last;y++){
        const cross=[];
        for(let i=0;i<points.length;i++){
          const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length];
          if((y1<=y && y2>y)||(y2<=y && y1>y)) cross.push(x1+(y-y1)*(x2-x1)/(y2-y1));
        }
        cross.sort((a,b)=>a-b);
        for(let i=0;i+1<cross.length;i+=2){
          const x=Math.ceil(cross[i]);
          ctx.fillRect(x,y,Math.max(1,Math.floor(cross[i+1])-x+1),1);
        }
      }
    }

    function paintHarborDeck(ctx,x,y,width,height,phase) {
      const R=(color,ox,oy,w,h)=>pixelRect(ctx,color,x+ox,y+oy,w,h);
      R('#224a496c',3,5,width+8,height+9);
      R(harborWood[0],0,0,width,height+3);
      for(let row=2;row<height;row+=5){
        const line=seededPixel(row,phase,11);
        R(harborWood[2+line%3],1,row,width-2,4);
        R(harborWood[3+line%3],1,row,width-2,1);
        for(let col=7+(line%5);col<width-5;col+=18){
          const grain=seededPixel(row,col,phase);
          R(harborWood[0],col,row+1,1,3);
          R('#e6b98180',col+2,row+2,3+grain%9,1);
          R('#4c423b85',col+4,row+3,2+grain%5,1);
        }
      }
      R(harborWood[1],0,height,width,3);
      R(harborWood[4],1,0,width-2,2);
      for(let col=4;col<width;col+=22){
        R('#514a42',col,-4,5,9);
        R('#ba9268',col,-5,4,2);
        R('#e4b98e',col+1,-6,2,1);
        R('#483b32',col+3,-2,1,6);
      }
    }

    function paintHarborStone(ctx,width,height) {
      const stones=['#635f55','#777063','#888474','#a19b84','#b6ab91'];
      for(let y=0;y<height;y+=7){
        for(let x=-8+(y%14?4:0);x<width;x+=11){
          const h=seededPixel(x,y,9);
          const start=Math.max(0,x), span=Math.min(width-start,10-Math.max(0,-x));
          pixelRect(ctx,stones[h%3+1],start,y,span,6);
          pixelRect(ctx,stones[4],start+1,y,Math.max(0,span-3),1);
          pixelRect(ctx,stones[0],start+2,y+5,Math.max(0,span-3),1);
          if(h%5===0) pixelRect(ctx,'#6f8070',start+3,y+3,2,2);
        }
      }
    }

    function makeHarborGround() {
      const canvas=document.createElement('canvas');
      canvas.width=464;
      canvas.height=224;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      const x0=14*tilePixels, z0=23*tilePixels;
      const X=x=>Math.round(x*tilePixels-x0), Z=z=>Math.round(z*tilePixels-z0);
      ctx.save();
      ctx.translate(X(17.75),Z(29.2));
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(282,0); ctx.lineTo(282,22); ctx.lineTo(241,29);
      ctx.lineTo(217,42); ctx.lineTo(187,41); ctx.lineTo(167,33); ctx.lineTo(118,35);
      ctx.lineTo(80,49); ctx.lineTo(34,44); ctx.lineTo(0,31); ctx.closePath(); ctx.clip();
      pixelRect(ctx,'#655f53',0,0,282,49);
      paintHarborStone(ctx,282,49);
      ctx.restore();

      for (let i=0;i<9;i++){
        const px=X(17.75)+i*31,py=Z(29.2);
        pixelRect(ctx,'#4b514f',px,py+4,29,12);
        pixelRect(ctx,'#7c7d6a',px,py+2,28,4);
        pixelRect(ctx,'#a6a18a',px,py+2,6,2);
        pixelRect(ctx,'#303d3d',px+6,py+8,16,8);
        pixelRect(ctx,'#586357',px+7,py+5,13,3);
        pixelRect(ctx,'#8d8770',px+2,py+11,3,5);
      }
      paintHarborDeck(ctx,X(17.75),Z(27.85),282,22,11);
      paintHarborDeck(ctx,X(21.1),Z(25.5),21,38,23);
      paintHarborDeck(ctx,X(30.45),Z(25.6),22,36,39);
      for (const col of [18.5,24.4,27.8,31.5,35.1]){
        const x=X(col), y=Z(28.7);
        pixelRect(ctx,'#423a32',x,y-8,6,13);
        pixelRect(ctx,'#ad845e',x+1,y-7,3,8);
        pixelRect(ctx,'#d8ae77',x,y-9,6,2);
        pixelLine(ctx,'#dfbd86',x-1,y-4,x+6,y-2);
      }
      for(let i=0;i<30;i++){
        const h=seededPixel(i,72,3);
        const side=i%2 ? 1 : -1;
        const x=X(i%2?35.7:17.3)+side*(h%25);
        const y=Z(28.4)+(h>>>8)%124;
        pixelRect(ctx,'#33574872',x-1,y+1,5,2);
        pixelLine(ctx,'#496f4b',x,y+2,x-1,y-4-h%6);
        pixelLine(ctx,'#698451',x+1,y+2,x+3,y-3-h%5);
        if(h%6===0) pixelRect(ctx,'#d5b77d',x-2,y-4-h%6,3,2);
      }
      for (const [a,b,c,d] of [[18.7,27.4,20.52,25.65],[22.2,26.2,22.5,25.1],[31.55,26.38,33.12,26.5]]) {
        pixelLine(ctx,'#403a32',X(a),Z(b)+1,X(c),Z(d)+1,2);
        pixelLine(ctx,'#bd9a6a',X(a),Z(b),X(c),Z(d));
      }
      return canvas;
    }

    function makeHarborShip(scheme,reflection=false){
      const canvas=document.createElement('canvas');
      canvas.width=104; canvas.height=76;
      const ctx=canvas.getContext('2d');
      const sail={vermilion:['#824651','#bb625c','#e9a27c','#ffcc98'],jade:['#2e595e','#4b8f87','#83c4ae','#d6e2ad'],
        indigo:['#5c4d7c','#7a6ba6','#a49cc5','#d3c7d6']}[scheme];
      const shape=(color,points)=>paintPixelShape(ctx,color,points);
      if(reflection){
        pixelEllipse(ctx,'#1f514e98',52,50,43,7);
        for(let i=0;i<7;i++){
          const spread=43-i*5;
          pixelRect(ctx,i%2?'#bb936f40':'#c5d0ad35',53-spread,51+i*2,spread*2,1);
          pixelRect(ctx,sail[1]+'54',49-i%3*3,52+i*2,10+i,1);
        }
        return canvas;
      }
      shape('#233734',[[5,46],[96,43],[91,54],[75,62],[30,64],[14,57]]);
      shape('#54453c',[[8,45],[96,41],[89,53],[75,59],[32,60],[17,55]]);
      shape('#936b50',[[7,44],[97,40],[91,46],[77,53],[28,55],[13,50]]);
      shape('#c79b6d',[[7,42],[23,39],[78,37],[97,39],[90,44],[75,48],[26,50],[11,47]]);
      shape('#735744',[[22,41],[77,38],[88,40],[77,44],[26,47],[16,44]]);
      pixelLine(ctx,'#eed1a0',14,47,76,45);
      pixelLine(ctx,'#e1b77d',76,45,96,39);
      pixelLine(ctx,'#b17e58',27,56,80,52);
      pixelLine(ctx,'#d39962',31,58,74,55);
      for(let i=0;i<5;i++){
        const x=32+i*9,y=52-Math.floor(i/2);
        pixelRect(ctx,'#3f4237',x,y,4,3);
        pixelRect(ctx,'#dba675',x,y-1,4,1);
      }
      pixelRect(ctx,'#503d35',50,6,4,37);
      pixelRect(ctx,'#d2a26c',51,5,1,36);
      pixelLine(ctx,'#685243',53,6,92,40);
      pixelLine(ctx,'#ae8b61',49,7,16,43);
      shape(sail[0],[[32,13],[75,10],[74,32],[65,39],[27,36],[32,27]]);
      shape(sail[1],[[33,14],[72,12],[71,30],[62,36],[30,34],[34,26]]);
      shape(sail[2],[[38,15],[69,13],[67,27],[59,31],[35,29],[37,25]]);
      pixelLine(ctx,sail[3],34,15,71,12);
      for(let i=0;i<4;i++) pixelLine(ctx,sail[0]+'82',38+i*8,16,35+i*8,32);
      pixelLine(ctx,'#473439',75,18,94,35);
      shape(sail[0],[[76,18],[90,33],[79,35]]);
      shape(sail[2],[[77,20],[88,32],[79,33]]);
      pixelLine(ctx,sail[3],78,22,84,30);
      pixelLine(ctx,'#d8b681',32,12,77,10,2);
      pixelLine(ctx,'#cbb07f',51,11,48,37);
      for(let i=0;i<3;i++) pixelRect(ctx,sail[3],46+i*5,22+i%2,3,1);
      shape('#e4c484',[[52,4],[67,4],[63,7],[57,8],[52,7]]);
      return canvas;
    }

    function harborCanvas(painter,key,create) {
      if(!painter.harborArt.has(key)) painter.harborArt.set(key,create());
      return painter.harborArt.get(key);
    }

    function drawHarborGround(painter,time) {
      if(!painter.visible(25,29,255)) return;
      const ctx=painter.ctx;
      const frame=uiSettings.environment? Math.floor(time*5):0;
      for(const boat of harborMoorings){
        const x=Math.round(boat.x*tilePixels-painter.left);
        const y=Math.round(boat.z*tilePixels-painter.top);
        const bob=Math.round(Math.sin(frame*0.54+boat.beat)*1.1);
        const w=Math.round(104*boat.scale),h=Math.round(76*boat.scale);
        if(uiSettings.reflections>0){
          const art=harborCanvas(painter,boat.scheme+'-ref',()=>makeHarborShip(boat.scheme,true));
          ctx.drawImage(art,x-Math.round(w/2),y+3+bob-Math.round(h*0.61),w,h);
        }
      }
      const ground=harborCanvas(painter,'ground',makeHarborGround);
      ctx.drawImage(ground,14*tilePixels-painter.left,23*tilePixels-painter.top);
    }

    function paintHarborCrate(ctx,x,y,size=14) {
      pixelRect(ctx,'#342f2a7d',x-2,y-2,size+5,5);
      pixelRect(ctx,'#514237',x,y-size,size,size);
      pixelRect(ctx,'#a88156',x+1,y-size+1,size-2,size-3);
      pixelRect(ctx,'#cfaa72',x+1,y-size+1,size-2,2);
      pixelLine(ctx,'#75573e',x+2,y-size+4,x+size-3,y-4,2);
      pixelRect(ctx,'#4a3e34',x+2,y-3,size-4,1);
    }

    function makeHarborPennants(span,phase){
      const art=document.createElement('canvas');
      art.width=span+4;art.height=42;
      const ctx=art.getContext('2d');
      const flags=['#c07b5b','#e0b979','#698f82','#ab796e'];
      for(let k=0;k<=10;k++){
        const part=k/10,xx=Math.round(1+span*part);
        const yy=Math.round(13+Math.sin(part*Math.PI)*10);
        if(k===0||k===10) pixelRect(ctx,'#655346',xx,10,2,29);
        if(k===10) continue;
        const nextY=13+Math.sin((k+1)*Math.PI/10)*10;
        const nextX=Math.round(1+span*(k+1)/10);
        pixelLine(ctx,'#69594b',xx,yy,nextX,nextY);
        for(let row=0;row<6;row++){
          const width=5-Math.floor(row/2)*2;
          const swing=Math.round(Math.sin(phase*Math.PI/4+k)*row*0.23);
          pixelRect(ctx,flags[k%4],xx+3+swing,yy+1+row,width,1);
        }
      }
      return art;
    }

    function queueHarborDetails(painter,add,time,useModels=false) {
      if(!painter.visible(25,29,255)) return;
      const ctx=painter.ctx;
      const motion=uiSettings.environment?time:0;
      if(!useModels) for(const boat of harborMoorings) add(boat.x,boat.z,(x,y)=>{
        const art=harborCanvas(painter,boat.scheme,()=>makeHarborShip(boat.scheme));
        const w=Math.round(art.width*boat.scale),h=Math.round(art.height*boat.scale);
        const bob=Math.round(Math.sin(motion*2.7+boat.beat)*1.1);
        ctx.drawImage(art,x-Math.round(w/2),y-Math.round(h*0.61)+bob,w,h);
        if(uiSettings.environment && uiSettings.reflections>1) {
          const phase=(motion*0.65+boat.beat)%1;
          pixelRect(ctx,'#99ccc199',x-10+phase*14,y+13,5,1);
          pixelRect(ctx,'#d0e5bf5e',x+7-phase*12,y+16,8,1);
        }
      },110);
      if(!useModels) for(const [x,z,size] of [[18.4,29.1,15],[18.8,29.5,12],[27.9,29.1,13],[28.45,29.3,15],[31,32.8,13],[30.6,33,11],[25.05,34,14],[29.1,34.6,11]]) {
        add(x,z,(px,py)=>paintHarborCrate(ctx,px,py,size));
      }
      if(!useModels) for(const [x,z] of harborLamps) add(x,z,(px,py)=>{
        pixelRect(ctx,'#52463b',px-1,py-26,3,25);
        pixelRect(ctx,'#ad9366',px-1,py-24,1,22);
        pixelRect(ctx,'#544538',px-4,py-28,9,3);
        const sway=Math.round(Math.sin(motion*1.4+x)*1.2);
        pixelRect(ctx,'#433a34',px+sway-4,py-25,9,10);
        pixelRect(ctx,'#bb885c',px+sway-3,py-24,7,7);
        pixelRect(ctx,daylight<0.65?'#ffe4a1':'#dbc38b',px+sway-2,py-23,5,5);
        pixelRect(ctx,'#695342',px+sway,py-24,1,7);
      });
      add(22.9,29.8,(x,y)=>{
        pixelRect(ctx,'#5b4a39',x-14,y-11,28,10);
        pixelRect(ctx,'#c9a77a',x-13,y-13,25,3);
        pixelRect(ctx,'#7a5b47',x-11,y-9,22,4);
        for(let i=0;i<5;i++) pixelRect(ctx,['#aa8d70','#e7c987','#8faaa0'][i%3],x-10+i*4,y-9,i%2+2,2);
      });
      for(const [a,b,z] of [[17.9,24.5,30],[28.35,35.4,30]]) {
        const x=(a+b)/2;
        const span=Math.round((b-a)*tilePixels);
        add(x,z,(px,py)=>{
          const phase=Math.floor(motion*3.44)%8;
          const art=harborCanvas(painter,'pennants'+span+'/'+phase,()=>makeHarborPennants(span,phase));
          ctx.drawImage(art,Math.round(px-span/2)-1,py-40);
        },100);
      }
    }
