import type { StaticImageData } from 'next/image';
import aetherLink from '@/assets/images/projects/aether-link.jpg';
import busTracker1 from '@/assets/images/projects/bus-tracker-1.jpg';
import busTracker2 from '@/assets/images/projects/bus-tracker-2.jpg';
import girneFinder from '@/assets/images/projects/girne-finder.jpg';

export type Project = {
  /** The page address: /projects/slug */
  slug: string;
  title: string;
  description: string;
  /** Shown as a list at the top of the project page */
  roles: string[];
  /** The 3D device on the home page. A phone needs two screenshots. */
  device:
    | { type: 'laptop'; screens: [StaticImageData] }
    | { type: 'phone'; screens: [StaticImageData, StaticImageData] };
  /** Live website or code, if it is public */
  link?: { label: string; href: string };
  sections: Array<{ heading: string; text: string[] }>;
};

/** Every project here gets a place on the home page and its own page */
export const projects: Project[] = [
  {
    slug: 'aether-link',
    title: 'Aether Link, a private AI assistant',
    description:
      'A team project that answers questions from a company’s own documents, without sending them to the cloud',
    roles: [
      'Team project',
      'Frontend',
      'Admin user safety',
      'React and TypeScript',
      'FastAPI',
    ],
    device: { type: 'laptop', screens: [aetherLink] },
    sections: [
      {
        heading: 'The problem',
        text: [
          'Companies want to ask an AI about their own documents, but many of those documents are private and cannot be sent to an outside service.',
          'Aether Link runs the AI model offline, finds the right parts of the documents and uses them to answer.',
        ],
      },
      {
        heading: 'My part',
        text: [
          'I build the frontend with React and TypeScript, including the login, dashboard, chat and document pages.',
          'I also work on the admin user-safety area, where an admin can quarantine a user, check user health and remove data.',
        ],
      },
      {
        heading: 'How it is built',
        text: [
          'The backend uses FastAPI with PostgreSQL, Redis and Celery. ChromaDB stores the document search data and Ollama runs the language model.',
        ],
      },
    ],
  },
  {
    slug: 'trnc-bus-tracker',
    title: 'TRNC bus tracker',
    description: 'An Android app for following local buses in Northern Cyprus on a map',
    roles: ['Mobile app', 'Flutter', 'Firebase', 'OpenStreetMap'],
    device: { type: 'phone', screens: [busTracker1, busTracker2] },
    sections: [
      {
        heading: 'The idea',
        text: [
          'It can be hard to know where a local bus is. This app shows buses on a map, so people can see them from their phone.',
        ],
      },
      {
        heading: 'How it is built',
        text: [
          'The app is made with Flutter. Firebase keeps the bus data, and the map comes from OpenStreetMap, which is free to use.',
        ],
      },
    ],
  },
  {
    slug: 'girne-delivery-finder',
    title: 'Girne Delivery Finder',
    description: 'A map for finding apartments in Girne by name, made mainly for phones',
    roles: ['Full stack', 'Maps', 'FastAPI', 'PostgreSQL', 'Docker'],
    device: { type: 'laptop', screens: [girneFinder] },
    sections: [
      {
        heading: 'The problem',
        text: [
          'Apartments in Girne can be hard to find by name. This site keeps them as pins on a map, and people who log in can add new ones.',
        ],
      },
      {
        heading: 'From a builder to my own backend',
        text: [
          'The first version was made with the app builder Base44. I chose to move it to my own backend with FastAPI and PostgreSQL, running in Docker, to have full control of the data and logins.',
        ],
      },
    ],
  },
];

export const getProject = (slug: string) =>
  projects.find(project => project.slug === slug);
