'use client';

import { useEffect, useRef } from 'react';
import s from './page.module.css';

export default function MeasuringCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = ref.current!;
    const page = cursor.parentElement!;
    let x = 0,
      y = 0,
      frame = 0;
    let active: HTMLElement | null = null;
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      cursor.hidden = true;
      active?.removeAttribute('data-width');
      active = null;
    }
    function draw() {
      frame = 0;
      const target = document.elementFromPoint(x, y);
      if (!target || !page.contains(target)) return hide();
      const word = target.closest<HTMLElement>('.' + s.word);
      if (active !== word) active?.removeAttribute('data-width');
      active = word;
      if (word)
        word.dataset.width =
          'W ' + Math.round(word.getBoundingClientRect().width);
      cursor.hidden = false;
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      cursor.style.setProperty(
        '--dx',
        x > innerWidth - 150 ? '-144px' : '14px'
      );
      cursor.style.setProperty('--dy', y > innerHeight - 38 ? '-30px' : '14px');
      const format = (n: number) => n.toFixed(1).padStart(6, '0');
      cursor.dataset.coords = `X ${format(x)} Y ${format(y)}`;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return hide();
      x = e.clientX;
      y = e.clientY;
      schedule();
    }
    function refresh() {
      if (!cursor.hidden) schedule();
    }
    page.addEventListener('pointermove', move);
    page.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', refresh);
    window.addEventListener('resize', refresh);
    return () => {
      hide();
      page.removeEventListener('pointermove', move);
      page.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', refresh);
    };
  }, []);
  return <div hidden aria-hidden="true" className={s.cursor} ref={ref} />;
}
