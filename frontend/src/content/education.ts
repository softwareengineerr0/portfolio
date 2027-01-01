export type Education = {
  period: string;
  title: string;
  school: string;
  text: string;
  /** A big number on the right side */
  result?: { value: string; label: string };
  /** For a course that is not finished: a line with one part for every year */
  years?: { done: number; total: number };
};

export const educationIntro =
  'From a classroom in Mardan to the last year of a software engineering degree in Cyprus.';

/** The Education part of the home page, newest first */
export const education: Education[] = [
  {
    period: 'Graduating in 2027',
    title: 'Bachelor of Software Engineering',
    school: 'Final International University, Northern Cyprus',
    text: 'Three years finished, one to go. I study algorithms, data structures, web technologies, object-oriented programming and software design.',
    years: { done: 3, total: 4 },
  },
  {
    period: '2023 – 2024',
    title: 'Programming and English courses',
    school: 'Computer academy and TIME Coaching School, Mardan',
    text: 'My first real code: HTML, CSS, Python and C++. In the same year I prepared for IELTS, with an average band score of 7 in the practice exams.',
  },
  {
    period: '2021 – 2023',
    title: 'Intermediate, Pre-Engineering',
    school: 'Punjab College, Mardan',
    text: 'Two years before university, with a focus on engineering subjects.',
    result: { value: '91%', label: 'Grade A+' },
  },
  {
    period: '2019 – 2020',
    title: 'Matriculation',
    school: 'Danish School, Mardan',
    text: 'The final school exams, and the best result so far.',
    result: { value: '95.2%', label: 'Grade A+' },
  },
];
