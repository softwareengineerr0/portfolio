/** Your name, links and menu. Change them here and the whole site updates. */
export const site = {
  name: 'Muhammad Umair',
  role: 'Engineer',
  /** These words change one by one on the home page */
  disciplines: ['Developer', 'Builder', 'Learner'],
  title: 'Software Engineer',
  description:
    'Portfolio of Muhammad Umair, a software engineering student who builds web and mobile apps.',
  /** Add your real address when the site is online. It is used for link previews. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

export const navLinks = [
  { label: 'Projects', href: '/#project-1' },
  { label: 'About', href: '/#about' },
  { label: 'Articles', href: '/articles' },
  { label: 'Contact', href: '/contact' },
];

/** To add LinkedIn: { label: 'LinkedIn', href: 'https://...', icon: 'linkedin' } */
export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/softwareengineerr0', icon: 'github' },
] as const;
