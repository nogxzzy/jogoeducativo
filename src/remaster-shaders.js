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

      vec3 displayColor(vec3 linearColor){
        vec3 linear=clamp(linearColor,0.0,1.0);
        vec3 low=linear*12.92;
        vec3 high=1.055*pow(linear,vec3(1.0/2.4))-.055;
        return mix(high,low,lessThanEqual(linear,vec3(.0031308)));
      }
      float lightVisibility(vec3 p, float lightDot) {
        if(uShadowQuality==0) return 1.0;
        vec2 uv=(p.xz-uSunTangent*p.y-uShadowArea.xy)/uShadowArea.zw*.5+.5;
        if(any(lessThan(uv,vec2(.004)))||any(greaterThan(uv,vec2(.996)))) return 1.0;
        float depth=.49945-p.y/80.0-.00055*(1.0-lightDot);
        float light=texture(uShadow,vec3(uv,depth));
        if(uShadowQuality==1) return light;
        vec2 offsetA=vec2(.84,.54)*uShadowStep;
        vec2 offsetB=vec2(-.54,.84)*uShadowStep;
        float soft=texture(uShadow,vec3(uv+offsetA,depth))
          +texture(uShadow,vec3(uv-offsetA,depth))
          +texture(uShadow,vec3(uv+offsetB,depth))
          +texture(uShadow,vec3(uv-offsetB,depth));
        return (light+soft)*.2;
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
          vec3 ripple=mix(vec3(.31,.55,.54),displayColor(vColor),.67);
          color=vec4(ripple,.16+band*.087);
          return;
        }
        vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
        if(uFade) for(int i=0;i<3;i++){
          if(uSight[i].w==0.0) continue;
          vec3 d=p-uSight[i].xyz;
          float side=d.x*${reliefYawCos}-d.z*${reliefYawSin};
          float along=d.x*${reliefYawSin}+d.z*${reliefYawCos};
          if(abs(side)>.94 || d.y<.17 || along*uProjection.y+d.y*uProjection.x<.24) continue;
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
        // Sedimentary bands run through the escarpment. A projected rock grain
        // and wet joints stay legible on steep surfaces and on the meltwater lip.
        if(vMaterial==0.0 && (max(abs(p.x),abs(p.z))>149.0 || p.x< -74.0&&p.z< -108.0) && abs(normal.y)<.88){
          vec2 plane=vec2(p.x*.57+p.z*.79,p.y);
          float dip=plane.y+.21*plane.x+.25*sin(plane.x*.73);
          float fissure=abs(sin(dip*3.47+.36*sin(plane.x*1.65)));
          vec3 shale=texture(uMaterials,vec3(plane*vec2(.36,.80),10.0)).rgb;
          float split=1.0-smoothstep(.035,.19,fissure);
          base*=.61+.63*shale.g+.13*smoothstep(.18,.33,fissure)-.24*split;
        }
        if(vMaterial==8.0){
          bool river=p.z>6.0&&p.z<34.0;
          float clock=uWind?uTime:0.0;
          float turn=river?.171*cos(p.x*.045)-.028*sin(p.x*.020):.06;
          vec2 flowAxis=normalize(vec2(1.0,turn));
          vec2 offset=clock*flowAxis*(river?.42:.095);
          vec2 across=vec2(-flowAxis.y,flowAxis.x);
          float along=dot(world-offset,flowAxis),crossing=dot(world-offset,across);
          vec3 waves=texture(uMaterials,vec3(vec2(along*.245,crossing*.61),8.0)).rgb;
          if(uWaterQuality>1){
            vec3 small=texture(uMaterials,vec3((world-offset*.61)*vec2(.65,.86)+waves.rg*.10,8.0)).rgb;
            waves=mix(waves,small,.34);
          }
          vec2 slope=waves.rg-.5;
          normal=normalize(normal+vec3(slope.x,0.0,slope.y)*float(uWaterQuality)*.47);
          base=vColor*(.85+.24*waves.b);
          if(uWaterQuality>0){
            float bank=smoothstep(.115,.39,vColor.r);
            float breakup=.48+.31*sin(along*1.71+crossing*3.1)+.21*sin(along*4.24-crossing*2.44);
            float foam=bank*smoothstep(.55,.82,waves.b+.25*breakup)*smoothstep(.36,.87,breakup);
            float fresnel=pow(1.0-clamp(dot(normal,vec3(.225,.59,.775)),0.0,1.0),3.0);
            base+=vec3(.21,.32,.27)*foam+vec3(.18,.26,.29)*fresnel;
            base+=vec3(.07,.12,.11)*smoothstep(.71,.92,waves.b);
          }
        }

        float main=max(0.0,dot(normal,uSun));
        float glenLight=0.0;
        vec3 glenAir=vec3(0.0);
        if(uGlen){
          // Keep the opening and rim light fixed to the pond as the camera moves.
          vec2 basin=p.xz-vec2(-27.1,-34.6);
          float grove=1.0-smoothstep(.53,1.0,length((basin-vec2(1.0,0.0))/vec2(18.0,25.0)));
          float day=smoothstep(.28,.80,uDaylight)*grove;
          float trail=-22.8+1.5*sin((p.z+34.0)*.32);
          vec2 leaves=p.xz+vec2(p.y*.29,-p.y*.41);
          float dapple=sin(leaves.x*1.91+leaves.y*1.48)*sin(leaves.y*1.16-leaves.x*.64);
          float opening=1.0-smoothstep(.6,4.1,abs(p.x-trail)+.42*dapple);
          float pool=1.0-smoothstep(.50,1.20,length((basin-vec2(0.0,-2.4))/vec2(5.1,8.6)));
          float lit=max(opening*.94,pool*.85)*(.77+.23*dapple);
          glenLight=lit*day;
          float along=dot(p.xz-uCenter,vec2(${reliefYawSin},${reliefYawCos}));
          float near=smoothstep(-.9,6.8,along);
          float crown=vMaterial==5.0?1.0:0.0;
          if(vMaterial<6.0||vMaterial==9.0||vMaterial==10.0){
            vec3 shade=mix(vec3(.49,.50,.34),vec3(.16,.23,.18),near*(.52+.48*crown));
            vec3 sun=vec3(2.10,1.63,.91);
            base*=mix(vec3(1.0),mix(shade,sun,lit),day);
          }
          if(vMaterial==8.0){
            float bank=length((basin+vec2(.31*sin(basin.y),-.27*sin(basin.x)))/vec2(2.32,3.78));
            vec3 deep=vec3(.20,.47,.43),shallows=vec3(.99,1.07,.74);
            base*=mix(vec3(1.0),mix(deep,shallows,smoothstep(.38,.94,bank)),day);
          }
          // Low mist on the far bank reveals the negative space between trunks.
          // It rolls off with height, leaving the canopy and foreground dark.
          vec2 bankAir=(basin-vec2(-.85,-6.0))/vec2(5.6,9.8);
          float mist=1.0-smoothstep(.14,1.0,dot(bankAir,bankAir));
          float depth=1.0-smoothstep(-6.6,1.6,along);
          float veil=day*mist*depth*(1.0-smoothstep(.0,5.7,p.y));
          glenAir=vec3(.13,.22,.17)*veil;
          glenAir+=vec3(.065,.049,.019)*glenLight*(1.0-crown*.62);
        }
        if(uMaterialQuality==0){
          vec3 lit=vMaterial==6.0?vColor*1.30:base*(uAmbient+uSunColor*main*.56);
          float air=smoothstep(2.0,uHalfView.y*1.5+2.0,dot(uCenter-p.xz,vec2(${reliefYawSin},${reliefYawCos})))*uMist;
          color=vec4(displayColor(mix(lit+glenAir,uFogColor,air)),1.0);
          return;
        }
        float shadow=lightVisibility(p,main);
        float highlight=max(0.0,dot(normal,normalize(uSun+vec3(0.0,.75,.65))));
        float shine=highlight*highlight;
        shine*=shine;
        shine*=shine;
        vec3 radiance=base*(uAmbient*(.65+.35*max(0.0,normal.y))+uSunColor*(main*.76+shine*(1.0-pigment.a)*.27)*(shadow*.78+.22));
        radiance+=glenAir+glenLight*base*vec3(.33,.23,.06);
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
        color=vec4(displayColor(film),1.0);
      }
    `;
    const remasterSpriteVertex = `#version 300 es
      precision highp float;
      layout(location=0) in vec3 aPosition;
      layout(location=1) in vec2 aUv;
      layout(location=2) in float aMaterial;
      layout(location=3) in vec4 aLightSample;
      uniform vec2 uHalfView;
      out vec2 vUv;
      flat out float vMist;
      flat out vec4 vLightSample;
      void main() {
        gl_Position=vec4(aPosition.x/uHalfView.x,-aPosition.y/uHalfView.y,aPosition.z,1.0);
        vUv=aUv;
        vMist=aMaterial;
        vLightSample=aLightSample;
      }
    `;
    const remasterSpriteFragment = `#version 300 es
      precision highp float;
      precision highp sampler2DShadow;
      in vec2 vUv;
      flat in float vMist;
      flat in vec4 vLightSample;
      uniform sampler2D uAtlas;
      uniform sampler2DShadow uShadow;
      uniform vec3 uTint;
      uniform vec3 uFog;
      uniform float uShadowStrength;
      uniform float uShadowStep;
      out vec4 color;
      void main() {
        vec4 texel=texture(uAtlas,vUv);
        if(texel.a<.07) discard;
        float visibility=1.0;
        vec2 uv=vLightSample.xy;
        if(uShadowStrength>0.0&&vLightSample.w>0.0&&all(greaterThan(uv,vec2(.004)))&&all(lessThan(uv,vec2(.996)))){
          float first=texture(uShadow,vec3(uv,vLightSample.z));
          float second=texture(uShadow,vec3(uv+vec2(uShadowStep,0.0),vLightSample.z));
          float third=texture(uShadow,vec3(uv-vec2(uShadowStep,0.0),vLightSample.z));
          visibility=(first+second+third)/3.0;
        }
        // Preserve the painted face and costume details inside cast shadows.
        float shade=1.0-uShadowStrength*(1.0-visibility)*vLightSample.w;
        color=vec4(mix(texel.rgb*uTint*shade,uFog,vMist),texel.a);
      }
    `;

    // Specialize only discrete renderer state. Time, light colors, camera and
    // entity positions remain uniforms; no visual feature is disabled here.
    function remasterMeshVariantKey(state){
      return [state.material,state.shadow,state.water,Number(state.glen),Number(state.reflection),
        Number(state.fade),Number(state.wind),Number(state.lamps)].join('/');
    }

    function remasterMeshVariantFragment(state){
      let source=remasterMeshFragment;
      for(const [type,name,value] of [['int','MaterialQuality',state.material],['int','ShadowQuality',state.shadow],
        ['int','WaterQuality',state.water],['bool','Glen',state.glen],['bool','Reflection',state.reflection],
        ['bool','Fade',state.fade],['bool','Wind',state.wind]]){
        source=source.replace('uniform '+type+' u'+name+';','const '+type+' u'+name+'='+value+';');
      }
      return source.replace('if(uDaylight<.74)','if('+Boolean(state.lamps)+')');
    }
