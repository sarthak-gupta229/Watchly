'use client';
import { useEffect, useRef } from 'react';
import { paintCrab } from './crab';
import s from './CrabStory.module.css';
import page from './page.module.css';

const words = ['great', 'stories', 'deserve', 'smaller', 'files.'];
const clamp = (v: number, max = 1) => Math.max(0, Math.min(max, v));
function smooth(v: number) {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
}

export default function CrabStory({ paused }: { paused: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const crab = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const scene = stage.current!,
      canvas = crab.current!,
      section = scene.parentElement!;
    const ctx = canvas.getContext('2d')!;
    const image = new Image();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const labels = Array.from(
      scene.querySelectorAll('h2 > span')
    ) as HTMLElement[];
    const message = scene.querySelector('p')!;
    const tiles = scene.querySelectorAll<HTMLElement>('i');
    let x = 0,
      y = 0,
      w = 0,
      h = 0,
      size = 0,
      clock = 0,
      pinned = false,
      last = 0,
      phase = 0,
      route = 0,
      tilt = 0,
      frame = 0,
      visible = false;
    let drag: number | null = null,
      ox = 0,
      oy = 0,
      settle = 0;
    const still = () => paused || motion.matches;
    function story() {
      const p = still()
        ? 1
        : clamp(
            -section.getBoundingClientRect().top /
              Math.max(1, section.offsetHeight - h)
          );
      const finish = smooth((p - 0.53) / 0.38);
      // Lay out each row horizontally before collapsing the vertical gaps.
      const spread = smooth((p - 0.53) / 0.24);
      const align = smooth((p - 0.71) / 0.19);
      pinned = section.getBoundingClientRect().top <= 2;
      scene.style.setProperty('--sweep', String(clamp((p - 0.59) / 0.35)));
      const shift = smooth((p - 0.15) / 0.36);
      const mobile = w < 700;
      const font = Math.min(w * (mobile ? 0.14 : 0.083), h * 0.142);
      const endSize = Math.min(w * (mobile ? 0.102 : 0.063), h * 0.105);
      const widths = labels.map((el) => el.offsetWidth);
      const gap = endSize * 0.22;
      let left = mobile ? w * 0.09 : (w * 2) / 19;
      labels.forEach((el, i) => {
        const appear =
          i < 3
            ? smooth((p + 0.2 - i * 0.04) / 0.15)
            : smooth((p - 0.22 - (i - 3) * 0.13) / 0.19);
        const line = mobile ? [0, 0, 1, 2, 2][i] : i < 2 ? 0 : 1;
        if (i === 2 || (mobile && i === 3))
          left = mobile ? w * 0.09 : (w * 2) / 19;
        const cx = w * 0.5 + [-0.09, 0.05, -0.045, 0.075, -0.07][i] * w;
        const cy = h * 0.46 + (i - 1 - 2 * shift) * font * 1.22;
        const scale = font / endSize;
        const startX =
          cx -
          (widths[i] * scale) / 2 +
          (1 - appear) * w * (i % 2 ? 0.24 : -0.18);
        const startY = cy - font * 0.5 + (1 - appear) * font * 0.9;
        const endY = h * (mobile ? 0.18 : 0.19) + line * endSize * 1.12;
        const returning = i < 2 && p > 0.51;
        const opacity = returning
          ? smooth((p - 0.69 - i * 0.045) / 0.15)
          : appear * (i < 2 ? 1 - shift : 1);
        const px = returning ? left : startX + (left - startX) * spread;
        const py = returning
          ? endY - (1 - opacity) * endSize * 0.6
          : startY + (endY - startY) * align;
        const zoom = returning ? 1 : scale + (1 - scale) * spread;
        el.style.opacity = String(opacity);
        el.style.transform = `translate(${px}px,${py}px) scale(${zoom})`;
        el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
        el.dataset.size = 'W ' + Math.round(widths[i] * zoom);
        el.style.setProperty(
          '--guide',
          String((1 - spread) * (0.5 + 0.5 * Math.cos(i * 2 + p * 10)))
        );
        left += widths[i] + gap;
      });
      scene.style.setProperty('--progress', String(finish));
      message.style.transform = `translateY(${(1 - finish) * 55}px)`;
    }
    function draw() {
      canvas.style.transform = `translate3d(${x - size / 2}px,${y - size / 2}px,0) rotate(${tilt}rad)`;
      if (image.naturalWidth) paintCrab(ctx, image, phase, clock);
    }
    function resize() {
      w = scene.clientWidth;
      h = scene.clientHeight;
      size = canvas.offsetWidth;
      // The reference starts just right of center, near the lower edge.
      x = w * 0.59;
      y = Math.min(h * 0.81, h - size / 2);
      route = 0;
      tilt = 0;
      clock = 0;
      // Offset the wipe by each tile's horizontal position, including on mobile.
      const offsets = Array.from(tiles, (tile) => tile.offsetLeft / w);
      tiles.forEach((tile, i) =>
        tile.style.setProperty('--column', String(offsets[i]))
      );
      scene.style.setProperty(
        '--end',
        Math.min(w * (w < 700 ? 0.102 : 0.063), h * 0.105) + 'px'
      );
      story();
      draw();
    }
    function animate(now: number) {
      frame = 0;
      if (!visible || still() || !pinned) return;
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      if (drag === null && now > settle && pinned) {
        clock += dt;
        if (clock > 1.5) {
          // The outward leg runs along the bottom, then bends up the right.
          // Reverse along a slightly different arc without spinning the crab.
          const bottom = Math.min(h * 0.81, h - size / 2);
          const width = w - size / 2 - w * 0.59;
          const rise = bottom - Math.max(size / 2, h * (w < 700 ? 0.46 : 0.32));
          const speed = Math.min(34, size * 0.14);
          const t = (1 - Math.cos(route)) / 2;
          const tx = w * 0.59 + width * (2 * t - t * t);
          const ty = bottom - rise * t * t + Math.sin(route) * h * 0.035;
          const dx = tx - x,
            dy = ty - y;
          const distance = Math.hypot(dx, dy);
          // Hold the target after a drag until the crab has walked back to it.
          if (distance < 2) route += (dt * speed * 1.55) / (width + rise);
          if (distance > 0.001) {
            const step = Math.min(distance, dt * speed);
            const direction = Math.sin(route) < 0 ? -1 : 1;
            phase += (direction * step * 700) / (size * 95);
            tilt += (-0.34 * t - tilt) * dt * 2;
            x += (dx * step) / distance;
            y += (dy * step) / distance;
            draw();
          }
        }
      }
      frame = requestAnimationFrame(animate);
    }
    function start() {
      if (!frame && visible && pinned && !still())
        frame = requestAnimationFrame(animate);
    }
    function moveTo(a: number, b: number) {
      const margin = size * 0.44;
      x = margin + clamp(a - margin, w - 2 * margin);
      y = margin + clamp(b - margin, h - 2 * margin);
      draw();
    }
    function grab(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      drag = e.pointerId;
      const rect = scene.getBoundingClientRect();
      ox = e.clientX - rect.left - x;
      oy = e.clientY - rect.top - y;
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== drag) return;
      const rect = scene.getBoundingClientRect();
      moveTo(e.clientX - rect.left - ox, e.clientY - rect.top - oy);
    }
    function release() {
      drag = null;
      settle = performance.now() + 650;
    }
    function keys(e: KeyboardEvent) {
      const d = (
        {
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
        } as Record<string, number[]>
      )[e.key];
      if (!d) return;
      e.preventDefault();
      moveTo(x + d[0] * 26, y + d[1] * 26);
      release();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        story();
        start();
      }
    });
    const sizes = new ResizeObserver(resize);
    const scroll = () => {
      if (visible) {
        story();
        start();
      }
    };
    const toggle = () => {
      resize();
      start();
    };
    image.onload = draw;
    image.src = '/watchly/crab.webp';
    resize();
    observer.observe(scene);
    sizes.observe(scene);
    sizes.observe(labels[0]);
    motion.addEventListener('change', toggle);
    window.addEventListener('scroll', scroll, { passive: true });
    canvas.addEventListener('pointerdown', grab);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('lostpointercapture', release);
    canvas.addEventListener('keydown', keys);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      image.onload = null;
      window.removeEventListener('scroll', scroll);
      motion.removeEventListener('change', toggle);
      canvas.removeEventListener('pointerdown', grab);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('lostpointercapture', release);
      canvas.removeEventListener('keydown', keys);
    };
  }, [paused]);
  return (
    <section id="story" className={s.story} data-static={paused}>
      <div ref={stage} className={s.stage}>
        <div className={s.mosaic} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <h2 aria-label={words.join(' ')}>
          {words.map((word) => (
            <span key={word}>
              <span className={page.word}>{word}</span>
            </span>
          ))}
        </h2>
        <p>
          Keep the full story on hand. Stream a video from your library or
          download a smaller copy to send to a friend.
        </p>
        <canvas
          ref={crab}
          width={700}
          height={700}
          tabIndex={0}
          aria-label="Move the crab by dragging or using the arrow keys"
        />
      </div>
    </section>
  );
}
