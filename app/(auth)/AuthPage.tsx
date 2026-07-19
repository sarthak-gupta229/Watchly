import { SignIn, SignUp } from '@clerk/nextjs';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Brand, Words } from '../Brand';
import MeasuringCursor from '../MeasuringCursor';
import landing from '../page.module.css';
import s from './auth.module.css';

const appearance = {
  variables: {
    colorPrimary: '#0037ff',
    colorBackground: '#ffffff',
    colorForeground: '#0d0d0d',
    colorInput: '#ffffff',
    colorInputForeground: '#0d0d0d',
    borderRadius: '0px',
    fontFamily: 'Alliance, Helvetica Neue, Arial, sans-serif',
  },
  elements: {
    rootBox: { width: '100%' },
    cardBox: {
      width: '100%',
      maxWidth: '100%',
      boxShadow: 'none',
      border: '1px solid #0d0d0d',
    },
    card: { boxShadow: 'none', padding: 'clamp(20px, 2.4vw, 36px)' },
    headerTitle: {
      fontSize: 'clamp(25px, 2.1vw, 34px)',
      letterSpacing: '-.035em',
      lineHeight: 1.12,
      fontWeight: 400,
    },
    headerSubtitle: { fontSize: '15px' },
    formFieldInput: {
      minHeight: '44px',
      boxShadow: 'none',
      border: '1px solid #969692',
    },
    formButtonPrimary: {
      minHeight: '46px',
      fontSize: '16px',
      boxShadow: 'none',
      backgroundImage: 'none',
    },
    socialButtonsBlockButton: {
      minHeight: '44px',
      boxShadow: 'none',
      border: '1px solid #b9b9b4',
    },
    footer: { background: '#f5f5f2', borderTop: '1px solid #d0d0ca' },
    footerActionLink: { color: '#0037ff' },
  },
};

export default function AuthPage({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const joining = mode === 'sign-up';
  return (
    <main className={s.auth} data-mode={mode}>
      <div className={`${landing.page} ${s.poster}`}>
        <MeasuringCursor />
        <header className={landing.header}>
          <Brand />
        </header>
        <div className={s.scene}>
          <h1>
            <Words>{joining ? 'Lights,' : 'Welcome'}</Words>
            <Words>{joining ? 'camera, action.' : 'back.'}</Words>
          </h1>
          <div className={s.art} aria-hidden="true" />
        </div>
        <div className={s.tiles} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className={s.panel}>
        <Link className={s.switch} href={joining ? '/sign-in' : '/sign-up'}>
          {joining ? 'Sign in' : 'Sign up'} <ArrowUpRight size={20} />
        </Link>
        <div className={s.form}>
          {joining ? (
            <SignUp appearance={appearance} signInUrl="/sign-in" />
          ) : (
            <SignIn appearance={appearance} signUpUrl="/sign-up" />
          )}
        </div>
      </div>
    </main>
  );
}
