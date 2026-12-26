// what does not change with the language
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/guillermo-and%C3%BAjar-mart%C3%ADnez/',
  github: 'https://github.com/Guillegas',
  email: 'mailto:guilleandumarti@gmail.com',
  cv: '/Guillermo_Andujar_CV_EN.pdf', // printed from ~/Developer/cv/cv-en-web.html
};
// most important first. `hidden` = the repository is private, so there is no GitHub link to open
export const PROJECTS = [
  {
    name: 'Clapframe',
    slug: 'clapframe',
    tech: ['Python', 'FastAPI', 'React', 'TypeScript', 'Supabase', 'pgvector', 'Claude', 'Twelve Labs', 'ElevenLabs', 'Remotion', 'Google Cloud'],
    links: [
      ['Web', 'https://clapframe.com'],
    ],
    hidden: true,
  },
  {
    name: 'Tattoo Inkprep',
    slug: 'inkprep',
    tech: ['Flutter', 'Riverpod', 'Supabase', 'Python', 'FastAPI', 'scikit-image', 'RevenueCat', 'PostHog'],
    links: [
      ['Web', 'https://inkprep.app'],
      ['App Store', 'https://apps.apple.com/app/tattoo-inkprep/id6779962402'],
      ['Instagram', 'https://www.instagram.com/inkprep.app/'],
      ['GitHub', 'https://github.com/Guillegas/Design-Analyst'],
    ],
  },
  {
    name: 'Fede Gas Seminars',
    slug: 'seminars',
    tech: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Drizzle', 'Tailwind CSS', 'Resend', 'Vercel'],
    links: [
      ['Web', 'https://fedegastattoo.com'],
      ['Instagram', 'https://www.instagram.com/fede_gas_tattoo/'],
    ],
    hidden: true,
  },
  {
    name: 'Taiko',
    slug: 'taiko',
    tech: ['Java', 'Spring Boot', 'Spring AI', 'OpenAI', 'PostgreSQL', 'pgvector', 'React'],
    links: [
      ['Web', 'https://taiko-landing.vercel.app'],
      ['GitHub', 'https://github.com/Guillegas/Taiko'],
    ],
  },
  {
    name: 'Wialth',
    slug: 'wialth',
    tech: ['Flutter', 'Riverpod', 'Supabase', 'OpenAI', 'Firebase', 'RevenueCat'],
    links: [
      ['Web', 'https://wialth.app'],
      ['GitHub', 'https://github.com/Guillegas/Wialth-Web'],
    ],
  },
];
