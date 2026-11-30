    // Bake seamless material samples once. Each layer is base modulation and roughness.
    function makeRemasterMaterials(gl) {
      const size=128,layers=13;
      const texture=gl.createTexture();
      const pixels=new Uint8Array(size*size*layers*4);
      const roughness=[.88,.91,.72,.89,.66,.84,.57,.78,.25,.88,.93,.38,.84];
      const variation=(x,y,level,seed)=>{
        const wrap=n=>(n%level+level)%level;
        const u=x*level,v=y*level,a=Math.floor(u),b=Math.floor(v);
        const hash=(dx,dy)=>seededPixel(wrap(a+dx),wrap(b+dy),seed)/4294967295;
        const mx=u-a,my=v-b,fx=mx*mx*(3-2*mx),fy=my*my*(3-2*my);
        const upper=hash(0,0)*(1-fx)+hash(1,0)*fx,lower=hash(0,1)*(1-fx)+hash(1,1)*fx;
        return upper*(1-fy)+lower*fy;
      };
      for(let k=0;k<layers;k++) for(let y=0;y<size;y++) for(let x=0;x<size;x++){
        const u=x/size,v=y/size;
        const seed=seededPixel(x,y,k+22);
        const coarse=variation(u,v,5,k+7),fine=variation(u,v,23,k+32);
        const speckle=(seed%121)/120;
        let shade=.85+.14*coarse+.09*fine;
        let r=1,g=1,b=1,m=roughness[k];
        if(k===1||k===4||k===12) {
          const rows=k===4?8:k===12?8:9,cols=k===4?9:k===12?7:6;
          const displaced=k===12?v+(coarse-.5)*.039:v;
          const row=Math.floor(displaced*rows),column=u*cols+(row%2)*.5+(k===12?(fine-.5)*.22:0);
          const fx=column-Math.floor(column),fy=displaced*rows-row;
          const bevel=k===12?.055*Math.abs(fx-.5):0;
          const grout=Math.min(fx,1-fx,fy,1-fy)-bevel<.052;
          const grain=seededPixel(Math.floor(column)%cols,row,78)%99/98;
          shade=.77+.225*grain+.115*fine-(grout?.30:0);
          if(k===4) shade-=Math.min(.12,fy*.12);
        } else if(k===2){
          const board=variation(u,Math.sin(v*Math.PI*2)*.087+.31,33,51);
          const crack=Math.min((u*7)%1,1-(u*7)%1)<.044;
          shade=.80+.19*board+.11*fine-(crack?.28:0);
        } else if(k===5||k===9){
          shade=.68+coarse*.19+fine*.27+(speckle>.89?.081:0);
          r=.92+coarse*.11;g=.97+fine*.035;b=.89+fine*.13;
        } else if(k===0||k===10){
          shade=.76+.25*coarse+.16*fine+(speckle>.965?.14:0);
          r=.93+coarse*.12;g=.99+fine*.07;b=.94+fine*.09;
        } else if(k===7){
          shade=.83+.12*coarse+.08*fine+(x%4===0?.03:0);
        } else if(k===8) {
          const a=(u*2+v*5)*Math.PI*2,c=(u-v*4)*Math.PI*2;
          r=.5+.25*Math.cos(a)+.20*Math.cos(c);
          g=.5+.33*Math.sin(c)+.16*Math.sin(a);
          b=.48+.29*Math.sin(a*.99)+.15*Math.sin(c)+fine*.12;
          shade=1;
        }
        const i=((k*size+y)*size+x)*4;
        pixels[i]=Math.round(Math.min(1,r*shade)*255);
        pixels[i+1]=Math.round(Math.min(1,g*shade)*255);
        pixels[i+2]=Math.round(Math.min(1,b*shade)*255);
        pixels[i+3]=Math.round(m*255);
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
