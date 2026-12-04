    const jointAtlas=new Map();
    const combatPoseNames={
      idle:'Em guarda',attack:'Golpe',heavy:'Golpe pesado',special:'Habilidade',cast:'Conjuração',
      bow:'Arco',stride:'Deslocamento',support:'Proteção',block:'Defesa',hurt:'Reação',dodge:'Esquiva',victory:'Vitória'
    };

    function combatPose(actor,time) {
      const action=actor.action;
      if (action) {
        const elapsed=action.visualTime;
        const index=elapsed<action.marker
          ? Math.min(3,Math.floor(elapsed/action.marker*4))
          : 4+Math.min(3,Math.floor((elapsed-action.marker)/(action.duration-action.marker)*4));
        return {kind:action.kind,index:reducedMotion&&index!==4?index<4?2:6:index,facing:action.facing};
      }
      const state=actor.sprite.state;
      if (state==='hurt'||state==='dodge') return {kind:state,index:actor.sprite.timer>.13?5:2,facing:actor.facing};
      if (actor.victoryPose>0) return {kind:'victory',index:actor.victoryPose>.35?4:7,facing:actor.facing};
      if (actor.blocking) return {kind:'block',index:3,facing:actor.facing};
      if (state==='walk'&&combatTimeline.active) {
        return {kind:'stride',index:Math.floor(actor.sprite.timer*12)%8,facing:actor.facing};
      }
      if (state==='idle'&&combatTimeline.active) {
        return {kind:'idle',index:reducedMotion?0:Math.floor(time*4+(actor===player?0:3))%8,facing:actor.facing};
      }
      return null;
    }

    const attackShoulders=[0,-1,-2,-2,3,3,1,0];
    const attackHands=[[-4,1],[-8,-2],[-13,-4],[-16,-6],[17,-4],[15,2],[8,5],[2,8]];
    const bowHands=[[-2,8],[1,5],[5,1],[9,-1],[11,-1],[12,-2],[9,0],[4,5]];
    const poseBreath=[0,0,-1,-1,-1,-1,0,0];
    const strideBoots=[[-3,3,0,1],[-2,3,2,0],[0,2,4,0],[2,0,2,0],
      [3,-3,1,0],[3,-2,0,2],[2,0,0,4],[0,2,0,2]];
    const strideArms=[-5,-4,-2,1,5,4,2,-1];

    function makeJointFrame(outfit,weapon,row,kind,i) {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=64;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      if(drawIllustratedHero(ctx,outfit,row,kind,i,weapon)) return canvas;
      const source=heroReferenceImages.get(outfit);
      const profile=sprites.getPreset(outfit);
      const front=row===0,back=row===3,side=!front&&!back,dir=row===1?-1:1;
      const color=outfit==='agnes'?'#32664e':'#304c3d';
      const tint=outfit==='agnes'?'#58a980':'#4c8765';
      const trim='#dcb780',skin='#dfa88c',outline='#191a20',shadow='#224037';
      const weaponColor=weapon==='dagger'?'#d6d4ea':weapon==='special'?'#e0e970':'#d9e8e5';
      const drawing=kind==='bow';
      const attack=['attack','heavy','special','cast'].includes(kind);
      const support=kind==='support'||kind==='victory';
      const stride=kind==='stride',swing=stride?strideArms[i]:0;
      const lean=kind==='dodge'?3:kind==='hurt'?-3:attack?attackShoulders[i]:drawing?(i<4?-1:1):stride?2:0;
      const lift=kind==='dodge'?3:kind==='idle'?poseBreath[i]:attack&&i===4?-1:stride&&i%4===2?-2:0;
      const center=32+lean*dir, chest=36+lift;
      const arms=attack?attackHands[i]:drawing?bowHands[i]:support?[6,-10]:kind==='block'?[6,-2]:kind==='hurt'?[-5,5]:[1+swing,i<4?8:7];
      const handX=center+arms[0]*dir,handY=chest+arms[1];
      const otherX=drawing?center+(i<4?-7:-2)*dir:support?center-8*dir:center-(7+swing)*dir;
      const otherY=drawing?chest+(i<4?0:4):support?chest-5:chest+10;
      const centerOffset=side?2:5;
      const imageX=row*64;
      const cut=(x,y,w,h,dx,dy)=>ctx.drawImage(source,imageX+x,y,w,h,Math.round(dx),Math.round(dy),w,h);
      if (!source) {
        sprites.drawFrame(ctx,outfit,row,attack||drawing||support?i>=4?6:1:i%2,false,weapon);
        return canvas;
      }

      // Coat, knees and boots are drawn separately so the stance can settle on the ground.
      const clothTail=lean+((kind==='idle'&&i>3)?1:0)-Math.round(swing*.68);
      pixelPolygon(ctx,outline,[[center-8,chest-3],[center+8,chest-3],[41-clothTail*dir,53],[37-clothTail*dir,56],[31,52],[22-clothTail*dir,56],[21-clothTail*dir,50]]);
      pixelPolygon(ctx,shadow,[[center-7,chest-2],[center+6,chest-2],[39-clothTail*dir,52],[36-clothTail*dir,54],[30,49],[23-clothTail*dir,54]]);
      pixelLine(ctx,trim,23-clothTail*dir,53,30,49,1);
      const step=kind==='dodge'?3:attack&&i===4?2:0;
      if (stride) {
        const [left,right,liftLeft,liftRight]=strideBoots[i];
        cut(24,49,8,12,24+left*dir,49-liftLeft);
        cut(32,49,8,12,32+right*dir,49-liftRight);
      } else {
        cut(24,49,8,12,24-step*dir,49);
        cut(32,49,8,12,32+step*dir,49-Math.max(0,lift));
        if (side) cut(23,49,16,12,23+step*dir,49);
      }

      const drawArm=(sx,sy,hx,hy,far=false)=>{
        const ex=Math.round((sx+hx)/2+(far?-2:2)*dir);
        const ey=Math.round((sy+hy)/2+(hy<sy?2:-1));
        pixelLine(ctx,outline,sx,sy,ex,ey,5);
        pixelLine(ctx,outline,ex,ey,hx,hy,5);
        pixelLine(ctx,far?shadow:color,sx,sy,ex,ey,3);
        pixelLine(ctx,far?color:tint,ex,ey,hx,hy,3);
        pixelRect(ctx,outline,hx-2,hy-2,5,5);
        pixelRect(ctx,skin,hx-1,hy-1,3,3);
      };
      drawArm(center-centerOffset*dir,chest,otherX,otherY,true);
      cut(side?24:25,31,side?15:14,19,center-(side?8:7),31+lift);
      if (back) cut(24,34,16,17,center-8,34+lift);
      cut(16,6,32,26,16+lean*dir,6+lift);
      if (outfit==='agnes') {
        const hair=stride?Math.round(swing/3):i%4===2?1:0;
        cut(row===1?35:18,28,6,9,(row===1?35:18)+lean*dir-hair*dir,28+lift);
      }
      if (!back && kind==='idle' && i===6 && !side)
        pixelLine(ctx,profile.hairDark||'#49352d',center-4,27+lift,center+4,27+lift,1);
      drawArm(center+centerOffset*dir,chest,handX,handY);
      if (kind==='block') {
        pixelPolygon(ctx,outline,[[handX-6,handY-7],[handX+5,handY-7],[handX+6,handY+3],[handX,handY+9],[handX-7,handY+3]]);
        pixelPolygon(ctx,'#678f95',[[handX-4,handY-5],[handX+4,handY-5],[handX+4,handY+2],[handX,handY+6],[handX-5,handY+2]]);
        pixelLine(ctx,trim,handX,handY-4,handX,handY+4,1);
      } else if (drawing || weapon==='bow') {
        const x=handX+3*dir,y=handY-1;
        const stringX=x-(drawing&&i===3?9:4)*dir;
        pixelLine(ctx,outline,x-2*dir,y-10,x+3*dir,y-3,3);
        pixelLine(ctx,outline,x+3*dir,y+3,x-2*dir,y+10,3);
        pixelLine(ctx,trim,x-2*dir,y-10,x+3*dir,y-3,2);
        pixelLine(ctx,trim,x+3*dir,y-3,x+3*dir,y+3,2);
        pixelLine(ctx,trim,x+3*dir,y+3,x-2*dir,y+10,2);
        pixelLine(ctx,'#e9e6ca',x-2*dir,y-10,stringX,y,1);
        pixelLine(ctx,'#e9e6ca',stringX,y,x-2*dir,y+10,1);
        if (drawing&&i<4) pixelLine(ctx,'#e6f3d4',stringX,y,x+10*dir,y,1);
      } else if (!support) {
        const length=weapon==='dagger'?9:weapon==='greatsword'?17:14;
        const dash=attack?i<4?-9:i<7?length:4:4;
        const rise=attack?i<4?-(6+i*2):i===4?-5:i<7?4:-7:-12;
        const x=Math.max(2,Math.min(61,handX+dash*dir)),y=Math.max(2,handY+rise);
        const wooden=weapon==='staff'||weapon==='axe'||weapon==='club'||weapon==='hammer';
        pixelLine(ctx,outline,handX-2*dir,handY+2,x,y,weapon==='greatsword'?5:4);
        pixelLine(ctx,wooden?'#ba8c68':weaponColor,handX,handY,x,y,weapon==='greatsword'?3:2);
        if (wooden) {
          pixelRect(ctx,outline,x-3,y-3,7,7);
          pixelRect(ctx,weapon==='staff'?'#83debc':weaponColor,x-2,y-2,5,5);
        } else pixelLine(ctx,trim,handX-3,handY-1,handX+3,handY+1,2);
      }
      if (support) {
        pixelPolygon(ctx,'#83dabe',[[handX,handY-8],[handX+3,handY-5],[handX,handY-2],[handX-3,handY-5]]);
        pixelRect(ctx,'#fff8bc',handX,handY-6,1,2);
      }
      return canvas;
    }

    function drawCombatPose(painter,actor,x,y,time,swimming) {
      if (swimming || actor.sprite.state==='dead') return false;
      const pose=combatPose(actor,time);
      if (!pose) return false;
      const {kind,index,facing}=pose;
      const row=spriteDirection(facing,painter.ctx,heroPoseImages.has(actor.outfit));
      const weapon=actor===partyCompanion?'bow':actor.getWeaponCategory();
      const key=actor.outfit+'/'+weapon+'/'+row+'/'+kind+'/'+index;
      let frame=jointAtlas.get(key);
      const source=heroPoseImages.get(actor.outfit)||heroReferenceImages.get(actor.outfit);
      if (!frame || frame.heroSource!==source) {
        frame=makeJointFrame(actor.outfit,weapon,row,kind,index);
        frame.heroSource=source;
        if (jointAtlas.size>=384) jointAtlas.delete(jointAtlas.keys().next().value);
        jointAtlas.set(key,frame);
      }
      const size=Math.round(actor.sprite.size*tilePixels);
      painter.ctx.drawImage(frame,Math.round(x-size*.5),Math.round(y-size*heroFootRatio(heroPoseImages.has(actor.outfit))),size,size);
      return true;
    }
