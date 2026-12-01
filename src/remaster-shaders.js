    const remasterWind = `
      vec3 deform(vec3 p, float material) {
        float amount = material == 5.0 ? .047 : material == 9.0 ? .049 : 0.0;
        float phase = dot(p.xz,vec2(.83,.37));
        p.x += amount * (sin(phase+uTime*1.31)+.37*sin(phase*2.8-uTime*1.76));
        p.z += amount*.38*sin(phase+uTime*1.06);
        return p;
      }
    `;
    const remasterMeshVertex = `#version 300 es
      precision highp float;
      layout(location=0) in vec3 aPosition;
      layout(location=1) in vec3 aColor;
      layout(location=2) in float aMaterial;
      uniform vec2 uCenter;
      uniform vec2 uHalfView;
      uniform vec2 uProjection;
      uniform float uTime;
      uniform bool uWind;
      out vec3 vPosition;
      out vec3 vColor;
      flat out float vMaterial;
      ${remasterWind}
      uniform vec3 uHero;
      uniform vec4 uRotor;
      uniform bool uReflection;
      vec3 rotateWheel(vec3 p) {
        if(uRotor.w==0.0) return p;
        float cs=cos(uRotor.w),sn=sin(uRotor.w);
        p.xy=uRotor.xy+mat2(cs,sn,-sn,cs)*(p.xy-uRotor.xy);
        return p;
      }
      void main() {
        vec3 p = rotateWheel(uWind ? deform(aPosition,aMaterial) : aPosition);
        if(uWind && aMaterial==9.0){
          vec2 away=p.xz-uHero.xz;
          p.xz+=away*max(0.0,.67-dot(away,away))*.37;
        }
        vPosition=p;
        vColor=aColor;
        vMaterial=aMaterial;
        if(uReflection){
          p.y=-.248-p.y;
          if(uWind) p.x+=sin(p.z*5.1+uTime*2.8+p.y*9.7)*.17;
        }
        vec3 q = p - vec3(uCenter.x,0.0,uCenter.y);
        float side=q.x*${reliefYawCos}-q.z*${reliefYawSin};
        float along=q.x*${reliefYawSin}+q.z*${reliefYawCos};
        gl_Position=vec4(side/uHalfView.x,(uProjection.y*q.y-uProjection.x*along)/uHalfView.y,
          -(along*uProjection.y+q.y*uProjection.x)/125.0,1.0);
      }
    `;
    const remasterShadowVertex = `#version 300 es
      precision highp float;
      layout(location=0) in vec3 aPosition;
      layout(location=2) in float aMaterial;
      uniform vec4 uShadowArea;
      uniform vec2 uSunTangent;
      uniform float uTime;
      uniform bool uWind;
      uniform vec4 uRotor;
      ${remasterWind}
      void main() {
        vec3 p=uWind?deform(aPosition,aMaterial):aPosition;
        if(uRotor.w!=0.0){
          float cs=cos(uRotor.w),sn=sin(uRotor.w);
          p.xy=uRotor.xy+mat2(cs,sn,-sn,cs)*(p.xy-uRotor.xy);
        }
        vec2 shadow=(p.xz-uSunTangent*p.y-uShadowArea.xy)/uShadowArea.zw;
        gl_Position=vec4(shadow,-p.y/40.0,1.0);
      }
    `;
    const remasterShadowFragment = `#version 300 es
      precision mediump float;
      void main() {}
    `;
    const remasterMeshFragment = `#version 300 es
      precision highp float;
      precision highp sampler2DShadow;
      precision highp sampler2DArray;
      in vec3 vPosition;
      in vec3 vColor;
      flat in float vMaterial;
      uniform vec2 uCenter;
      uniform vec2 uHalfView;
      uniform vec2 uProjection;
      uniform vec3 uSun;
      uniform vec3 uSunColor;
      uniform vec3 uAmbient;
      uniform vec4 uShadowArea;
      uniform vec2 uSunTangent;
      uniform vec3 uHero;
      uniform vec4 uSight[3];
      uniform vec4 uLamps[8];
      uniform sampler2DShadow uShadow;
      uniform sampler2DArray uMaterials;
      uniform float uShadowStep;
      uniform int uShadowQuality;
      uniform int uWaterQuality;
      uniform int uMaterialQuality;
      uniform bool uWind;
      uniform bool uFade;
      uniform bool uReflection;
      uniform float uTime;
      uniform float uDaylight;
      uniform float uMist;
      uniform bool uGlen;
      uniform vec3 uFogColor;
      out vec4 color;

      float lightVisibility(vec3 p, float lightDot) {
        if(uShadowQuality==0) return 1.0;
        vec2 uv=(p.xz-uSunTangent*p.y-uShadowArea.xy)/uShadowArea.zw*.5+.5;
        if(any(lessThan(uv,vec2(.004)))||any(greaterThan(uv,vec2(.996)))) return 1.0;
        float depth=.4985-p.y/80.0-.0017*(1.0-lightDot);
        float light=texture(uShadow,vec3(uv,depth));
        if(uShadowQuality==1) return light;
        float soft=texture(uShadow,vec3(uv+vec2(uShadowStep,-uShadowStep),depth))
          +texture(uShadow,vec3(uv-vec2(uShadowStep,-uShadowStep),depth));
        return (light+soft)*.333333;
      }
      void main(){
        vec3 p=vPosition;
        if(vMaterial==13.0){
          color=vec4(.047,.064,.055,vColor.r);
          return;
        }
        if(uReflection){
          if(p.y<-.125) discard;
          float band=sin(p.z*13.0+uTime*.82+p.x*1.41)*.5+.5;
          vec3 ripple=mix(vec3(.31,.55,.54),sqrt(clamp(vColor,0.0,1.0)),.67);
          color=vec4(ripple,.16+band*.087);
          return;
        }
        vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
        if(uFade) for(int i=0;i<3;i++){
          if(uSight[i].w==0.0) continue;
          vec3 d=p-uSight[i].xyz;
          float side=d.x*${reliefYawCos}-d.z*${reliefYawSin};
          float along=d.x*${reliefYawSin}+d.z*${reliefYawCos};
          if(abs(side)>.94 || d.y<.17 || abs(along)>8.0 || along*uProjection.y+d.y*uProjection.x<.24) continue;
          float relativeY=along*uProjection.x-d.y*uProjection.y;
          vec2 opening=vec2(side/.94,(relativeY+uSight[i].w*.46)/(uSight[i].w*.51));
          float shape=dot(opening,opening);
          if(shape<.87 || shape<1.0 && mod(floor(gl_FragCoord.x)+2.0*floor(gl_FragCoord.y),4.0)>1.0) discard;
        }

        vec2 world=p.xz;
        vec2 wall=abs(normal.x)>.53?p.zy:p.xy;
        vec2 uv=abs(normal.y)>.68?world:wall;
        if(vMaterial==5.0||vMaterial==9.0) uv=world+vec2(.37,-.44)*p.y;
        if(vMaterial==4.0) uv=world*vec2(1.66,.97);
        vec4 pigment=texture(uMaterials,vec3(uv*.27,vMaterial));
        vec3 base=vColor*pigment.rgb;
        if(vMaterial==8.0){
          vec2 flow=vec2(-uTime*.072,uTime*.035);
          vec3 waves=texture(uMaterials,vec3(world*vec2(.26,.63)+flow,8.0)).rgb;
          vec2 slope=waves.rg-.5;
          normal=normalize(normal+vec3(slope.x,0.0,slope.y)*float(uWaterQuality)*.51);
          base=vColor*(.81+.34*waves.b);
          if(uWaterQuality>0) base+=vec3(.11,.16,.16)*smoothstep(.70,.94,waves.b);
        }

        float main=max(0.0,dot(normal,uSun));
        float glenLight=0.0;
        if(uGlen){
          float path=-22.8+1.5*sin((p.z+34.0)*.32);
          float clearing=1.0-smoothstep(.65,4.6,abs(p.x-path));
          float breaks=.66+.34*sin(p.x*2.25+p.z*.54)*sin(p.z*1.72);
          glenLight=clearing*breaks*clamp(uDaylight*1.35,0.0,1.0);
          if(vMaterial==0.0 || vMaterial==5.0 || vMaterial==9.0 || vMaterial==10.0){
            vec3 shade=vMaterial==5.0 ? vec3(.38,.49,.43) : vec3(.47,.59,.55);
            base*=mix(shade,vec3(1.34,1.12,.72),glenLight);
          }
        }
        if(uMaterialQuality==0){
          vec3 lit=vMaterial==6.0?vColor*1.30:base*(uAmbient+uSunColor*main*.56);
          float air=smoothstep(2.0,uHalfView.y*1.5+2.0,dot(uCenter-p.xz,vec2(${reliefYawSin},${reliefYawCos})))*uMist;
          color=vec4(sqrt(clamp(mix(lit,uFogColor,air),0.0,1.0)),1.0);
          return;
        }
        float shadow=lightVisibility(p,main);
        float highlight=max(0.0,dot(normal,normalize(uSun+vec3(0.0,.75,.65))));
        float shine=highlight*highlight;
        shine*=shine;
        shine*=shine;
        vec3 radiance=base*(uAmbient*(.65+.35*max(0.0,normal.y))+uSunColor*(main*.76+shine*(1.0-pigment.a)*.27)*(shadow*.78+.22));
        if(uGlen&&vMaterial<6.0) radiance+=glenLight*base*vec3(.33,.23,.06);
        if(uDaylight<.74) {
          int count=uMaterialQuality>1 ? 8 : 3;
          for(int i=0;i<count;i++){
            vec4 lamp=uLamps[i];
            vec3 vector=p-lamp.xyz;
            vector.y*=1.42;
            float amount=max(0.0,1.0-dot(vector,vector)*.049);
            radiance+=amount*amount*lamp.w*.73*(base*vec3(3.1,1.7,.65)+vec3(.04,.017,.006));
          }
        }
        if(vMaterial==6.0) radiance=max(radiance,vColor*1.34);
        float haze=smoothstep(1.3,uHalfView.y*1.42+2.0,dot(uCenter-p.xz,vec2(${reliefYawSin},${reliefYawCos})))*uMist;
        vec3 film=mix(radiance,uFogColor,haze);
        film=1.20*film/(1.0+.32*film);
        color=vec4(sqrt(clamp(film,0.0,1.0)),1.0);
      }
    `;
    const remasterSpriteVertex = `#version 300 es
      precision highp float;
      layout(location=0) in vec3 aPosition;
      layout(location=1) in vec2 aUv;
      layout(location=2) in float aMaterial;
      uniform vec2 uHalfView;
      out vec2 vUv;
      flat out float vMist;
      void main() {
        gl_Position=vec4(aPosition.x/uHalfView.x,-aPosition.y/uHalfView.y,aPosition.z,1.0);
        vUv=aUv;
        vMist=aMaterial;
      }
    `;
    const remasterSpriteFragment = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      flat in float vMist;
      uniform sampler2D uAtlas;
      uniform vec3 uTint;
      uniform vec3 uFog;
      out vec4 color;
      void main() {
        vec4 texel=texture(uAtlas,vUv);
        if(texel.a<.07) discard;
        color=vec4(mix(texel.rgb*uTint,uFog,vMist),texel.a);
      }
    `;
