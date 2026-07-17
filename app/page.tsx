'use client';

import Link from 'next/link';
import { Brand, Words } from './Brand';
import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Pause,
  Play,
  Upload,
  Minimize2,
  ChartColumn,
  Images,
  CirclePlay,
  Plus,
} from 'lucide-react';
import CrabStory from './CrabStory';
import MeasuringCursor from './MeasuringCursor';
import s from './page.module.css';

const questions = [
  [
    'How large can my video be?',
    'You can upload up to 70 MB per video. If your file is larger, trim the clip or export it at a lower resolution first.',
  ],
  [
    'Do I need to choose compression settings?',
    'No. Give your video a title and description, then upload it. Watchly handles compression in the background.',
  ],
  [
    'How much space will I save?',
    'That depends on the original file. Your library shows both file sizes and the percentage saved for each video.',
  ],
  [
    'Can I download my compressed video?',
    'Yes. Find the video in your library and use the download button to save a smaller copy to your device.',
  ],
  [
    'Can I resize images too?',
    'Yes. Open Social Share, upload an image, and choose a preset such as an Instagram portrait or a Twitter header.',
  ],
];

const features = [
  [Upload, 'Video uploads'],
  [Minimize2, 'Auto compression'],
  [ChartColumn, 'Compression stats'],
  [CirclePlay, 'Video streaming'],
  [Images, 'Social images'],
] as const;

const steps = [
  [
    'Upload a video',
    'Choose a file up to 70 MB, give it a title, and add a description.',
  ],
  [
    'Auto-compress',
    'Watchly compresses your video in the background and shows how much space you saved.',
  ],
  [
    'Stream or download',
    'Preview the video in your browser or download the smaller file to share.',
  ],
];

export default function Page() {
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  return (
    <main id="top" className={s.page} data-paused={paused}>
      <MeasuringCursor />
      <div className={s.intro}>
        <header className={s.header}>
          <Brand />
          <nav>
            <a href="#how">
              <Words>How it works</Words>
            </a>
            <a href="#faq">
              <Words>FAQ</Words>
            </a>
            <Link href="/sign-in">
              <Words>Sign in</Words> <ArrowUpRight />
            </Link>
          </nav>
        </header>
        <div className={s.hero}>
          <div className={s.copy}>
            <h1>
              <Words>Big videos.</Words>
              <Words>Small files.</Words>
            </h1>
            <p>
              <Words>
                Upload, compress, and stream your videos in one place. See
                exactly how much space you save.
              </Words>
            </p>
            <Link className={s.cta} href="/sign-up">
              <Words>Get started</Words> <ArrowUpRight />
            </Link>
          </div>
          <div className={s.art} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <div className={s.camera} />
          </div>
          <div className={s.controls}>
            <a href="#how">
              <ArrowDown size={18} /> <Words>Scroll to explore</Words>
            </a>
            <button
              onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Resume animations' : 'Pause animations'}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          </div>
        </div>
      </div>
      <div className={s.dark}>
        <div className={s.band}>
          {[0, 1].map((n) => (
            <div key={n} aria-hidden={!!n}>
              {features.map(([Icon, title]) => (
                <span key={title}>
                  <Icon strokeWidth={1.5} />
                  {title}
                </span>
              ))}
            </div>
          ))}
        </div>
        <section id="how" className={s.how}>
          <h2>
            <Words>How it works</Words>
            <span className={s.tiles} aria-hidden="true" />
          </h2>
          <div>
            {steps.map(([title, body], i) => (
              <article key={title}>
                <div className={s.frame} aria-hidden="true">
                  <div className={s.illustration} />
                </div>
                <small>0{i + 1}</small>
                <h3>
                  <Words>{title}</Words>
                </h3>
                <p>
                  <Words>{body}</Words>
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
      <CrabStory paused={paused} />
      <section id="faq" className={s.faq} aria-labelledby="faq-title">
        <div className={s.faqArt}>
          <h2 id="faq-title">
            <Words>FAQ</Words>
          </h2>
          <div className={s.phone} aria-hidden="true" />
        </div>
        <div className={s.questions}>
          {questions.map(([question, answer], i) => {
            const open = activeQuestion === i;
            return (
              <div className={s.question} key={question}>
                <h3>
                  <button
                    type="button"
                    aria-label={question}
                    aria-expanded={open}
                    aria-controls={`answer-${i}`}
                    onClick={() => setActiveQuestion(open ? null : i)}
                  >
                    <small aria-hidden="true">0{i + 1}</small>
                    <Words>{question}</Words>
                    <Plus strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`answer-${i}`} className={s.answer} inert={!open}>
                  <div>
                    <p>
                      <Words>{answer}</Words>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <footer className={s.footer}>
        <div className={s.invite}>
          <div>
            <h2>
              <Words>Ready to</Words>
              <br />
              <Words>roll?</Words>
            </h2>
            <Link href="/sign-up" className={s.signup}>
              <Words>Get started</Words>
              <ArrowUpRight />
            </Link>
          </div>
          <div className={s.slate} aria-hidden="true" />
        </div>
        <nav aria-label="Footer">
          <a href="#top" className={s.signature}>
            watchly.
          </a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <Link href="/sign-in">Sign in</Link>
          <a href="#top" className={s.back}>
            Back to top <ArrowUp size={18} />
          </a>
        </nav>
      </footer>
    </main>
  );
}
