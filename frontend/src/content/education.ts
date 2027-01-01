import type { StaticImageData } from 'next/image';
import danishSchool from '@/assets/images/schools/danish-school.png';
import finalUniversity from '@/assets/images/schools/final-university.png';
import punjabCollege from '@/assets/images/schools/punjab-college.png';

export type Education = {
  period: string;
  title: string;
  school: { name: string; logo: StaticImageData; href?: string };
  /** A big number on the right side */
  result?: { value: string; label: string };
  /** For a course that is not finished: a line with one part for every year */
  years?: { done: number; total: number };
};

export const educationIntro = 'My academic background';

/** The file is in the public folder. To update it, replace it and keep the same name. */
export const cv = { href: '/Muhammad_Umair_CV.pdf', fileName: 'Muhammad_Umair_CV.pdf' };

/** The Education part of the home page, newest first */
export const education: Education[] = [
  {
    period: 'Graduating in 2027',
    title: 'Bachelor of Software Engineering',
    school: {
      name: 'Final International University',
      logo: finalUniversity,
      href: 'https://www.final.edu.tr',
    },
    years: { done: 3, total: 4 },
  },
  {
    period: '2021 – 2023',
    title: 'Intermediate',
    school: { name: 'Punjab College', logo: punjabCollege, href: 'https://pgc.edu' },
    result: { value: '91%', label: 'Grade A+' },
  },
  {
    period: '2019 – 2020',
    title: 'Matriculation',
    // The school has no website of its own. This is its official page.
    school: {
      name: 'Danish School',
      logo: danishSchool,
      href: 'https://www.facebook.com/DPSCMardan/',
    },
    result: { value: '95.2%', label: 'Grade A+' },
  },
];
