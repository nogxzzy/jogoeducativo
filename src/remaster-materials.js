    // Seamless, world-scaled pigment and roughness. Small marks are painted into
    // the mipmapped tiles once so grass, leaf clusters and masonry cost one sample.
    function makeRemasterMaterials(gl) {
      const size=128,layers=13;
      const texture=gl.createTexture(),pixels=new Uint8Array(size*size*layers*4);
      const roughness=[.90,.89,.77,.95,.72,.81,.57,.83,.25,.89,.96,.38,.84];
      const wrap=(n,period)=>(n%period+period)%period;
      const hash=(x,y,seed)=>seededPixel(x,y,seed)/4294967296;
      const fract=n=>n-Math.floor(n),clamp=n=>Math.min(1,Math.max(0,n));
      const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
      function noise(x,y,rate,seed){
        const u=x*rate,v=y*rate,a=Math.floor(u),b=Math.floor(v);
        const at=(dx,dy)=>hash(wrap(a+dx,rate),wrap(b+dy,rate),seed);
        const fx=ease(fract(u)),fy=ease(fract(v));
        return (at(0,0)*(1-fx)+at(1,0)*fx)*(1-fy)+(at(0,1)*(1-fx)+at(1,1)*fx)*fy;
      }
      // Pavers are the faces of a periodic, jittered Voronoi field. Distance to
      // the bisector gives the mortar, worn chamfer and directional bevel.
      const cols=6,rows=7;
      const setts=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>({
        x:.10+.80*hash(i,j,109),y:.12+.76*hash(i,j,110),tone:hash(i,j,111),warm:hash(i,j,112)
      })));
      function paving(u,v){
        const px=u*cols,py=v*rows,ix=Math.floor(px),iy=Math.floor(py);
        let d1=Infinity,d2=Infinity,sx=0,sy=0,secondX=0,secondY=0,stone;
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
          const tx=ix+i,ty=iy+j,c=setts[wrap(ty,rows)][wrap(tx,cols)];
          const dx=tx+c.x-px,dy=ty+c.y-py,d=dx*dx+dy*dy;
          if(d<d1){d2=d1;secondX=sx;secondY=sy;d1=d;sx=dx;sy=dy;stone=c;}
          else if(d<d2){d2=d;secondX=dx;secondY=dy;}
        }
        const nx=secondX-sx,ny=secondY-sy,len=Math.max(.01,Math.hypot(nx,ny));
        return {edge:(d2-d1)/len*.5,light:(nx*.60+ny*.80)/len,stone};
      }
      for(let k=0;k<layers;k++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const u=x/size,v=y/size,coarse=noise(u,v,5,k+7),fine=noise(u,v,19,k+32),grain=hash(x,y,k+22);
        let shade=.81+.12*coarse+.10*fine,r=1,g=1,b=1,m=roughness[k];
        if(k===12){
          const p=paving(u+(coarse-.5)*.037,v+(fine-.5)*.014),face=ease((p.edge-.021)/.10);
          const chipped=(1-face)*ease(p.edge/.037);
          shade=(.32+.12*coarse)*(1-face)+(.70+.20*p.stone.tone+.11*fine+.055*grain)*face;
          shade+=chipped*(.11+.24*p.light);
          r=.97+.06*p.stone.warm+.13*(1-face);g=.97+.04*fine;b=1.02-.10*p.stone.warm-.22*(1-face);
          m=.94-face*(.10+.09*p.stone.tone);
        } else if(k===1){
          const yy=v*7+(coarse-.5)*.24,row=Math.floor(yy),fy=fract(yy);
          const xx=u*4+.47*wrap(row,2)+(fine-.5)*.21,col=Math.floor(xx),fx=fract(xx);
          const edge=Math.min(fx*1.45,(1-fx)*1.45,fy,1-fy)-.055*Math.pow(Math.abs(fx-.5)*2,4);
          const face=ease((edge-.023)/.095),tone=hash(wrap(col,4),wrap(row,7),69);
          shade=.39+face*(.27+.22*tone+.12*fine)+.07*grain+.14*face*(1-ease(fy/.22));
          r=.98+.05*tone;b=.98+.04*(1-tone);
        } else if(k===4){
          // Rows overlap at their rounded lower edge; a small chip roughens each lip.
          const yy=v*8,row=Math.floor(yy),xx=u*8+wrap(row,2)*.5;
          let fy=fract(yy),fx=fract(xx),slateRow=row,slateCol=Math.floor(xx);
          const lip=.47+.48*Math.sqrt(Math.max(0,1-(2*fx-1)**2))+(fine-.5)*.085;
          const below=fy>lip;
          if(below){slateRow++;slateCol=Math.floor(u*8+wrap(slateRow,2)*.5);}
          const tone=hash(wrap(slateCol,8),wrap(slateRow,8),73);
          const joint=Math.min(fx,1-fx),ridge=lip-fy;
          shade=.61+.22*tone+.10*coarse+.07*fine+.035*grain;
          if(below)shade-=.22*(1-ease(-ridge/.25));
          else shade+=.21*(1-ease(Math.abs(ridge-.065)/.065))-.25*(1-ease(ridge/.032))-.22*(1-ease(joint/.06));
          r=.94+.09*tone;b=1.03-.075*tone;m=.58+.21*tone;
        } else if(k===2){
          const row=u*6,col=Math.floor(row),along=v*2*Math.PI;
          const knot=hash(col,0,43),wave=.13*Math.sin(along+col)+.085*Math.sin(along*2+col);
          const warped=row+wave+.08*(coarse-.5),line=Math.abs(Math.sin((warped*3.6+fine*.30)*Math.PI));
          const dx=fract(row)-.5,dy=(fract(v-knot+.5)-.5)*4;
          const ring=Math.hypot(dx*1.26,dy),knothole=ring<.23?.12*(.5+.5*Math.cos(ring*56)):0;
          const split=1-ease(Math.min(fract(row),1-fract(row))/.05);
          shade=.72+.15*coarse+.09*fine+.085*line-.21*split-knothole-.07*(1-ease(line/.22));
          r=1.05;g=.98;b=.90+.055*coarse;
        } else if(k===0||k===9||k===5){
          shade=(k===5?.53:.65)+.27*coarse+.16*fine+.048*grain;
          r=.93+coarse*.12;g=1.01;b=.88+fine*.11;
        } else if(k===10){
          const grit=Math.abs(fine-.47),speck=ease((grain-.89)*12);
          shade=.61+.24*coarse+.20*fine+.11*speck-.07*(1-ease(grit/.055));
          r=1.04;g=.99;b=.91+.10*coarse;
        } else if(k===7){
          shade=.85+.08*coarse+.06*fine+.035*((x%4===0)!==(y%4===0));
        } else if(k===8){
          const a=(u*2+v*5)*Math.PI*2,c=(u-v*4)*Math.PI*2;
          r=.5+.25*Math.cos(a)+.20*Math.cos(c);g=.5+.33*Math.sin(c)+.16*Math.sin(a);
          b=.48+.29*Math.sin(a)+.15*Math.sin(c)+fine*.12;shade=1;
        }
        const i=((k*size+y)*size+x)*4;
        pixels[i]=Math.round(clamp(r*shade)*255);pixels[i+1]=Math.round(clamp(g*shade)*255);
        pixels[i+2]=Math.round(clamp(b*shade)*255);pixels[i+3]=Math.round(m*255);
      }
      // Pointed brush marks have two differently lit sides and wrap across tile
      // boundaries. Layered strokes stay legible after the material is minified.
      function stroke(k,x,y,angle,length,width,tone,curl){
        const dx=Math.cos(angle),dy=Math.sin(angle),ex=x+length*dx,ey=y+length*dy;
        const margin=Math.ceil(width+Math.abs(curl)+1);
        for(let iy=Math.floor(Math.min(y,ey))-margin;iy<=Math.ceil(Math.max(y,ey))+margin;iy++){
          for(let ix=Math.floor(Math.min(x,ex))-margin;ix<=Math.ceil(Math.max(x,ex))+margin;ix++){
            const ax=ix+.5-x,ay=iy+.5-y,t=(ax*dx+ay*dy)/length;
            if(t<=0||t>=1)continue;
            const arc=4*t*(1-t),side=-ax*dy+ay*dx-curl*arc;
            const alpha=clamp(width*arc-Math.abs(side)+.45)*.81;
            if(!alpha)continue;
            const light=tone+(side<0?.078:0),i=((k*size+wrap(iy,size))*size+wrap(ix,size))*4;
            for(let c=0;c<3;c++)pixels[i+c]=Math.round(pixels[i+c]*(1-alpha)+255*clamp(light*(c===2?.91:c===1?1.02:1))*alpha);
          }
        }
      }
      for(const [layer,count,length,width] of [[5,700,11.5,3.9],[0,750,5.5,1.0],[9,250,7.5,1.6],[10,94,4.7,1.45]]){
        for(let i=0;i<count;i++){
          const a=hash(i,layer,205),h=hash(i,layer,206),turn=hash(i,layer,207);
          const angle=layer===5?turn*5.4-3.2:layer===10?turn*6.28:-1.9+1.65*turn;
          const tone=(layer===5?.45:layer===10?.58:.55)+h*(layer===5?.54:.39);
          stroke(layer,hash(i,layer,201)*size,hash(i,layer,202)*size,angle,length*(.48+a),width*(.67+.48*h),tone,(turn-.5)*width*.9);
        }
      }
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,texture);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA8,size,size,layers);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,size,size,layers,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      return texture;
    }
