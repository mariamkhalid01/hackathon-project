import {BookOpen, ChartNoAxesColumn, Dumbbell, House, ScanSearch, SlidersHorizontal} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {useTranslation} from 'react-i18next';
import {NavLink, Outlet, useLocation} from 'react-router';
import {Shape} from '@/components/Shape';
import {UpdateBar} from '@/features/install/UpdateBar';
import {useSettings} from '@/store/settings';

const NAV = [
  {to: '/', key: 'nav.home', icon: House},
  {to: '/explore', key: 'nav.explore', icon: ScanSearch},
  {to: '/practice', key: 'nav.practice', icon: Dumbbell},
  {to: '/words', key: 'nav.words', icon: BookOpen},
  {to: '/progress', key: 'nav.progress', icon: ChartNoAxesColumn},
] as const;

/** The page owns the colour of the whole window, header included. */
function themeFor(pathname: string): string {
  if (pathname === '/' || pathname === '/explore/room') return 'bg-sun text-ink';
  if (pathname.startsWith('/explore')) return 'bg-ink text-white';
  return 'bg-paper text-ink';
}

export function AppShell() {
  const {t} = useTranslation();
  const {pathname} = useLocation();
  const section = pathname.split('/').slice(0, 3).join('/');
  const shell = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const previous = useRef(section);
  const {locale, setLocale} = useSettings();
  const otherLocale = locale === 'en' ? 'ar' : 'en';

  // Phones tint the bar above an installed app with this colour.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(shell.current!).backgroundColor);
  }, [pathname]);

  // Opening a word keeps the list where it is; moving between pages starts at the top.
  useEffect(() => {
    const isWordDetail = (path: string) => path.startsWith('/words');
    if (previous.current !== section && !(isWordDetail(previous.current) && isWordDetail(section))) {
      window.scrollTo(0, 0);
      main.current?.focus({preventScroll: true});
    }
    previous.current = section;
  }, [section]);

  return (
    <div ref={shell} className={`flex min-h-dvh flex-col ${themeFor(pathname)}`}>
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}
        className="btn btn-ink fixed start-3 top-3 z-50 -translate-y-24 focus:translate-y-0">
        {t('app.skipToContent')}
      </a>
      <UpdateBar />
      <header className="page flex h-16 shrink-0 items-center justify-between gap-2 lg:h-20">
        <NavLink to="/" className="flex min-h-11 items-center gap-2.5" aria-label={t('app.name')}>
          <span className="flex items-center gap-1" aria-hidden="true">
            <Shape name="der" className="size-3.5" />
            <Shape name="die" className="size-3.5" />
            <Shape name="das" className="size-3.5" />
          </span>
          <span lang="de" dir="ltr" className="font-display text-lg font-[780] whitespace-nowrap sm:text-xl" style={{fontStretch: '100%'}}>
            {t('app.name')}
          </span>
        </NavLink>
        <div className="flex items-center gap-1 sm:gap-3 lg:gap-8">
          <NavLink to="/settings" aria-label={t('nav.settings')} className="grid size-11 place-items-center lg:hidden">
            <SlidersHorizontal className="size-6" aria-hidden="true" />
          </NavLink>
          <nav aria-label={t('app.mainNavigation')} className="hidden lg:block">
            <ul className="flex gap-7">
              {[...NAV, {to: '/settings', key: 'nav.settings'} as const].map(({to, key}) => (
                <li key={to}>
                  <NavLink to={to} end={to === '/'} className={({isActive}) =>
                    `flex min-h-11 items-center font-semibold decoration-[3px] underline-offset-8 hover:underline ${isActive ? 'underline' : ''}`}>
                    {t(key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" lang={otherLocale} onClick={() => setLocale(otherLocale)}
            className="btn btn-line min-h-11 px-3 py-1 sm:px-4">
            {t('app.switchLanguage')}
          </button>
        </div>
      </header>

      <main ref={main} id="main" tabIndex={-1} className="flex grow flex-col">
        <Outlet />
      </main>

      <nav aria-label={t('app.mainNavigation')}
        className="sticky bottom-0 z-20 border-t-2 border-ink bg-white pb-[env(safe-area-inset-bottom)] text-ink lg:hidden">
        <ul className="grid grid-cols-5">
          {NAV.map(({to, key, icon: Icon}) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className={({isActive}) =>
                `flex h-16 flex-col items-center justify-center gap-1 text-[0.8125rem] font-semibold -outline-offset-4 ${isActive ? 'bg-ink text-white' : ''}`}>
                <Icon className="size-5" aria-hidden="true" />
                {t(key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
