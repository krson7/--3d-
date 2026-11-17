import { galleryLightingHelpers, lightGallerySource } from "./galleryLighting";
import { galleryTourHelpers, guideGallerySource } from "./galleryTour";

/** Local school colour treatment. Original cached resources stay untouched. */
export const SCHOOL_ASSET_PREFIX = "/__school/v15/_next/";
export const ARTWORK_DESCRIPTION = "1학년 1반 홍길동";

export const SCHOOL_PALETTE = {
  background: "#131518",
  ceiling: "#f0eee7",
  floor: "#191b1e",
  wall: "#8caaa0",
  innerWall: "#91a398",
} as const;

// One small, reused stone map gives the charcoal floor a quiet matte grain.
function floorTextureSource() {
  return `function __galleryStoneTexture(){
    const c=document.createElement("canvas");c.width=512;c.height=512;
    const x=c.getContext("2d");x.fillStyle="#f2f2f2";x.fillRect(0,0,512,512);
    let seed=712;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    for(let grain=0;grain<14000;grain++){
      x.fillStyle=rand()>.5?"rgba(0,0,0,.045)":"rgba(255,255,255,.12)";
      x.fillRect(rand()*512,rand()*512,.6+rand()*1.2,.6+rand()*1.2);
    }
    x.strokeStyle="rgba(0,0,0,.07)";x.lineWidth=.35;
    for(let joint=0;joint<512;joint+=128){
      x.beginPath();x.moveTo(joint,0);x.lineTo(joint,512);x.stroke();
      x.beginPath();x.moveTo(0,joint);x.lineTo(512,joint);x.stroke();
    }
    const map=new i.Nk(c);map.colorSpace=i.nj;map.wrapS=map.wrapT=i.FP;map.repeat.set(3,3);map.anisotropy=2;return map;
  }`;
}

export function themeReferenceText(source: string, contentType: string): string {
  if (/javascript/.test(contentType) && source.includes("outerWall:new i.p$")) {
    source = source.replace("let g=2.5/12", `${floorTextureSource()}${galleryLightingHelpers()}${galleryTourHelpers()}let g=2.5/12`);
    source = source.replace(
      'floor:new i.p$({color:"#2a2a2e",toneMapped:!1})',
      `floor:new i.p$({color:"${SCHOOL_PALETTE.floor}",map:__galleryStoneTexture(),toneMapped:!1}),ceiling:new i.p$({color:"${SCHOOL_PALETTE.ceiling}",toneMapped:!1})`,
    );
    source = source.replace(
      'y={bg:"#f0efeb",floor:"#d3d1cb",inner:"#f4f3ef",lamp:.22,outer:"#fbfaf7",pool:.05}',
      `y={bg:"${SCHOOL_PALETTE.background}",floor:"${SCHOOL_PALETTE.floor}",inner:"${SCHOOL_PALETTE.innerWall}",lamp:0,outer:"${SCHOOL_PALETTE.wall}",pool:0}`,
    );
    source = source.replace(
      'outerWall:new i.p$({color:"#e9e7e1",side:i.tw,toneMapped:!1})',
      `outerWall:new i.p$({color:"${SCHOOL_PALETTE.wall}",side:i.tw,toneMapped:!1})`,
    );
    source = source.replace(
      'innerWall:new i.p$({color:"#e2e0da",side:i.de,toneMapped:!1})',
      `innerWall:new i.p$({color:"${SCHOOL_PALETTE.innerWall}",side:i.de,toneMapped:!1})`,
    );
    source = source.replaceAll('"#fff1d6"', '"#f7f4ef"').replaceAll('"#ffe8c2"', '"#eeeae3"');
    source = source.replace(
      '(0,t.jsx)("mesh",{material:A.outerWall,',
      '(0,t.jsx)("mesh",{material:A.ceiling,position:[0,3.6,0],rotation:[Math.PI/2,0,0],children:(0,t.jsx)("ringGeometry",{args:[7.35,12.15,128]})}),(0,t.jsx)("mesh",{material:A.outerWall,',
    );
    source = studentDescriptionsSource(source);
    source = source.replace(
      'for(let e of Object.values(A))for(let t of[e].flat())t.dispose()},[A])',
      'for(let e of Object.values(A))for(let t of[e].flat())t.dispose();A.floor.map?.dispose()},[A])',
    );
    source = guideGallerySource(lightGallerySource(galleryOnlySource(source)));
  }
  if (/text\/css/.test(contentType) && source.includes(".eqSSUG_immersive{")) source += GALLERY_ONLY_CSS;
  if (/javascript/.test(contentType) && source.includes('"useView",0,function()')) {
    source = source.replace(
      '"useView",0,function(){return[(0,t.useSyncExternalStore)(u,i,()=>"gallery"),(0,t.useCallback)(e=>{document.documentElement.dataset.view=e;try{localStorage.setItem(r,e)}catch{}window.dispatchEvent(new Event(l))},[])]}',
      '"useView",0,function(){return["gallery",()=>{}]}',
    );
  }
  if (/javascript/.test(contentType) && source.includes('e.s(["NewsletterPopupClient",0,function')) {
    const start = source.indexOf('e.s(["NewsletterPopupClient",0,function');
    const end = source.indexOf('},460816,e=>', start);
    if (end < 0) throw new Error("Gallery newsletter module changed.");
    source = source.slice(0, start) + 'e.s(["NewsletterPopupClient",0,function(){return null}])' + source.slice(end);
  }
  if (/html/.test(contentType)) {
    source = source.replace(/<title>[\s\S]*?<\/title>/, "<title>이리북초등학교 디지털 전시관</title>");
    source = source.replaceAll("Shutabug | Black & African Art Prints by Mayowa Alabi", "이리북초등학교 디지털 전시관");
    source = source.replace(/<html([^>]*)lang="en"/, '<html$1lang="ko"');
  }
  // A distinct URL namespace prevents previously cached original chunks from
  // masking the local colour change. It applies to dynamic imports as well.
  if (/html|javascript|text\/css/.test(contentType)) {
    source = source.replaceAll("Shutabug | Black & African Art Prints by Mayowa Alabi", "이리북초등학교 디지털 전시관");
    source = source.replaceAll("/_next/", SCHOOL_ASSET_PREFIX);
  }
  return source;
}

function studentDescriptionsSource(source: string): string {
  const labelStart = source.indexOf('"i",0,function(e,t,n){let{h:l,w:a}=o');
  const drawStart = source.indexOf("if(c){", labelStart);
  const drawEnd = source.indexOf("let s=new r.Nk(i)", drawStart);
  if (labelStart < 0 || drawStart < 0 || drawEnd < 0) throw new Error("Artwork label renderer changed.");
  const draw = `if(c){
    c.clearRect(0,0,a,l);
    const face=c.createLinearGradient(0,0,a,l);
    face.addColorStop(0,"rgba(21,33,35,.38)");face.addColorStop(1,"rgba(21,33,35,.24)");
    c.fillStyle=face;c.fillRect(0,0,a,l);
    c.textBaseline="middle";c.textAlign="left";
    const sans='"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillStyle="#f0f4ef";c.font='500 172px '+sans;
    c.letterSpacing="8px";c.fillText("홍길동",120,250);
    c.fillStyle="rgba(205,228,218,.4)";c.fillRect(808,150,2,180);
    c.fillStyle="#d6e0da";c.font='500 80px '+sans;c.letterSpacing="1px";
    c.fillText("1학년 1반",912,252);
    i.dataset.schoolDescription=${JSON.stringify(ARTWORK_DESCRIPTION)};
  }`;
  source = source.slice(0, drawStart) + draw + source.slice(drawEnd);
  source = source.replace('o={h:256,w:512}', 'o={h:480,w:1536}');
  source = source.replace('x=.5*f.K.h/f.K.w', 'x=.48*f.K.h/f.K.w');
  source = source.replaceAll('children:(0,t.jsx)("planeGeometry",{args:[.5,x]})',
    'children:[(0,t.jsx)("planeGeometry",{args:[.48,x]}),(0,t.jsx)(__SchoolArtistPlaque,{shadow:A.contactShadow,height:x})]');
  source = source.replace('-n/2+.25,1.6-o/2-.1-x/2', '-n/2+.24,1.6-o/2-.075-x/2');
  source = source.replace('s.colorSpace=r.nj,s.anisotropy=4,s', 's.colorSpace=r.nj,s.anisotropy=16,s');
  for (const side of ["outer", "inner"]) {
    source = source.replace(
      `${side}Label:Array.from({length:15},()=>new i.p$({color:"#ffffff",toneMapped:!1}))`,
      `${side}Label:Array.from({length:15},()=>new i.p$({color:"#ffffff",toneMapped:!1,transparent:!0,depthWrite:!1,userData:{schoolCaption:!0}}))`,
    );
  }
  source = source.replace('let r=t<1;e.transparent!==r', 'let r=t<1||Boolean(e.userData.schoolCaption);e.transparent!==r');
  // Every card has the same student text: share one high-resolution texture.
  source = source.replace('for(let t of p){let n=s[t.collection]', 'const __schoolStudentTexture=(0,f.i)(e,"","");for(let t of p){let n=s[t.collection]');
  source = source.replace('r.set(l,(0,f.i)(e,o.title,n))', 'r.set(l,__schoolStudentTexture)');
  source = source.replace('for(let e of(t=!1,r.values()))e.dispose()', 'for(let e of(t=!1,new Set(r.values())))e.dispose()');
  return source;
}

function removeSection(source: string, startMarker: string, endMarker: string): string {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error(`Gallery-only section not found: ${startMarker}`);
  const end = source.indexOf(endMarker, start);
  if (end < 0) throw new Error(`Gallery-only section end not found: ${endMarker}`);
  return source.slice(0, start) + "null" + source.slice(end);
}

function galleryOnlySource(source: string): string {
  source = source.replace('children:"You are walking past"', 'children:"이리북초등학교"');
  source = source.replace('className:h.default.roomTitle,children:q.title', 'className:h.default.roomTitle,children:"디지털 전시관"');
  source = source.replace(',(0,t.jsx)(o.default,{className:h.default.more,href:q.href,children:"Enter the collection →"})', "");
  source = source.replace(']},q.slug):null', ']}):null');
  source = removeSection(source, '$?(0,t.jsxs)("div",{className:h.default.roomNav', ',$?(0,t.jsx)("p",{"aria-live":"polite"');
  source = removeSection(source, '$?(0,t.jsx)("p",{"aria-live":"polite"', ',(0,t.jsx)("span",{"aria-hidden":"true",className:`${h.default.cursorTip}');
  // Keep the first-click close look within this room. The second click cannot
  // start the original shop transition or navigate to an artwork detail page.
  const openStart = source.indexOf('eh=(e,t,r)=>');
  const openEnd = source.indexOf(',eg=(e,t)=>', openStart);
  if (openStart < 0 || openEnd < 0) throw new Error("Gallery detail handler changed.");
  source = source.slice(0, openStart) + 'eh=()=>{}' + source.slice(openEnd);
  source = source.replace('R.push(s[n.collection].href)', 'void 0');
  source = source.replace('dpr:[1,2],flat:!0,gl:{antialias:!0}', 'dpr:[1,1.75],flat:!0,shadows:!0,gl:{antialias:!0,powerPreference:"high-performance"}');
  source = source.replace('let[l]=(0,m.useTheme)(),i=l?S:y', 'let l=!1,i=y');
  return recurringTitleSource(source);
}

function recurringTitleSource(source: string): string {
  // Measure the actual camera angle, so scrolling, dragging and automatic
  // movement all complete the same 360-degree lap. Pausing never starts a lap.
  const replacements = [
    ['onTip:C,play:E})', 'onTip:C,play:E,onLap:__schoolOnLap})'],
    ['onPlace:x,places:n,play:E,walk:c', 'onPlace:x,onLap:__schoolOnLap,places:n,play:E,walk:c'],
    ['eu=(0,a.useMemo)(()=>new i.cE,[]);', 'eu=(0,a.useMemo)(()=>new i.cE,[]),__schoolLap=(0,a.useRef)(null);'],
    ['let a=n.at;ei.set(', `let a=n.at;if("done"===l.phase){
      if(__schoolLap.current===null)__schoolLap.current=a;
      const distance=a-__schoolLap.current,turn=Math.PI*2;
      if(Math.abs(distance)>=turn){
        __schoolLap.current+=Math.trunc(distance/turn)*turn;__schoolOnLap();
      }
    }ei.set(`],
    ['let q=r[w]??r[0],P=', `let[__schoolCycle,__schoolSetCycle]=(0,a.useState)(0),
      [__schoolTitleVisible,__schoolSetTitleVisible]=(0,a.useState)(!0);
      const __schoolOnLap=(0,a.useCallback)(()=>__schoolSetCycle(value=>value+1),[]);
      (0,a.useEffect)(()=>{
        if(!$)return;
        __schoolSetTitleVisible(!0);
        const timer=window.setTimeout(()=>__schoolSetTitleVisible(!1),5200);
        return()=>window.clearTimeout(timer);
      },[$,__schoolCycle]);let q=r[w]??r[0],P=`],
    ['className:`${h.default.roomCaption} ${h.default.roomCaptionCentre}${M?` ${h.default.roomCaptionLit}`:""}`',
      '"aria-hidden":!__schoolTitleVisible,className:`${h.default.roomCaption} ${h.default.roomCaptionCentre}${__schoolTitleVisible?" school-title-visible":""}`'],
  ];
  for (const [before, after] of replacements) {
    if (!source.includes(before)) throw new Error("Gallery title lifecycle changed.");
    source = source.replace(before, after);
  }
  return source;
}

const GALLERY_ONLY_CSS = `
html,body{overflow:hidden!important;overscroll-behavior:none;background:${SCHOOL_PALETTE.background}!important}
header,footer,nav,.scene-index,._7NwgQq_switches,.eqSSUG_roomNav,.eqSSUG_walkHint,.eqSSUG_cursorTip,.eqSSUG_more,.nri3Oa_card,.skip-link{display:none!important}
.eqSSUG_immersive{inset:0!important;cursor:grab}
.eqSSUG_immersive:after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;box-shadow:inset 0 0 100px #00000012;background:linear-gradient(180deg,#00000008,transparent 28%,transparent 70%,#0000000d)}
.eqSSUG_roomCaptionCentre{left:50%!important;bottom:8vh!important;width:min(680px,90vw)!important;max-width:none!important;gap:10px!important;pointer-events:none;color:#f7f7f4!important;animation:none!important;opacity:0!important;visibility:hidden;transform:translate(-50%,10px)!important;transition:opacity 1.2s ease,transform 1.2s ease,visibility 1.2s!important;text-shadow:0 2px 24px #0008}
.eqSSUG_roomCaptionCentre.school-title-visible{opacity:1!important;visibility:visible;transform:translate(-50%,0)!important}
.eqSSUG_roomCaptionCentre .eqSSUG_kicker{font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif!important;font-size:clamp(17px,1.65vw,32px)!important;font-weight:400!important;letter-spacing:.06em!important;line-height:1.5!important;color:#c7c9c8!important;text-transform:none!important}
.eqSSUG_roomCaptionCentre .eqSSUG_roomTitle{font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif!important;font-size:clamp(29px,2.65vw,51px)!important;font-weight:500!important;letter-spacing:-.045em!important;line-height:1.4!important;text-transform:none!important;text-shadow:none!important}
.eqSSUG_roomCaptionCentre:after{content:"";display:block;width:40px;height:1px;margin:8px auto 0;background:#c0b095}
@media(max-width:700px){.eqSSUG_roomCaptionCentre{bottom:7vh!important;gap:6px!important}.eqSSUG_roomCaptionCentre .eqSSUG_kicker{font-size:16px!important}.eqSSUG_roomCaptionCentre .eqSSUG_roomTitle{font-size:29px!important}}
@media(prefers-reduced-motion:reduce){.eqSSUG_roomCaptionCentre{transition:none!important}}
`;

export function themedBody(body: Uint8Array<ArrayBuffer>, contentType: string): Uint8Array<ArrayBuffer> {
  if (!/html|javascript|text\/css/.test(contentType)) return body;
  return new TextEncoder().encode(themeReferenceText(new TextDecoder().decode(body), contentType));
}
