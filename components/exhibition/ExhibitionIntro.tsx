import { memo, type RefObject } from "react";

function ExhibitionIntro({ introRef }: { introRef: RefObject<HTMLElement | null> }) {
  return <section className="exhibition-intro" ref={introRef} aria-label="이리북초등학교 우리들의 작은 미술관">
    <p className="intro-school">이리북초등학교</p>
    <span className="intro-school-english">IRI BUK ELEMENTARY SCHOOL</span>
    <h1>우리들의 <span>작은</span> 미술관</h1>
    <p className="intro-english">OUR LITTLE ART MUSEUM</p>
  </section>;
}

export default memo(ExhibitionIntro);
