/** Lighting is injected into the cached gallery's existing R3F module. */
export function galleryLightingHelpers(): string {
  return `
  function __SchoolArtistPlaque({shadow,height}){
    return(0,t.jsxs)("group",{name:"minimal-glass-artist-caption",children:[
      (0,t.jsx)("mesh",{material:shadow,position:[0,-.004,-.025],children:
        (0,t.jsx)("planeGeometry",{args:[.52,height+.035]})}),
      (0,t.jsx)("mesh",{name:"satin-glass-caption-edge",position:[0,0,-.004],children:[
        (0,t.jsx)("boxGeometry",{args:[.482,height+.003,.004]}),
        (0,t.jsx)("meshStandardMaterial",{color:"#9ab4ae",transparent:true,opacity:.12,depthWrite:false,
          metalness:.04,roughness:.48})]}),
      (0,t.jsx)("mesh",{position:[0,height/2+.0007,-.0015],children:[
        (0,t.jsx)("boxGeometry",{args:[.44,.0007,.0006]}),
        (0,t.jsx)("meshBasicMaterial",{color:"#eaf8f6",transparent:true,opacity:.5,depthWrite:false})]})
    ]});
  }
  function __schoolStepSpotlight(state,candidate,delta){
    const dt=Math.min(delta,.1),key=candidate?.key??null;
    if(state.pending!==key){state.pending=key;state.dwell=0;}
    else state.dwell+=dt;
    const ready=key!==null&&state.key===key&&state.dwell>=.95;
    state.strength=ready?Math.min(1,state.strength+dt/1.1):Math.max(0,state.strength-dt/.45);
    if(state.strength===0&&state.key!==key){
      state.key=key;state.angle=candidate?.angle??0;state.inner=candidate?.inner??false;
    }
    return state;
  }
  function __schoolPlasterTexture(){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
    const context=canvas.getContext("2d"),pixels=context.createImageData(256,256);
    let seed=491;for(let index=0;index<pixels.data.length;index+=4){
      seed=(seed*16807)%2147483647;const grain=172+(seed%48);
      pixels.data[index]=pixels.data[index+1]=pixels.data[index+2]=grain;pixels.data[index+3]=255;
    }
    context.putImageData(pixels,0,0);
    const texture=new i.Nk(canvas);texture.wrapS=texture.wrapT=i.FP;
    texture.repeat.set(48,3);texture.anisotropy=8;return texture;
  }
  function __schoolLimewashTexture(){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=512;
    const context=canvas.getContext("2d"),pixels=context.createImageData(512,512);
    // Periodic colour fields keep both texture seams invisible. Mineral blue
    // and warm sage drift across the plaster rather than forming flat bands.
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const u=x/512*Math.PI*2,v=y/512*Math.PI*2;
      const a=.5+.5*Math.sin(u+.6*Math.cos(v)),b=.5+.5*Math.cos(2*u-v),index=(y*512+x)*4;
      pixels.data[index]=204+a*34+b*13;pixels.data[index+1]=222+a*25+b*6;
      pixels.data[index+2]=218+(1-a)*26+b*8;pixels.data[index+3]=255;
    }
    context.putImageData(pixels,0,0);
    let seed=1507;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    for(let cloud=0;cloud<72;cloud++){
      const x=random()*512,y=random()*512,radius=36+random()*90,opacity=.008+random()*.018;
      for(const ox of [-512,0,512])for(const oy of [-512,0,512]){
        const cx=x+ox,cy=y+oy;if(cx+radius<0||cx-radius>512||cy+radius<0||cy-radius>512)continue;
        const wash=context.createRadialGradient(cx,cy,0,cx,cy,radius);
        wash.addColorStop(0,"rgba(117,108,94,"+opacity+")");wash.addColorStop(1,"rgba(117,108,94,0)");
        context.fillStyle=wash;context.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      }
    }
    for(let stroke=0;stroke<1000;stroke++){
      const x=random()*512,y=random()*512;
      context.strokeStyle="rgba(151,136,113,.012)";context.lineWidth=.3+random()*.6;
      context.beginPath();context.moveTo(x,y);context.quadraticCurveTo(x+8,y+9,x+18+random()*35,y+14+random()*12);context.stroke();
    }
    const texture=new i.Nk(canvas);texture.colorSpace=i.nj;
    texture.wrapS=texture.wrapT=i.FP;texture.repeat.set(8,1);texture.anisotropy=8;return texture;
  }
  function __SchoolWallFinish(){
    return(0,t.jsxs)("group",{name:"ivory-gallery-architecture",children:[
      ...[{radius:11.982,inner:false},{radius:7.418,inner:true}].map(({radius,inner})=>(0,t.jsx)("mesh",{
        name:"honed-limestone-plinth",position:[0,.18,0],receiveShadow:true,children:[
          (0,t.jsx)("cylinderGeometry",{args:[radius,radius,.28,256,1,true]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#e9dfce",emissive:"#f2e7d4",emissiveIntensity:.2,
            roughness:.78,metalness:0,side:inner?i.de:i.tw})]
      },"limestone-"+radius)),
      ...[11.97,7.43].map(radius=>(0,t.jsx)("mesh",{
        name:"plinth-champagne-reveal",position:[0,.334,0],rotation:[Math.PI/2,0,0],children:[
          (0,t.jsx)("torusGeometry",{args:[radius,.007,8,256]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#b3a183",metalness:.58,roughness:.46})]
      },"plinth-reveal-"+radius)),
      ...[{radius:11.977,inner:false},{radius:7.423,inner:true}].map(({radius,inner})=>(0,t.jsx)("mesh",{
        name:"ivory-ceiling-cornice",position:[0,3.41,0],children:[
          (0,t.jsx)("cylinderGeometry",{args:[radius,radius,.11,256,1,true]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#f4ebdc",emissive:"#fff5e4",emissiveIntensity:.24,
            roughness:.86,side:inner?i.de:i.tw})]
      },"cornice-"+radius))
    ]});
  }
  function __schoolSkyTexture(){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=512;
    const context=canvas.getContext("2d"),sky=context.createLinearGradient(0,0,512,512);
    sky.addColorStop(0,"#dcecf7");sky.addColorStop(.46,"#f7fbff");sky.addColorStop(1,"#fff4df");
    context.fillStyle=sky;context.fillRect(0,0,512,512);
    const glow=context.createRadialGradient(340,150,12,340,150,290);
    glow.addColorStop(0,"rgba(255,255,255,.95)");glow.addColorStop(1,"rgba(255,255,255,0)");
    context.fillStyle=glow;context.fillRect(0,0,512,512);
    const texture=new i.Nk(canvas);texture.colorSpace=i.nj;return texture;
  }
  function __SchoolSkylight(){
    const sky=(0,a.useMemo)(()=>__schoolSkyTexture(),[]);
    (0,a.useEffect)(()=>()=>sky.dispose(),[sky]);
    return(0,t.jsxs)("group",{name:"daylight-skylight",children:[
      (0,t.jsx)("mesh",{name:"frosted-skylight-glass",position:[0,3.575,0],rotation:[Math.PI/2,0,0],children:[
        (0,t.jsx)("ringGeometry",{args:[8.32,11.08,192]}),
        (0,t.jsx)("meshBasicMaterial",{map:sky,color:"#ffffff",toneMapped:false})]}),
      ...[8.29,11.11].map(radius=>(0,t.jsx)("mesh",{position:[0,3.54,0],rotation:[Math.PI/2,0,0],children:[
        (0,t.jsx)("torusGeometry",{args:[radius,.045,12,192]}),
        (0,t.jsx)("meshStandardMaterial",{color:"#d1ccc1",metalness:.25,roughness:.48})]
      },"skylight-edge-"+radius)),
      ...Array.from({length:24},(_,index)=>{
        const angle=index*Math.PI/12;return(0,t.jsx)("mesh",{
          position:[9.7*Math.sin(angle),3.52,9.7*Math.cos(angle)],rotation:[0,angle,0],children:[
            (0,t.jsx)("boxGeometry",{args:[.032,.075,2.8]}),
            (0,t.jsx)("meshStandardMaterial",{color:"#e7e3da",metalness:.15,roughness:.6})]
        },"skylight-mullion-"+index);
      })
    ]});
  }
  function __schoolContactShadow(){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
    const context=canvas.getContext("2d");
    context.shadowColor="rgba(0,0,0,.65)";context.shadowBlur=20;
    context.fillStyle="#000";context.fillRect(26,26,204,204);
    const texture=new i.Nk(canvas);texture.colorSpace=i.nj;return texture;
  }
  function __SchoolLighting({walk}){
    const lamp=(0,a.useRef)(null),target=(0,a.useRef)(null);
    const state=(0,a.useRef)({key:null,pending:null,dwell:0,strength:0,angle:0,inner:false});
    (0,r.f)((_,delta)=>{
      const light=lamp.current,aim=target.current;if(!light||!aim)return;
      const active=__schoolStepSpotlight(state.current,walk.current.schoolSpotlight,delta);
      walk.current.schoolSpotlightActive=active;
      const radius=active.inner?8.04:11.36,wall=active.inner?7.43:11.97,angle=active.angle;
      light.position.set(radius*Math.sin(angle),3.26,radius*Math.cos(angle));
      aim.position.set(wall*Math.sin(angle),1.55,wall*Math.cos(angle));
      if(light.target!==aim)light.target=aim;
      light.intensity=(active.inner?6:9)*active.strength;
      light.shadow.autoUpdate=active.strength>.001;
      light.shadow.needsUpdate=active.strength>.001;
      aim.updateMatrixWorld();
    });
    return(0,t.jsxs)("group",{name:"school-gallery-lighting",children:[
      (0,t.jsx)("ambientLight",{intensity:.95,color:"#f4eee6"}),
      (0,t.jsx)("hemisphereLight",{args:["#e8edf5","#736b64",1.8]}),
      (0,t.jsx)(__SchoolSkylight,{}),
      (0,t.jsx)(__SchoolWallFinish,{}),
      (0,t.jsx)("directionalLight",{name:"soft-skylight-daylight",position:[-5,9,-3],color:"#fff5e3",intensity:.22}),
      (0,t.jsx)("object3D",{ref:target}),
      (0,t.jsx)("spotLight",{name:"nearest-artwork-spotlight",ref:lamp,color:"#ffe6bf",
        intensity:0,angle:.64,penumbra:1,decay:2,distance:6,castShadow:true,
        "shadow-mapSize":[1024,1024],"shadow-bias":-.0003,"shadow-normalBias":.008,
        "shadow-camera-near":.1,"shadow-camera-far":7,"shadow-radius":3}),
      ...[11.36,8.04].map(radius=>(0,t.jsx)("mesh",{
        name:"ceiling-lighting-track",position:[0,3.49,0],rotation:[Math.PI/2,0,0],
        children:[(0,t.jsx)("torusGeometry",{args:[radius,.025,8,192]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#aaa18e",metalness:.65,roughness:.42})]
      },"track-"+radius)),
      ...[11.965,7.435].map(radius=>(0,t.jsx)("mesh",{
        name:"warm-ceiling-cove",position:[0,3.52,0],rotation:[Math.PI/2,0,0],
        children:[(0,t.jsx)("torusGeometry",{args:[radius,.012,6,192]}),
          (0,t.jsx)("meshBasicMaterial",{color:"#dcc39a"})]
      },"cove-"+radius)),
      ...[11.97,7.435].map(radius=>(0,t.jsx)("mesh",{
        name:"gallery-base-trim",position:[0,.045,0],rotation:[Math.PI/2,0,0],
        children:[(0,t.jsx)("torusGeometry",{args:[radius,.018,6,192]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#9a8664",metalness:.55,roughness:.6})]
      },"base-"+radius))
    ]});
  }
  function __SchoolLightFixture({walk,slots,slot,inner}){
    const lens=(0,a.useRef)(null);
    (0,r.f)(()=>{
      if(!lens.current)return;
      const active=walk.current.schoolSpotlightActive;
      const angle=slots.current[slot]*(2.5/12)+(inner?.04:0);
      const strength=active&&active.inner===inner&&Math.abs(active.angle-angle)<.001?active.strength:0;
      lens.current.color.setRGB(.065+.935*strength,.06+.71*strength,.05+.43*strength);
    });
    return(0,t.jsxs)("group",{name:"gallery-spot-fixture",position:[0,3.28,.61],children:[
      (0,t.jsx)("mesh",{position:[0,.12,0],children:[
        (0,t.jsx)("cylinderGeometry",{args:[.018,.018,.25,12]}),
        (0,t.jsx)("meshStandardMaterial",{color:"#222326",metalness:.5,roughness:.5})]}),
      (0,t.jsxs)("group",{rotation:[.34,0,0],children:[
        (0,t.jsx)("mesh",{children:[
          (0,t.jsx)("cylinderGeometry",{args:[.067,.083,.19,24]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#1e2023",metalness:.4,roughness:.42})]}),
        (0,t.jsx)("mesh",{position:[0,-.098,0],rotation:[Math.PI/2,0,0],children:[
          (0,t.jsx)("torusGeometry",{args:[.069,.006,8,32]}),
          (0,t.jsx)("meshStandardMaterial",{color:"#635949",metalness:.8,roughness:.26})]}),
        (0,t.jsx)("mesh",{position:[0,-.09,0],rotation:[Math.PI/2,0,0],children:[
          (0,t.jsx)("circleGeometry",{args:[.063,32]}),
          (0,t.jsx)("meshBasicMaterial",{ref:lens,color:"#151310"})]})
      ]})
    ]});
  }
  `;
}

export function lightGallerySource(source: string): string {
  const standardMaterial = (name: string, properties: string) =>
    `(0,t.jsx)("meshStandardMaterial",{${properties},ref:material=>{if(material&&A.${name}!==material){A.${name}.dispose();A.${name}=material}}})`;

  const replacements = [
    ['children:(0,t.jsx)("ringGeometry",{args:[7.2,12.2,160]})',
      `children:[(0,t.jsx)("ringGeometry",{args:[7.2,12.2,256]}),${standardMaterial("floor", 'color:y.floor,map:A.floor.map,bumpMap:A.floor.map,bumpScale:.006,roughness:.58,metalness:.12')}]`],
    ['children:(0,t.jsx)("ringGeometry",{args:[7.35,12.15,128]})',
      `children:[(0,t.jsx)("ringGeometry",{args:[7.35,12.15,192]}),${standardMaterial("ceiling", 'color:"#f0eee7",roughness:.94,metalness:0')}]`],
    ['children:(0,t.jsx)("cylinderGeometry",{args:[12,12,3.6,160,1,!0]})',
      `children:[(0,t.jsx)("cylinderGeometry",{args:[12,12,3.6,256,1,!0]}),${standardMaterial("outerWall", 'color:y.outer,map:A.wallFinish,emissiveMap:A.wallFinish,emissive:"#7eafa3",emissiveIntensity:.12,bumpMap:A.wallGrain,bumpScale:.0012,roughness:.88,metalness:0,side:i.tw')}]`],
    ['children:(0,t.jsx)("cylinderGeometry",{args:[7.4,7.4,3.6,120,1,!0]})',
      `children:[(0,t.jsx)("cylinderGeometry",{args:[7.4,7.4,3.6,256,1,!0]}),${standardMaterial("innerWall", 'color:y.inner,map:A.wallFinish,emissiveMap:A.wallFinish,emissive:"#9eb2a1",emissiveIntensity:.1,bumpMap:A.wallGrain,bumpScale:.0012,roughness:.88,metalness:0,side:i.de')}]`],
    ['pool:(0,f.H)("#eeeae3",.16),',
      'pool:(0,f.H)("#e9c28b",0),wallGrain:__schoolPlasterTexture(),wallFinish:__schoolLimewashTexture(),contactShadow:new i.p$({color:"#000000",map:__schoolContactShadow(),transparent:!0,depthWrite:!1,opacity:.18,toneMapped:!1}),'],
    ['A.floor.map?.dispose()', 'A.floor.map?.dispose();A.contactShadow.map?.dispose()'],
    ['let H=(0,a.useRef)([])', `let __schoolOuterMounts=(0,a.useRef)([]),__schoolInnerMounts=(0,a.useRef)([]),
      __schoolFocus=(0,a.useRef)({key:null,angle:0,inner:false,distance:Infinity}),
      __schoolSample=(0,a.useMemo)(()=>new i.cE,[]),__schoolGaze=(0,a.useMemo)(()=>new i.cE,[]);
      let H=(0,a.useRef)([])`],
    ['let k=p[(0,d.n)(Math.round((a+.25)/g),P)].collection;', `
      for(let index=0;index<15;index++){
        for(const [images,mounts,labels] of [[I,__schoolOuterMounts,D],[Y,__schoolInnerMounts,V]]){
          const image=images.current[index],mount=mounts.current[index];
          if(!image||!mount)continue;
          mount.visible=Boolean(labels.current[index]?.visible);
          mount.position.copy(image.position);mount.position.z=.012;
          mount.scale.set(image.scale.x+.045,image.scale.y+.045,1);
        }
      }
      const ambientDrift=q?0:Math.sin(e.clock.elapsedTime*.16)*.012;
      A.outerWall.emissiveIntensity=.12+ambientDrift;A.innerWall.emissiveIntensity=.1+ambientDrift*.7;
      const focus=__schoolFocus.current;
      focus.key=null;focus.distance=Infinity;T.getWorldDirection(__schoolGaze);
      const tour=n.schoolTour;
      const appreciating=!tour||tour.phase==="manual"||tour.phase==="view"||(tour.phase==="turn"&&tour.view>.8);
      if(l.phase==="done"&&appreciating)for(let side=0;side<1;side++)for(let index=0;index<15;index++){
        if(tour&&tour.phase!=="manual"&&K.current[index]!==tour.slot)continue;
        const image=(side?Y:I).current[index],label=(side?V:D).current[index];
        if(!image||!label?.visible||!image.parent?.visible)continue;
        image.getWorldPosition(__schoolSample);
        const dx=__schoolSample.x-T.position.x,dy=__schoolSample.y-T.position.y,dz=__schoolSample.z-T.position.z;
        const distance=Math.hypot(dx,dy,dz);
        const facing=(dx*__schoolGaze.x+dy*__schoolGaze.y+dz*__schoolGaze.z)/distance;
        if(distance>4.4||facing<.42||distance>=focus.distance)continue;
        focus.key=K.current[index]+":"+side;focus.distance=distance;
        focus.inner=Boolean(side);focus.angle=K.current[index]*g+(side?.04:0);
      }
      n.schoolSpotlight=focus;
      let k=p[(0,d.n)(Math.round((a+.25)/g),P)].collection;`],
    ['onPlace:x,onLap:__schoolOnLap,places:n,play:E,walk:c})]',
      'onPlace:x,onLap:__schoolOnLap,places:n,play:E,walk:c}),(0,t.jsx)(__SchoolLighting,{walk:c})]'],
    ['material:A.floor,onClick:', 'material:A.floor,receiveShadow:!0,onClick:'],
    ['material:A.outerWall,onClick:', 'material:A.outerWall,receiveShadow:!0,onClick:'],
    ['material:A.innerWall,onClick:', 'material:A.innerWall,receiveShadow:!0,onClick:'],
  ];

  for (const [before, after] of replacements) {
    if (!source.includes(before)) throw new Error("Gallery lighting attachment changed.");
    source = source.replace(before, after);
  }

  // Reuse the gallery's fifteen moving slots instead of creating an unbounded
  // number of lamps and frames as the camera walks around the circular room.
  for (const [imageRef, mountRef] of [["I", "__schoolOuterMounts"], ["Y", "__schoolInnerMounts"]]) {
    const marker = `children:[(0,t.jsx)("mesh",{material:A.${imageRef === "I" ? "lamp" : "innerLamp"},`;
    if (!source.includes(marker)) throw new Error("Gallery fixture attachment changed.");
    const mount = `(0,t.jsx)("group",{ref:group=>{${mountRef}.current[r]=group},children:[
      (0,t.jsx)("mesh",{material:A.contactShadow,position:[0,-.012,-.009],scale:[1.1,1.1,1],children:(0,t.jsx)("planeGeometry",{args:[1,1]})}),
      (0,t.jsx)("mesh",{castShadow:!0,receiveShadow:!0,children:[
        (0,t.jsx)("boxGeometry",{args:[1,1,.028]}),
        (0,t.jsx)("meshStandardMaterial",{color:"#f3e9d8",emissive:"#f4ead9",emissiveIntensity:.12,roughness:.58,metalness:.08})]})
    ]}),(0,t.jsx)(__SchoolLightFixture,{walk:m,slots:K,slot:r,inner:${imageRef === "Y"}}),`;
    source = source.replace(marker, `children:[${mount}(0,t.jsx)("mesh",{material:A.${imageRef === "I" ? "lamp" : "innerLamp"},`);
  }
  return source;
}
