import type { StaticImageData } from 'next/image';
import aetherLink from '@/assets/images/projects/aether-link.jpg';
import anatolianGallery from '@/assets/images/projects/anatolian-gallery.jpg';
import anatolianHome from '@/assets/images/projects/anatolian-home.jpg';
import mohmands from '@/assets/images/projects/mohmands.jpg';

/** `video` is a file in public/videos, and `image` is its first picture */
export type Screen = { image: StaticImageData; video?: string };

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
  sections: Array<{ heading: string; text: string[] }>;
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
    sections: [
      {
        heading: 'The problem',
        text: [
          'The answer you need is often somewhere inside a long document. Aether Link finds the right passages, writes a short answer and shows exactly where each part comes from.',
          'Every user has a private collection, so nobody can see the private files of another user.',
        ],
      },
      {
        heading: 'My part',
        text: [
          'I build the frontend with React and TypeScript, including the login, chat and document pages.',
          'I also work on the admin user-safety area, where an admin can quarantine a user, check user health and remove data.',
        ],
      },
      {
        heading: 'How it is built',
        text: [
          'The backend uses FastAPI with PostgreSQL, Redis and Celery. ChromaDB stores the document search data. The documents stay on our own server, and a hosted language model writes the answer from the passages that were found.',
          'The video shows the real interface with sample documents and a sample answer. The project is not online yet.',
        ],
      },
    ],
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
    sections: [
      {
        heading: 'The idea',
        text: [
          'People who look up a restaurant want to see the food, the prices and the opening hours. This website puts large photos first and keeps the menu and the reservation button one click away.',
        ],
      },
      {
        heading: 'What is inside',
        text: [
          'The menu has five groups: starters, main courses, pides, desserts and drinks. The gallery can be filtered by food, kebabs, drinks and kitchen.',
          'The reservation page asks for the date, the time and the number of guests, next to the opening hours and a map.',
        ],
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
    sections: [
      {
        heading: 'The idea',
        text: [
          'Mohmand has beautiful mountains that few travellers know about. This website introduces the area with large photos and short texts.',
        ],
      },
      {
        heading: 'What is inside',
        text: [
          'The home page shows the places and three reasons to travel. The about page explains what the agency offers, and the contact page has a form for questions.',
        ],
      },
    ],
  },
];

export const getProject = (slug: string) =>
  projects.find(project => project.slug === slug);
