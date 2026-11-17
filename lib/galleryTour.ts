/** A timed walking tour of the outer (right-hand) exhibition wall. */
export function galleryTourHelpers(): string {
  return `
  function __schoolNextRightArtwork(places,start){
    for(let offset=0;offset<places.length;offset++){
      const slot=start+offset,index=((slot%places.length)+places.length)%places.length;
      if(places[index].outer.kind==="print")return slot;
    }
    return null;
  }
  function __schoolTourEase(value){
    const t=Math.max(0,Math.min(1,value));return Math.max(0,Math.min(1,t*t*t*(t*(t*6-15)+10)));
  }
  function __schoolAdvanceEntrance(state,walk,delta,ready,reduced,inspecting){
    if(state.phase==="done")return false;
    const dt=Math.min(Math.max(delta,0),.1);
    if(!state.initialized){
      state.initialized=true;state.to=walk.at;state.from=state.to-.95;
      state.elapsed=0;state.waited=0;state.progress=0;state.moved=walk.moved;
      walk.at=walk.target=state.from;
    }
    if(reduced||inspecting||walk.moved>state.moved){
      state.phase="done";state.progress=1;
      if(reduced)walk.at=walk.target=state.to;
      return true;
    }
    if(state.phase==="wait"){
      state.waited+=dt;
      if((ready&&state.waited>=.3)||state.waited>=4){state.phase="run";state.elapsed=0;}
    }
    if(state.phase==="run"){
      state.elapsed=Math.min(4.2,state.elapsed+dt);state.progress=state.elapsed/4.2;
      walk.at=state.from+(state.to-state.from)*__schoolTourEase(state.progress);walk.target=walk.at;
      if(state.progress>=1){state.phase="done";walk.at=walk.target=state.to;return true;}
    }
    return false;
  }
  function __schoolPlanTour(state,walk,places,start){
    const slot=__schoolNextRightArtwork(places,start);
    state.slot=slot;state.from=walk.at;state.to=slot===null?walk.at:slot*(2.5/12);
    state.duration=Math.max(2.8,Math.abs(state.to-state.from)*9.7/.65);
    state.elapsed=0;state.view=0;state.phase=slot===null?"idle":"walk";
  }
  function __schoolAdvanceTour(state,walk,places,delta,inspecting,reduced){
    const dt=Math.min(Math.max(delta,0),.1);
    if(walk.moved>state.lastMoved||inspecting){
      state.lastMoved=walk.moved;state.phase="manual";state.wait=3;state.view=0;
    }
    if(state.phase==="manual"){
      walk.at+=(walk.target-walk.at)*Math.min(1,2.4*dt);
      state.wait-=dt;
      if(!inspecting&&state.wait<=0)__schoolPlanTour(state,walk,places,Math.ceil(walk.at/(2.5/12)));
      return;
    }
    if(state.phase==="intro")__schoolPlanTour(state,walk,places,Math.ceil(walk.at/(2.5/12)));
    if(state.phase==="idle")return;
    if(reduced){walk.at=walk.target=state.to;state.view=1;state.phase="view";return;}
    state.elapsed+=dt;
    if(state.phase==="walk"){
      walk.at=state.from+(state.to-state.from)*__schoolTourEase(state.elapsed/state.duration);
      if(state.elapsed>=state.duration){state.phase="turn";state.elapsed=0;walk.at=state.to;}
    }else if(state.phase==="turn"){
      state.view=__schoolTourEase(state.elapsed/1.8);
      if(state.elapsed>=1.8){state.phase="view";state.elapsed=0;state.view=1;}
    }else if(state.phase==="view"){
      state.view=1;
      if(state.elapsed>=6.5){state.phase="return";state.elapsed=0;}
    }else if(state.phase==="return"){
      state.view=1-__schoolTourEase(state.elapsed/1.6);
      if(state.elapsed>=1.6)__schoolPlanTour(state,walk,places,state.slot+1);
    }
    walk.target=walk.at;
  }
  function __schoolApplyTourGaze(camera,target,state,sample,inspecting,entrance){
    const blend=inspecting?0:state.view;
    if(blend>0&&state.slot!==null){
      const angle=state.slot*(2.5/12);
      sample.set(11.97*Math.sin(angle),1.42,11.97*Math.cos(angle));target.lerp(sample,blend);
    }
    const sweep=entrance?.phase==="run"?Math.pow(Math.sin(Math.PI*entrance.progress),2):0;
    const base=62-12*blend+9*sweep;
    const horizontal=Math.max(56,base);
    const fov=camera.aspect<1?Math.min(104,2*Math.atan(Math.tan(horizontal*Math.PI/360)/camera.aspect)*180/Math.PI):base;
    if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix();}
  }
  `;
}

export function guideGallerySource(source: string): string {
  // Replace the reference's long waiting/orbit sequence with one corridor
  // sweep. The camera stays between the walls and lands at the old tour origin.
  const introStart = source.indexOf('let o=performance.now(),l=Z.current;');
  const introEnd = source.indexOf('let a=n.at;', introStart);
  if (introStart < 0 || introEnd < 0) throw new Error("Gallery entrance lifecycle changed.");
  source = source.slice(0, introStart) + `let o=performance.now(),l=Z.current;
    if(l.phase!=="done"){
      const was=l.phase,landed=__schoolAdvanceEntrance(l,n,document.hidden?0:t,et.current,q,Boolean(en.current));
      if(was==="wait"&&l.phase!=="wait"){j();$();}
      if(landed)$();
    }else __schoolAdvanceTour(__schoolTour.current,n,p,document.hidden?0:t,Boolean(en.current),q);
    n.schoolEntrance=l;n.schoolTour=__schoolTour.current;` + source.slice(introEnd);

  const poseStart = source.indexOf('"wait"===l.phase){let e=9.7/Math.sqrt(10)');
  const poseEnd = source.indexOf('T.position.copy(ea.current)', poseStart);
  if (poseStart < 0 || poseEnd < 0) throw new Error("Gallery entrance camera changed.");
  source = source.slice(0, poseStart) + `"done"!==l.phase){
    ea.current.copy(ec),el.current.copy(eu)
  }else{let t=Math.min(1,r*(q?20:2.8));ea.current.lerp(ec,t),el.current.lerp(eu,t)}` + source.slice(poseEnd);

  const replacements = [
    ['let H=(0,a.useRef)([])', `let __schoolTour=(0,a.useRef)({phase:"intro",slot:null,from:0,to:0,duration:0,elapsed:0,view:0,lastMoved:0,wait:0}),
      __schoolTourTarget=(0,a.useMemo)(()=>new i.cE,[]);let H=(0,a.useRef)([])`],
    ['if(er.set(9.7*Math.sin(c),1.5+.25*U.y,9.7*Math.cos(c)),en.current?',
      'if(er.set(9.7*Math.sin(c),1.5+("run"===l.phase?0:.25*U.y),9.7*Math.cos(c)),__schoolApplyTourGaze(T,er,__schoolTour.current,__schoolTourTarget,Boolean(en.current),l),en.current?'],
    ['let c=a+.32+.25*U.x;', 'let c=a+.32+("run"===l.phase?.08*Math.sin(Math.PI*l.progress):.25*U.x);'],
    ['.012*Math.sin(1.4*e.clock.elapsedTime)', '("run"===l.phase?.1*Math.pow(Math.sin(Math.PI*l.progress),2):.008*(1-__schoolTour.current.view)*Math.sin(1.4*e.clock.elapsedTime))'],
  ];
  for (const [before, after] of replacements) {
    if (!source.includes(before)) throw new Error("Gallery tour attachment changed.");
    source = source.replace(before, after);
  }
  return source;
}
