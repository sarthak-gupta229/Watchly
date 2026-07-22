'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import {
  LogOut,
  Menu,
  LayoutDashboard,
  Share2,
  Upload,
  Sun,
  Moon,
  X,
  ArrowUpRight,
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { Brand } from '../Brand';
import s from './studio.module.css';

const items = [
  { href: '/home', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/video-upload', icon: Upload, label: 'Video upload' },
  { href: '/social-share', icon: Share2, label: 'Social share' },
];
function readTheme() {
  const saved = localStorage.getItem('theme');
  return saved === 'light' || saved === 'dark'
    ? saved
    : matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
}
function subscribe(listener: () => void) {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const saved = useSyncExternalStore(subscribe, readTheme, () => 'light');
  const [override, setOverride] = useState<string>();
  const theme = override ?? saved;
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();
  const { user } = useUser();
  const name =
    user?.username ||
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses[0]?.emailAddress ||
    user?.fullName;
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', next);
    setOverride(next);
  }
  async function handleSignOut() {
    try {
      await signOut();
      toast.success('Signed out successfully');
      router.push('/sign-in');
    } catch {
      toast.error('Failed to sign out. Please try again.');
    }
  }
  const sidebar = (
    <aside className={s.side}>
      <div className={s.logo} onClickCapture={() => drawer.current?.close()}>
        <Brand />
      </div>
      <nav aria-label="Workspace">
        {items.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            onClick={() => drawer.current?.close()}
          >
            <Icon size={20} />
            {label}
            {pathname === href && <ArrowUpRight size={18} />}
          </Link>
        ))}
      </nav>
      <div className={s.pattern} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      {user ? (
        <button onClick={handleSignOut}>
          <LogOut size={19} />
          Sign out
        </button>
      ) : (
        <Link href="/sign-in">
          Sign in <ArrowUpRight size={18} />
        </Link>
      )}
    </aside>
  );
  return (
    <div className={s.studio} data-theme={theme}>
      <div className={s.desktop}>{sidebar}</div>
      <dialog
        className={s.drawer}
        ref={drawer}
        aria-label="Navigation"
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
      >
        <button
          className={s.close}
          aria-label="Close menu"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        {sidebar}
      </dialog>
      <div className={s.content}>
        <header className={s.bar}>
          <button
            className={s.menu}
            aria-label="Open menu"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
          <span className={s.location}>
            {items.find((i) => i.href === pathname)?.label}
          </span>
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={
              theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
            }
          >
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
          {user ? (
            <>
              <div className={s.user}>
                <Image
                  width={32}
                  height={32}
                  unoptimized
                  src={user.imageUrl}
                  alt={name || 'Profile'}
                />
                <span>{name}</span>
              </div>
              <button aria-label="Sign out" onClick={handleSignOut}>
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link href="/sign-in">
              Sign in <ArrowUpRight size={18} />
            </Link>
          )}
        </header>
        <main key={pathname} className={s.main}>
          {children}
        </main>
      </div>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: 0, fontWeight: 500 },
        }}
      />
    </div>
  );
}
