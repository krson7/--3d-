import { useEffect, useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export function useCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
  width = 1024,
  height = 1024,
  tiled = false,
) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is unavailable");
    draw(ctx, canvas);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    if (tiled) {
      map.wrapS = map.wrapT = RepeatWrapping;
      map.repeat.set(9, 15);
    }
    return map;
  }, [draw, width, height, tiled]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function stoneTexture(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
  ctx.fillStyle = "#c7cdd4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 19;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 26000; i++) {
    const v = Math.floor(150 + random() * 85);
    ctx.fillStyle = `rgba(${v},${v + 1},${v + 3},${random() * .1})`;
    ctx.fillRect(random() * 1024, random() * 1024, random() * 2 + .4, random() * 2 + .4);
  }
  ctx.strokeStyle = "#969fa744";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, 1022, 1022);
}

export function useStoneTexture() {
  return useCanvasTexture(stoneTexture, 1024, 1024, true);
}

export function wallSign(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 1536, 1024);
  ctx.fillStyle = "#536170";
  ctx.font = '400 27px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText("익산시 이리북초등학교", 30, 160);
  ctx.fillStyle = "#7d8b99";
  ctx.font = '400 23px sans-serif';
  ctx.fillText("G A L L E R Y   0 3", 30, 244);
  ctx.fillStyle = "#28343f";
  ctx.font = '400 80px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText("우리 학교 이야기", 24, 383);
  ctx.font = '400 25px sans-serif';
  ctx.fillStyle = "#697888";
  ctx.fillText("O U R   S C H O O L   S T O R I E S", 30, 452);
  ctx.fillRect(30, 525, 65, 2);
  ctx.font = '400 28px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText("아이들의 눈으로 바라본 학교의 하루", 30, 601);
  ctx.font = '400 22px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText("제3전시실", 30, 682);
}
