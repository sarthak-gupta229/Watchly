import Link from 'next/link';
import { Fragment } from 'react';
import s from './page.module.css';

export function Words({ children }: { children: string }) {
  return (
    <span>
      {children.split(/\s+/).map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className={s.word}>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

export function Brand() {
  return (
    <Link href="/" className={s.brand}>
      <span>
        <svg
          width="42"
          height="36"
          viewBox="0 0 42 36"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M2 3L23 18 2 33ZM20 3L41 18 20 33Z" />
        </svg>
      </span>
      <Words>watchly.</Words>
    </Link>
  );
}
