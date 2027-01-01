import type { StaticImageData } from 'next/image';
import aetherLink from '@/assets/images/projects/aether-link.jpg';
import anatolianGallery from '@/assets/images/projects/anatolian-gallery.jpg';
import anatolianHome from '@/assets/images/projects/anatolian-home.jpg';
import mohmands from '@/assets/images/projects/mohmands.jpg';

/** `video` is a file in public/videos, and `image` is its first picture */
export type Screen = { image: StaticImageData; video?: string };

/** A short title with one sentence */
export type Block = { title: string; text: string };

export type Project = {
  /** The page address: /projects/slug */
  slug: string;
  title: string;
  description: string;
  /** Shown as a list at the top of the project page */
  roles: string[];
  /**
   * The 3D device on the home page. A laptop has one screen, and a phone needs two.
   * `alt` describes what happens on the screens.
   */
  device:
    | { type: 'laptop'; screens: [Screen]; alt: string }
    | { type: 'phone'; screens: [Screen, Screen]; alt: string };
  /** Live website or code, if it is public */
  link?: { label: string; href: string };
  /** The project in one or two sentences */
  overview: string;
  /** How it works, step by step */
  steps?: Block[];
  featuresTitle: string;
  features: Block[];
  /** What I did in a team project */
  myPart?: string[];
  /** The tools, in groups */
  stack?: Array<{ label: string; value: string }>;
  note?: string;
};

/** Every project here gets a place on the home page and its own page */
export const projects: Project[] = [
  {
    slug: 'aether-link',
    title: 'Aether Link, answers from your own documents',
    description:
      'A team project where you upload documents, ask a question and get an answer that shows its sources',
    roles: [
      'Team project',
      'Frontend',
      'Admin user safety',
      'React and TypeScript',
      'FastAPI',
    ],
    device: {
      type: 'laptop',
      screens: [{ image: aetherLink, video: '/videos/aether-link.mp4' }],
      alt: 'Demo of Aether Link: snow falls behind the chat while someone asks how their documents are kept private. The answer appears with three sources, and a click on the first one opens the file with the sentence highlighted.',
    },
    overview:
      'Aether Link is like a smart helper for your own files. You upload documents and ask a question in normal words. It finds the right parts, writes a short answer and shows exactly where each part comes from.',
    steps: [
      {
        title: 'Upload',
        text: 'Add PDF, Word, PowerPoint, text or image files.',
      },
      {
        title: 'Check',
        text: 'Every file is scanned for viruses and read in a safe, closed space.',
      },
      {
        title: 'Ask',
        text: 'Type your question, or say it with your voice.',
      },
      {
        title: 'Answer',
        text: 'You get a short answer with sources. Click one to see the exact sentence.',
      },
    ],
    featuresTitle: 'Main features',
    features: [
      {
        title: 'Answers with proof',
        text: 'Each answer has numbered sources. If your files don’t have the answer, it tells you.',
      },
      {
        title: 'Private files',
        text: 'Every user has a separate space. Other users can’t see your private files.',
      },
      {
        title: 'Reads images',
        text: 'It finds text in photos and scans, and can read normal handwriting too.',
      },
      {
        title: 'Live voice',
        text: 'Talk to the assistant and listen to the answer.',
      },
      {
        title: 'Collections',
        text: 'Put files in groups, and ask about one group or a few chosen files.',
      },
      {
        title: 'Admin area',
        text: 'Admins can check user health, lock risky accounts and read the security log.',
      },
    ],
    myPart: [
      'Design and build of the web interface: login, chat, documents and the new look with snow and sounds',
      'Admin user safety: locking and unlocking accounts, user health and data removal',
      'Design of the browser extension that opens inside the university’s learning website',
    ],
    stack: [
      { label: 'Frontend', value: 'React, TypeScript, Vite, Tailwind CSS' },
      { label: 'Backend', value: 'Python, FastAPI, Celery' },
      { label: 'Data', value: 'PostgreSQL, Redis, ChromaDB' },
      { label: 'AI', value: 'Ollama for search, hosted language models for answers' },
      {
        label: 'Security',
        value: 'Virus scan, closed file reader, row-level access, HTTPS',
      },
      { label: 'Setup', value: 'Docker' },
    ],
    note: 'The project is not online yet. The video shows the real interface with sample files and a sample answer.',
  },
  {
    slug: 'anatolian-flame',
    title: 'Anatolian Flame, a Turkish restaurant',
    description:
      'A warm restaurant website with a full menu, a photo gallery and a table reservation page',
    roles: [
      'Website',
      'Restaurant menu',
      'Photo gallery',
      'Table reservations',
      'Netlify',
    ],
    device: {
      type: 'phone',
      screens: [
        { image: anatolianHome, video: '/videos/anatolian-home.mp4' },
        { image: anatolianGallery, video: '/videos/anatolian-gallery.mp4' },
      ],
      alt: 'The Anatolian Flame website on two phones. One scrolls from a large photo of a grilled kebab to the signature dishes, the other scrolls through the photo gallery.',
    },
    link: { label: 'Open website', href: 'https://anatolian.netlify.app' },
    overview:
      'A website for a Turkish restaurant. Guests see the food first, and the menu, the prices and the table booking are always one click away.',
    featuresTitle: 'What you can do',
    features: [
      {
        title: 'Read the menu',
        text: 'Starters, main courses, pides, desserts and drinks, with prices.',
      },
      {
        title: 'Look at the food',
        text: 'A photo gallery with filters for food, kebabs, drinks and kitchen.',
      },
      {
        title: 'Book a table',
        text: 'A form for the date, the time and the number of guests.',
      },
      {
        title: 'Find the restaurant',
        text: 'Opening hours, contact details and a map on one page.',
      },
      {
        title: 'Meet the team',
        text: 'The story of the restaurant, its chefs and common questions.',
      },
      {
        title: 'Use it on any screen',
        text: 'The pages and the menu change to fit phones and computers.',
      },
    ],
  },
  {
    slug: 'mohmands',
    title: 'Mohmands, a travel agency',
    description:
      'A travel website that shows the mountains, valleys and culture of Mohmand in Pakistan',
    roles: ['Website', 'Travel agency', 'Contact form', 'Netlify'],
    device: {
      type: 'laptop',
      screens: [{ image: mohmands, video: '/videos/mohmands.mp4' }],
      alt: 'The Mohmands website, scrolling from a green valley at sunset to photos of the mountains and three cards about the trips',
    },
    link: { label: 'Open website', href: 'https://mohmands-agency.netlify.app' },
    overview:
      'A travel website about Mohmand in Pakistan. Large photos and short texts show the mountains, the valleys and the culture to people who don’t know the area yet.',
    featuresTitle: 'What is on the website',
    features: [
      {
        title: 'Home',
        text: 'A full-screen welcome photo, places to explore and three reasons to travel.',
      },
      {
        title: 'About',
        text: 'What the agency offers, from mountain views to local food and festivals.',
      },
      {
        title: 'Contact',
        text: 'A form for questions, next to the contact details.',
      },
    ],
    stack: [{ label: 'Built with', value: 'HTML, CSS, JavaScript' }],
  },
];

export const getProject = (slug: string) =>
  projects.find(project => project.slug === slug);
