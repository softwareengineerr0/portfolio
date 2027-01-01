'use client';

import NextLink from 'next/link';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { navLinks } from '@/content/site';
import { getLiquidNeck } from '@/lib/liquid';
import { clamp } from '@/lib/utils';
import styles from './phone-menu.module.css';

const buttonRadius = 34;
const dropRadius = 39;
/** How far the drops go from the button, in a quarter circle from left to top */
const distance = 196;
/** The liquid breaks when a drop is this far away */
const reach = 158;

const places = navLinks.map((_, index) => {
  const angle = Math.PI + (index / (navLinks.length - 1)) * (Math.PI / 2);
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
});

type PhoneMenuProps = {
  currentIndex: number;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
};

/** The menu on phones: drops that pull out of a round button near the thumb */
export function PhoneMenu({ currentIndex, onNavigate }: PhoneMenuProps) {
  const [open, setOpen] = useState(false);
  const [pressed, setPressed] = useState(-1);
  const svgRef = useRef<SVGSVGElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropsRef = useRef(places.map(() => ({ place: 0, speed: 0 })));
  const reduceMotion = useReducedMotion();

  const activeIndex = pressed === -1 ? currentIndex : pressed;

  // Move the drops like they hang on springs, and stop drawing when they rest
  useEffect(() => {
    const circles = [...(svgRef.current?.querySelectorAll('circle') ?? [])];
    const necks = [...(svgRef.current?.querySelectorAll('path') ?? [])];
    const links = [...(listRef.current?.querySelectorAll('a') ?? [])];
    const drops = dropsRef.current;
    const target = Number(open);
    let frame = 0;
    let start = 0;
    let lastTime = 0;

    const draw = () => {
      drops.forEach(({ place }, index) => {
        const x = places[index].x * place;
        const y = places[index].y * place;
        // A drop is small inside the button and grows on its way out
        const size = clamp(0.62 + place * 0.38, 0.5, 1.06);
        const radius = dropRadius * size;
        const transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${size.toFixed(3)})`;

        circles[index].style.transform = transform;
        links[index].style.transform = transform;
        // The glass appears first, and then its edge and the word
        links[index].style.opacity = String(clamp(place * 8, 0, 1));
        links[index].style.setProperty(
          '--free',
          clamp((place - 0.5) * 2.6, 0, 1).toFixed(3),
        );
        necks[index].setAttribute(
          'd',
          getLiquidNeck({ x: 0, y: 0, radius: buttonRadius }, { x, y, radius }, reach),
        );
      });
    };

    const animate = (now: number) => {
      start ||= now;
      const passed = Math.min((now - (lastTime || now)) / 1000, 0.032);
      lastTime = now;
      let moving = false;

      drops.forEach((drop, index) => {
        // One after the other. On the way back the last one goes first.
        const turn = open ? index : drops.length - 1 - index;
        if (now - start < turn * (open ? 45 : 28)) {
          moving = true;
          return;
        }
        // Out with a little swing, back without one
        const [stiffness, damping] = open ? [210, 20] : [230, 30];
        // Small steps keep the spring calm when the phone is busy
        for (let step = 0; step < 4; step++) {
          const force = (target - drop.place) * stiffness - drop.speed * damping;
          drop.speed += (force * passed) / 4;
          drop.place += (drop.speed * passed) / 4;
        }
        if (Math.abs(target - drop.place) > 0.001 || Math.abs(drop.speed) > 0.01) {
          moving = true;
        } else {
          drop.place = target;
          drop.speed = 0;
        }
      });

      draw();
      if (moving) frame = requestAnimationFrame(animate);
    };

    if (reduceMotion) {
      drops.forEach(drop => Object.assign(drop, { place: target, speed: 0 }));
      draw();
    } else {
      frame = requestAnimationFrame(animate);
    }

    return () => cancelAnimationFrame(frame);
  }, [open, reduceMotion]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const toggle = () => {
    setPressed(-1);
    setOpen(!open);
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    // Show the new colour for a moment before the drops go back
    setPressed(index);
    window.setTimeout(() => setOpen(false), 180);
    onNavigate(event, navLinks[index].href);
  };

  return (
    <div className={styles.menu} data-open={open}>
      <div aria-hidden className={styles.backdrop} onClick={() => setOpen(false)} />
      <div className={styles.anchor}>
        {/* One soft colour for the button, the drops and the liquid between them */}
        <svg aria-hidden className={styles.liquid} width="1" height="1" ref={svgRef}>
          {navLinks.map(({ label }) => (
            <g key={label}>
              <path />
              <circle r={dropRadius} />
            </g>
          ))}
          <circle r={buttonRadius} />
        </svg>
        <nav id="phone-menu" aria-label="Menu" inert={!open} ref={listRef}>
          {navLinks.map(({ label, href, icon }, index) => (
            <NextLink
              key={label}
              href={href}
              className={styles.link}
              data-active={open && index === activeIndex}
              aria-current={index === currentIndex ? 'location' : undefined}
              onClick={event => handleClick(event, index)}
            >
              <span className={styles.label}>
                <Icon icon={icon} size={23} />
                {label}
              </span>
            </NextLink>
          ))}
        </nav>
        <button
          type="button"
          className={styles.button}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="phone-menu"
          onClick={toggle}
          ref={buttonRef}
        >
          <span className={styles.line} />
          <span className={styles.line} />
          <span className={styles.line} />
        </button>
      </div>
    </div>
  );
}
