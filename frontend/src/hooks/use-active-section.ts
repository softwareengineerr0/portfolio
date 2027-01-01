'use client';

import { useEffect, useState } from 'react';

/** The id of the home page section that is in the middle of the screen */
export function useActiveSection(pathname: string) {
  const [active, setActive] = useState({ pathname, id: '' });

  useEffect(() => {
    // A thin line in the middle of the screen. The section that touches it is active.
    const observer = new IntersectionObserver(
      entries => {
        const current = entries.find(entry => entry.isIntersecting);
        if (current) setActive({ pathname, id: current.target.id });
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );

    document
      .querySelectorAll('main section[id]')
      .forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return active.pathname === pathname ? active.id : '';
}
