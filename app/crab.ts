// Source coordinates in the supplied illustration, relative to its occupied area.
function makeParts() {
  const shell = new Path2D(
    'M71 264 L112 232 L134 254 L166 188 L207 171 L340 158 L391 196 L403 232 L426 218 L482 247 L466 291 L437 312 L365 350 L302 406 L253 407 L221 395 L164 327 L93 300 Z'
  );
  const claws = [
    new Path2D('M68 270 L28 174 L70 70 L175 5 L237 24 L204 146 L120 234 Z'),
    new Path2D('M404 222 L355 37 L391 0 L489 12 L525 177 L479 257 Z'),
  ];
  return { shell, claws };
}
let parts: ReturnType<typeof makeParts> | undefined;
const hips = [
  [130, 302],
  [164, 333],
  [194, 362],
  [228, 390],
];
const feet = [
  [25, 327],
  [48, 406],
  [93, 455],
  [155, 489],
];

export function paintCrab(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  phase: number,
  time: number
) {
  const { shell, claws } = (parts ??= makeParts());
  const scale = ctx.canvas.width / 700;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(350, 350);
  ctx.translate(-280, -275);
  const stamp = (path: Path2D) => {
    ctx.save();
    ctx.clip(path);
    ctx.drawImage(image, 1700, 1160, 570, 525, 0, 0, 570, 525);
    ctx.restore();
  };
  // Tapered, hatched segments with overlapping sockets at the joints.
  function segment(
    x: number,
    y: number,
    u: number,
    v: number,
    w: number,
    tip = false
  ) {
    const length = Math.hypot(u - x, v - y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(v - y, u - x));
    ctx.scale(length / 100, w / 20);
    ctx.fillStyle = '#fcfcff';
    ctx.strokeStyle = '#123cab';
    ctx.lineWidth = 2.7;
    const shape = new Path2D(
      tip
        ? 'M0 -8 Q55 -15 100 10 Q56 0 0 7 Z'
        : 'M0 -8 Q38 -16 100 -6 Q108 0 100 7 Q52 15 0 8 Q-8 0 0 -8Z'
    );
    ctx.fill(shape);
    ctx.stroke(shape);
    ctx.clip(shape);
    ctx.fillStyle = '#86aaff';
    ctx.fillRect(-5, 4, 110, 9);
    ctx.strokeStyle = '#285ae2';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 100; i += 5) {
      ctx.moveTo(i, 11);
      ctx.lineTo(i + 5, 1 + 3 * Math.sin(i * 0.1));
    }
    ctx.stroke();
    ctx.restore();
  }
  for (const side of [-1, 1]) {
    ctx.save();
    if (side === 1) {
      ctx.translate(560, 0);
      ctx.scale(-1, 1);
    }
    hips.forEach(([x, y], i) => {
      // Alternate opposite pairs. During stance the foot travels back at body speed.
      const cycle = ((phase % 1) + 1 + i * 0.5 + (side === 1 ? 0.5 : 0)) % 1;
      const swing = Math.max(0, (cycle - 0.55) / 0.45);
      const step =
        cycle < 0.55
          ? 0.5 - cycle / 0.55
          : -0.5 + (1 - Math.cos(swing * Math.PI)) / 2;
      const lift = Math.sin(swing * Math.PI);
      const fx = feet[i][0] + side * step * 52 + lift * 9;
      const fy = feet[i][1] - lift * 15;
      const dx = fx - x,
        dy = fy - y,
        d = Math.hypot(dx, dy);
      const bend = Math.sqrt(Math.max(0, 78 ** 2 - (d * d) / 4));
      const kneeX = x + dx / 2 - (dy * bend) / d;
      const kneeY = y + dy / 2 + (dx * bend) / d;
      const ankleX = fx + (kneeX - fx) * 0.33 - 6,
        ankleY = fy + (kneeY - fy) * 0.33;
      segment(x, y, kneeX, kneeY, 27);
      segment(kneeX, kneeY, ankleX, ankleY, 19);
      segment(ankleX, ankleY, fx, fy, 13, true);
    });
    ctx.restore();
  }
  claws.forEach((path, i) => {
    const x = i ? 444 : 92;
    ctx.save();
    ctx.translate(x, 250);
    ctx.rotate(0.075 * Math.sin(time * 3 + i * 2));
    ctx.translate(-x, -250);
    stamp(path);
    ctx.restore();
  });
  stamp(shell);
  ctx.restore();
}
