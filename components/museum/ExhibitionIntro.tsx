export default function ExhibitionIntro({ visible, closing }: { visible: boolean; closing: boolean }) {
  return <>
    <section className={`exhibition-intro ${visible ? "is-visible" : ""}`} aria-hidden={!visible}>
      <div className="eyebrow"><span /> A LITTLE WORLD, A BIG STORY</div>
      <p className="intro-kicker">익산시 이리북초등학교</p>
      <h1>우리 학교<br /><span>이야기.</span></h1>
      <p className="intro-english">OUR SCHOOL STORIES</p>
      <p className="intro-description">아이들의 눈으로 바라본 학교의 하루.<br />여섯 개의 그림, 여섯 개의 작은 세상으로<br />여러분을 초대합니다.</p>
    </section>
    <section className={`closing-message ${closing ? "is-visible" : ""}`} aria-hidden={!closing}>
      <p>EVERY DAY IS A WORK OF ART</p>
      <h2>우리의 하루가<br />작품이 되는 곳</h2>
      <span>이리북초등학교 디지털 미술관</span>
    </section>
  </>;
}
