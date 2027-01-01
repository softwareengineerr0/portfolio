'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from 'react';
import { Icon } from '@/components/ui/icon';
import { Monogram } from '@/components/ui/monogram';
import { Transition } from '@/components/ui/transition';
import { navLinks, site, socialLinks } from '@/content/site';
import { useActiveSection } from '@/hooks/use-active-section';
import { useScrollToHash } from '@/hooks/use-scroll-to-hash';
import { useWindowSize } from '@/hooks/use-window-size';
import { cssProps, media, msToNum, numToMs } from '@/lib/style';
import { tokens } from '@/lib/theme';
import { NavToggle } from './nav-toggle';
import { useTheme } from './theme-provider';
import { ThemeToggle } from './theme-toggle';
import styles from './navbar.module.css';

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { width, height } = useWindowSize();
  const scrollToHash = useScrollToHash();
  const isMobile = width <= media.mobile || height <= 696;

  useInvertedItems();

  // The menu follows the page: the section in the middle of the screen is active.
  // Every project belongs to the Projects item.
  const activeSection = useActiveSection(pathname).replace(/^project-.*/, 'project-1');
  const isCurrent = (href: string) =>
    href.includes('#')
      ? Boolean(activeSection) && href === `${pathname}#${activeSection}`
      : pathname.startsWith(href);
  const getCurrent = (href: string) =>
    isCurrent(href) ? (href.includes('#') ? 'location' : 'page') : undefined;

  const navListRef = useRef<HTMLDivElement>(null);
  const currentIndex = navLinks.findIndex(({ href }) => isCurrent(href));
  const indicatorRef = useNavIndicator(navListRef, currentIndex);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const [path, id] = href.split('#');
    setMenuOpen(false);

    if (id && pathname === path) {
      event.preventDefault();
      scrollToHash(`#${id}`);
    }
  };

  const homeLink = pathname === '/' ? '/#intro' : '/';

  return (
    <header className={styles.navbar}>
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
          <span
            aria-hidden
            className={styles.navIndicator}
            data-visible={currentIndex !== -1}
            ref={indicatorRef}
          />
        </div>
        <SocialLinks desktop />
      </nav>
      <Transition unmount in={menuOpen} timeout={msToNum(tokens.base.durationL)}>
        {({ visible }) => (
          <nav className={styles.mobileNav} data-visible={visible}>
            {navLinks.map(({ label, href }, index) => (
              <NextLink
                key={label}
                href={href}
                className={styles.mobileNavLink}
                data-visible={visible}
                aria-current={getCurrent(href)}
                onClick={event => handleClick(event, href)}
                style={cssProps({
                  transitionDelay: numToMs(msToNum(tokens.base.durationS) + index * 50),
                })}
              >
                {label}
              </NextLink>
            ))}
            <SocialLinks />
            <ThemeToggle isMobile />
          </nav>
        )}
      </Transition>
      {!isMobile && <ThemeToggle data-navbar-item />}
    </header>
  );
}

/** Moves one line to the current menu item, so it glides from item to item */
function useNavIndicator(listRef: RefObject<HTMLDivElement | null>, index: number) {
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator || index === -1) return;

    const move = () => {
      const link = list.querySelectorAll<HTMLElement>('a')[index];
      if (!link?.offsetHeight) return;
      indicator.style.setProperty('--top', `${link.offsetTop + 8}px`);
      indicator.style.setProperty('--length', `${link.offsetHeight - 16}`);
    };

    // Measure again when the font loads or the window changes
    const observer = new ResizeObserver(move);
    observer.observe(list);
    move();
    return () => observer.disconnect();
  }, [listRef, index]);

  return indicatorRef;
}

function SocialLinks({ desktop }: { desktop?: boolean }) {
  return (
    <div className={styles.navIcons}>
      {socialLinks.map(({ label, href, icon }) => (
        <a
          key={label}
          data-navbar-item={desktop || undefined}
          className={styles.navIconLink}
          aria-label={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon className={styles.navIcon} icon={icon} />
        </a>
      ))}
    </div>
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
