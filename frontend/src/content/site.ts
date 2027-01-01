/** Your name, links and menu. Change them here and the whole site updates. */
export const site = {
  name: 'Muhammad Umair',
  role: 'Software',
  /** These words change one by one on the home page. It starts with "Software + Engineer". */
  disciplines: ['Engineer', 'Developer', 'Builder', 'Learner'],
  title: 'Software Engineer',
  description:
    'Portfolio of Muhammad Umair, a full-stack developer and final-year software engineering student.',
  /** Add your real address when the site is online. It is used for link previews. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

/** The icons are for the phone menu */
export const navLinks = [
  { label: 'Projects', href: '/#project-1', icon: 'laptop' },
  { label: 'About', href: '/#about', icon: 'person' },
  { label: 'Education', href: '/#education', icon: 'school' },
  { label: 'Contact', href: '/#contact', icon: 'send' },
] as const;

/** The icons in the menu. `icon` is the name of a picture in public/icons/icons.svg */
export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/softwareengineerr0', icon: 'github' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/muhammad-umair-233a023ba/',
    icon: 'linkedin',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/software_______engineer/',
    icon: 'instagram',
  },
] as const;
