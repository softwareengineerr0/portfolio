'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { Monogram } from '@/components/ui/monogram';
import { Transition } from '@/components/ui/transition';
import { navLinks, site, socialLinks } from '@/content/site';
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
  const [clicked, setClicked] = useState({ pathname, hash: '' });
  const [menuOpen, setMenuOpen] = useState(false);
  const { width, height } = useWindowSize();
  const scrollToHash = useScrollToHash();
  const isMobile = width <= media.mobile || height <= 696;

  useInvertedItems();

  // The menu item that was clicked last stays active until the page changes
  const currentHash = clicked.pathname === pathname ? clicked.hash : '';
  const getCurrent = (href: string) => {
    const isCurrent = href.includes('#')
      ? href === `${pathname}${currentHash}`
      : pathname.startsWith(href);
    return isCurrent ? 'page' : undefined;
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const [path, id] = href.split('#');
    setMenuOpen(false);
    setClicked({ pathname: path, hash: id ? `#${id}` : '' });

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
        <div className={styles.navList}>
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
