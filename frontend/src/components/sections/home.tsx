'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { Footer } from '@/components/layout/footer';
import { projects } from '@/content/projects';
import { ContactForm } from './contact-form';
import { EducationSection } from './education';
import { Intro } from './intro';
import { Profile } from './profile';
import { ProjectSummary } from './project-summary';

/** The whole home page. It starts the animations of a section when you scroll to it. */
export function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { visibleSections, scrolledDown } = useVisibleSections(containerRef);

  return (
    <div ref={containerRef}>
      <Intro id="intro" scrollIndicatorHidden={scrolledDown} />
      {projects.map((project, index) => {
        const id = `project-${index + 1}`;
        return (
          <ProjectSummary
            key={project.slug}
            id={id}
            number={index + 1}
            project={project}
            alternate={index % 2 === 1}
            visible={visibleSections.includes(id)}
          />
        );
      })}
      <Profile id="about" visible={visibleSections.includes('about')} />
      <EducationSection id="education" visible={visibleSections.includes('education')} />
      <ContactForm id="contact" visible={visibleSections.includes('contact')} />
      <Footer />
    </div>
  );
}

function useVisibleSections(containerRef: RefObject<HTMLElement | null>) {
  const [visibleSections, setVisibleSections] = useState<string[]>([]);
  const [scrolledDown, setScrolledDown] = useState(false);

  useEffect(() => {
    const sections = containerRef.current?.querySelectorAll('section[id]');
    const intro = document.getElementById('intro');
    if (!sections || !intro) return;

    const sectionObserver = new IntersectionObserver(
      entries => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          sectionObserver.unobserve(target);
          setVisibleSections(current => [...current, target.id]);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
    );

    const introObserver = new IntersectionObserver(
      ([entry]) => setScrolledDown(!entry.isIntersecting),
      { rootMargin: '-100% 0px 0px 0px' },
    );

    sections.forEach(section => sectionObserver.observe(section));
    introObserver.observe(intro);

    return () => {
      sectionObserver.disconnect();
      introObserver.disconnect();
    };
  }, [containerRef]);

  return { visibleSections, scrolledDown };
}
