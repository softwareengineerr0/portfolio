'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react';
import { Monogram } from '@/components/ui/monogram';
import { Transition } from '@/components/ui/transition';
import { navLinks, site } from '@/content/site';
import { useActiveSection } from '@/hooks/use-active-section';
import { useScrollToHash } from '@/hooks/use-scroll-to-hash';
import { useWindowSize } from '@/hooks/use-window-size';
import { cssProps, media, msToNum, numToMs } from '@/lib/style';
import { tokens } from '@/lib/theme';
import { NavSignal } from './nav-signal';
import { NavToggle } from './nav-toggle';
import { SocialLinks } from './social-links';
import { SoundToggle } from './sound-toggle';
import { useTheme } from './theme-provider';
import { ThemeToggle } from './theme-toggle';
import styles from './navbar.module.css';

const isScrolledDown = () => window.scrollY > 120;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { width, height } = useWindowSize();
  const scrollToHash = useScrollToHash();
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolledDown, () => false);
  const isMobile = width <= media.mobile || height <= 696;

  useInvertedItems();

  // The menu follows the page: the section in the middle of the screen is active.
  // Every project belongs to the Projects item.
  const activeSection = useActiveSection(pathname).replace(/^project-.*/, 'project-1');
  const currentHref = pathname.startsWith('/projects')
    ? '/#project-1'
    : activeSection && `${pathname}#${activeSection}`;
  const isCurrent = (href: string) => href === currentHref;
  const getCurrent = (href: string) => (isCurrent(href) ? 'location' : undefined);

  const navListRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);
  const currentIndex = navLinks.findIndex(({ href }) => isCurrent(href));

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const [path, id] = href.split('#');
    setMenuOpen(false);

    if (id && pathname === path) {
      event.preventDefault();
      scrollToHash(`#${id}`);
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  const homeLink = pathname === '/' ? '/#intro' : '/';

  return (
    <header className={styles.navbar} data-scrolled={scrolled}>
      <NextLink
        href={homeLink}
        data-navbar-item
        className={styles.logo}
        aria-label={`${site.name}, ${site.title}`}
        onClick={event => handleClick(event, homeLink)}
      >
        <Monogram highlight />
      </NextLink>
      <NavToggle onClick={() => setMenuOpen(!menuOpen)} menuOpen={menuOpen} />
      <nav className={styles.nav}>
        <div className={styles.navMenu}>
          <div className={styles.navList} ref={navListRef}>
            {navLinks.map(({ label, href }) => (
              <NextLink
                key={label}
                href={href}
                data-navbar-item
                className={styles.navLink}
                aria-current={getCurrent(href)}
                onClick={event => handleClick(event, href)}
              >
                {label}
              </NextLink>
            ))}
          </div>
          <NavSignal listRef={navListRef} index={currentIndex} />
        </div>
        <SocialLinks inNavbar />
      </nav>
      <Transition unmount in={menuOpen} timeout={msToNum(tokens.base.durationL)}>
        {({ visible }) => (
          <>
            <div
              aria-hidden
              className={styles.backdrop}
              data-visible={visible}
              onClick={() => setMenuOpen(false)}
            />
            <nav className={styles.mobileNav} data-visible={visible}>
              <div className={styles.mobileNavList} ref={mobileListRef}>
                {navLinks.map(({ label, href }, index) => (
                  <NextLink
                    key={label}
                    href={href}
                    className={styles.mobileNavLink}
                    data-visible={visible}
                    aria-current={getCurrent(href)}
                    onClick={event => handleClick(event, href)}
                    style={cssProps({ delay: numToMs(120 + index * 50) })}
                  >
                    {label}
                  </NextLink>
                ))}
                <NavSignal listRef={mobileListRef} index={currentIndex} />
              </div>
              <SoundToggle isMobile />
              <ThemeToggle isMobile />
            </nav>
          </>
        )}
      </Transition>
      {!isMobile && (
        <>
          <SoundToggle data-navbar-item />
          <ThemeToggle data-navbar-item />
        </>
      )}
    </header>
  );
}

/**
 * In the light theme, menu items turn white while they are over a dark section.
 * A dark section is any element with data-theme="dark" and data-invert.
 */
function useInvertedItems() {
  const { theme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (theme !== 'light') return;
    const items = [...document.querySelectorAll<HTMLElement>('[data-navbar-item]')];

    let frame = 0;

    const update = () => {
      frame = 0;
      const darkAreas = [
        ...document.querySelectorAll<HTMLElement>("[data-theme='dark'][data-invert]"),
      ].map(element => element.getBoundingClientRect());

      for (const item of items) {
        const { top, bottom } = item.getBoundingClientRect();
        const isOverDark = darkAreas.some(area => bottom > area.top && top < area.bottom);
        item.dataset.theme = isOverDark ? 'dark' : '';
      }
    };

    const requestUpdate = () => {
      frame ||= requestAnimationFrame(update);
    };

    document.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      items.forEach(item => delete item.dataset.theme);
    };
  }, [theme, pathname]);
}
