# Frontend

The website part of my portfolio, built with Next.js, TypeScript, CSS Modules, Motion and Three.js.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The contact form also needs the backend, see `backend/README.md`.

## Change the content

| What                            | Where                                                    |
| ------------------------------- | -------------------------------------------------------- |
| Name, menu and links            | `src/content/site.ts`                                    |
| About text                      | `src/content/about.ts`                                   |
| Projects and their details      | `src/content/projects.ts`                                |
| Education                       | `src/content/education.ts`                               |
| Your photo                      | `src/assets/images/profile.jpg`                          |
| Your CV                         | `public/Muhammad_Umair_CV.pdf`                           |
| School logos                    | `src/assets/images/schools`                              |
| Project screenshots             | `src/assets/images/projects`                             |
| Colours, font sizes and spacing | `src/lib/theme.ts`                                       |
| Sounds                          | `public/sounds`, and their volume in `src/lib/sounds.ts` |

Keep the same file names when you replace a picture. Good sizes are 2560 x 1600 for a laptop, 750 x 1624 for a phone and 1200 x 1500 for your photo.

## Folders

- `src/app` has the pages
- `src/components/ui` has small parts, like buttons and text
- `src/components/layout` has the menu, footer and dark mode
- `src/components/sections` has the big parts of each page
- `src/components/three` has the 3D ball and devices
- `src/hooks` and `src/lib` have helper code

## Other commands

- `npm run build` makes the final version
- `npm run lint` checks the code for mistakes
- `npm run typecheck` checks the TypeScript types
