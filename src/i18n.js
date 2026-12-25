// name, section labels and every text of the site, in the three languages
export const LANGS = [
  ['en', 'English'],
  ['es', 'Español'],
  ['de', 'Deutsch'],
];
export const TEXT = {
  en: {
    line: 'Software engineer building AI-driven products, from the first commit to the people who use them.',
    home: 'Home',
    nav: 'Sections',
    s: [
      ['Projects', 'Five products, from\nAI video to iOS'],
      ['Experience', 'Where I have worked\nand studied'],
      ['About me', 'Who I am and\nhow I work'],
      ['Hobbies', 'Life away from\nthe screen'],
      ['Contact', 'Email, LinkedIn\nand GitHub'],
    ],
    p: [
      [
        'Founding Engineer',
        'AI video SaaS that turns a brand’s raw footage into a library you can search in plain language, down to the exact take. Built alone, now with its first beta customers.',
        'Private beta',
      ],
      [
        'Founder',
        'iOS app that matches the colors of a tattoo design to more than 1,100 real inks. Thousands of downloads and paying subscribers in several countries.',
        'inkprep.app',
      ],
      [
        'Platform and launch',
        'Booking platform, admin panel and launch for a tattoo artist’s seminars. The first weekend sold out in one week with no ad spend.',
        'fedegastattoo.com',
      ],
      [
        'With Guillermo Jiménez',
        'AI sales assistant that recommends real products from a store’s catalog, on the web, WhatsApp and Telegram.',
        'View code',
      ],
      [
        'With Guillermo Jiménez',
        'iOS app that teaches personal finance from zero, with no previous knowledge needed. Working prototype, not launched.',
        'Prototype',
      ],
    ],
    shot: n => `${n} website`,
    j: [
      [
        'Jul 2026 – now',
        'Founding Engineer, Clapframe',
        'Bakano',
        'Built Clapframe alone, from first commit to beta customers.',
      ],
      [
        'Jun 2026 – now',
        'Full Stack AI Systems & Automations Developer',
        'Bakano',
        'AI automations for customer service, logistics and internal operations.',
      ],
      ['May 2026 – now', 'Founder, Tattoo Inkprep', 'Side project', 'From idea to the App Store in about two months.'],
      [
        'Feb – May 2026',
        'Software Developer Intern',
        'People Recruitment Tools Europe, Vienna',
        'Platform features, internal tools and data workflows.',
      ],
      ['Apr – Jul 2025', 'Software Developer Intern', 'Atos, Seville', 'APIs with FastAPI in a Scrum team.'],
      ['2026 – 2027', 'AI and Big Data, specialization course', 'DigitechFP', ''],
      ['2024 – 2026', 'Multiplatform App Development, higher technician', 'IES Hermanos Machado', ''],
    ],
    a: [
      'I build products on my own and get them into people’s hands.',
      'I am the only engineer behind Clapframe, an AI video SaaS, and the founder of Tattoo Inkprep, an iOS app with paying users in several countries.',
      'I cover product, design, code and launch.',
    ],
    f: [
      ['What I work with', 'Python, TypeScript, React, FastAPI, Flutter, PostgreSQL, Supabase, RAG and vector search'],
      ['Languages', 'Spanish, English and German'],
      ['Based in', 'Seville, Spain'],
    ],
    h: ['Osaka', 'On the ice', 'London', 'Super Nintendo World', 'Quad ride at sunset'],
    mail: 'Send me an email',
  },
  es: {
    line: 'Ingeniero de software. Creo productos con IA, del primer commit a las personas que los usan.',
    home: 'Inicio',
    nav: 'Secciones',
    s: [
      ['Proyectos', 'Cinco productos, de\nvídeo con IA a iOS'],
      ['Experiencia', 'Dónde he trabajado\ny estudiado'],
      ['Sobre mí', 'Quién soy y\ncómo trabajo'],
      ['Hobbies', 'La vida lejos\nde la pantalla'],
      ['Contacto', 'Email, LinkedIn\ny GitHub'],
    ],
    p: [
      [
        'Founding Engineer',
        'SaaS de vídeo con IA que convierte el material en bruto de una marca en una biblioteca donde buscar con lenguaje natural, hasta la toma exacta. Lo he construido solo y ya tiene sus primeros clientes beta.',
        'Beta privada',
      ],
      [
        'Fundador',
        'App de iOS que encuentra, entre más de 1.100 tintas reales, los colores de un diseño de tatuaje. Miles de descargas y suscriptores de pago en varios países.',
        'inkprep.app',
      ],
      [
        'Plataforma y lanzamiento',
        'Plataforma de reservas, panel de administración y lanzamiento de los seminarios de un tatuador. El primer fin de semana se agotó en una semana, sin invertir en publicidad.',
        'fedegastattoo.com',
      ],
      [
        'Con Guillermo Jiménez',
        'Asistente de ventas con IA que recomienda productos reales del catálogo de una tienda, en la web, WhatsApp y Telegram.',
        'Ver código',
      ],
      [
        'Con Guillermo Jiménez',
        'App de iOS que enseña finanzas personales desde cero, sin conocimientos previos. Prototipo funcional, sin lanzar.',
        'Prototipo',
      ],
    ],
    shot: n => `Web de ${n}`,
    j: [
      [
        'Jul 2026 – hoy',
        'Founding Engineer, Clapframe',
        'Bakano',
        'Construí Clapframe solo, del primer commit a los clientes beta.',
      ],
      [
        'Jun 2026 – hoy',
        'Desarrollador Full Stack de Sistemas de IA y Automatizaciones',
        'Bakano',
        'Automatizaciones con IA para atención al cliente, logística y operaciones internas.',
      ],
      ['May 2026 – hoy', 'Fundador, Tattoo Inkprep', 'Proyecto propio', 'De la idea a la App Store en unos dos meses.'],
      [
        'Feb – may 2026',
        'Desarrollador de software en prácticas',
        'People Recruitment Tools Europe, Viena',
        'Funciones de la plataforma, herramientas internas y flujos de datos.',
      ],
      [
        'Abr – jul 2025',
        'Desarrollador de software en prácticas',
        'Atos, Sevilla',
        'APIs con FastAPI en un equipo Scrum.',
      ],
      ['2026 – 2027', 'Curso de especialización en IA y Big Data', 'DigitechFP', ''],
      ['2024 – 2026', 'Grado Superior en Desarrollo de Aplicaciones Multiplataforma', 'IES Hermanos Machado', ''],
    ],
    a: [
      'Creo productos por mi cuenta y los pongo en manos de la gente.',
      'Soy el único ingeniero detrás de Clapframe, un SaaS de vídeo con IA, y el fundador de Tattoo Inkprep, una app de iOS con usuarios de pago en varios países.',
      'Me encargo del producto, el diseño, el código y el lanzamiento.',
    ],
    f: [
      [
        'Con qué trabajo',
        'Python, TypeScript, React, FastAPI, Flutter, PostgreSQL, Supabase, RAG y búsqueda vectorial',
      ],
      ['Idiomas', 'Español, inglés y alemán'],
      ['Dónde vivo', 'Sevilla, España'],
    ],
    h: ['Osaka', 'Sobre el hielo', 'Londres', 'Super Nintendo World', 'En quad al atardecer'],
    mail: 'Escríbeme un email',
  },
  de: {
    line: 'Softwareentwickler für KI-Produkte, vom ersten Commit bis zu den Menschen, die sie nutzen.',
    home: 'Start',
    nav: 'Bereiche',
    s: [
      ['Projekte', 'Fünf Produkte, von\nKI-Video bis iOS'],
      ['Erfahrung', 'Wo ich gearbeitet\nund gelernt habe'],
      ['Über mich', 'Wer ich bin und\nwie ich arbeite'],
      ['Hobbys', 'Das Leben abseits\ndes Bildschirms'],
      ['Kontakt', 'E-Mail, LinkedIn\nund GitHub'],
    ],
    p: [
      [
        'Founding Engineer',
        'KI-Video-SaaS, das das Rohmaterial einer Marke in eine Bibliothek verwandelt, die sich in natürlicher Sprache bis zur exakten Aufnahme durchsuchen lässt. Allein entwickelt, jetzt mit den ersten Beta-Kunden.',
        'Private Beta',
      ],
      [
        'Gründer',
        'iOS-App, die den Farben eines Tattoo-Designs passende Tinten aus über 1.100 echten Farbtönen zuordnet. Tausende Downloads und zahlende Abonnenten in mehreren Ländern.',
        'inkprep.app',
      ],
      [
        'Plattform und Launch',
        'Buchungsplattform, Adminbereich und Launch für die Seminare eines Tätowierers. Das erste Wochenende war in einer Woche ausgebucht, ganz ohne Werbebudget.',
        'fedegastattoo.com',
      ],
      [
        'Mit Guillermo Jiménez',
        'KI-Verkaufsassistent, der echte Produkte aus dem Katalog eines Geschäfts empfiehlt, im Web, auf WhatsApp und Telegram.',
        'Code ansehen',
      ],
      [
        'Mit Guillermo Jiménez',
        'iOS-App, die persönliche Finanzen von Grund auf erklärt, ganz ohne Vorkenntnisse. Funktionierender Prototyp, nicht veröffentlicht.',
        'Prototyp',
      ],
    ],
    shot: n => `Website von ${n}`,
    j: [
      [
        'Juli 2026 – heute',
        'Founding Engineer, Clapframe',
        'Bakano',
        'Clapframe allein entwickelt, vom ersten Commit bis zu den Beta-Kunden.',
      ],
      [
        'Juni 2026 – heute',
        'Full-Stack-Entwickler für KI-Systeme und Automatisierung',
        'Bakano',
        'KI-Automatisierungen für Kundenservice, Logistik und interne Abläufe.',
      ],
      [
        'Mai 2026 – heute',
        'Gründer, Tattoo Inkprep',
        'Eigenes Projekt',
        'Von der Idee bis in den App Store in rund zwei Monaten.',
      ],
      [
        'Feb. – Mai 2026',
        'Praktikant in der Softwareentwicklung',
        'People Recruitment Tools Europe, Wien',
        'Plattformfunktionen, interne Tools und Daten-Workflows.',
      ],
      [
        'Apr. – Juli 2025',
        'Praktikant in der Softwareentwicklung',
        'Atos, Sevilla',
        'APIs mit FastAPI in einem Scrum-Team.',
      ],
      ['2026 – 2027', 'Spezialisierungskurs in KI und Big Data', 'DigitechFP', ''],
      ['2024 – 2026', 'Höhere Berufsausbildung in Multiplattform-App-Entwicklung', 'IES Hermanos Machado', ''],
    ],
    a: [
      'Ich entwickle Produkte eigenständig und bringe sie zu den Menschen.',
      'Ich bin der einzige Entwickler hinter Clapframe, einem KI-Video-SaaS, und Gründer von Tattoo Inkprep, einer iOS-App mit zahlenden Nutzern in mehreren Ländern.',
      'Ich kümmere mich um Produkt, Design, Code und Launch.',
    ],
    f: [
      ['Womit ich arbeite', 'Python, TypeScript, React, FastAPI, Flutter, PostgreSQL, Supabase, RAG und Vektorsuche'],
      ['Sprachen', 'Spanisch, Englisch und Deutsch'],
      ['Wohnort', 'Sevilla, Spanien'],
    ],
    h: ['Osaka', 'Auf dem Eis', 'London', 'Super Nintendo World', 'Quadtour bei Sonnenuntergang'],
    mail: 'Schreib mir eine E-Mail',
  },
};
export const ROLE = {
  en: 'Software & AI engineer',
  es: 'Ingeniero de software e IA',
  de: 'Software- und KI-Entwickler',
};
export const LIVES = {
  en: 'I live in Seville and speak Spanish, English and German.',
  es: 'Vivo en Sevilla y hablo español, inglés y alemán.',
  de: 'Ich lebe in Sevilla und spreche Spanisch, Englisch und Deutsch.',
};
export const MENU = { en: ['Menu', 'Close'], es: ['Menú', 'Cerrar'], de: ['Menü', 'Schließen'] };
// texts of the Projects page: the search demo and the example chat
export const UI = {
  en: {
    h: ['Software &', 'AI engineer'],
    say: 'I build AI products on my own and take them from the first commit to paying customers.',
    work: 'See the work',
    mail: 'Write to me',
    q: [
      ['neon lights at night', 0],
      ['snow on the mountains', 1],
      ['a clock tower', 2],
      ['an elephant', 5],
      ['palm trees', 4],
    ],
    find: 'Find',
    nb: 'The idea behind Clapframe, shown here with my own travel photos.',
    chat: [
      'Something warm for the mountains, under 60 euros?',
      'This fleece from your catalog: 45 euros, in stock in your size.',
    ],
    me: 'Me',
    cb: 'An example conversation',
  },
  es: {
    h: ['Ingeniero de', 'software e IA'],
    say: 'Creo productos con IA por mi cuenta y los llevo del primer commit a clientes que pagan.',
    work: 'Ver proyectos',
    mail: 'Escríbeme',
    q: [
      ['luces de neón de noche', 0],
      ['nieve en las montañas', 1],
      ['una torre con reloj', 2],
      ['un elefante', 5],
      ['palmeras', 4],
    ],
    find: 'Busca',
    nb: 'La idea de Clapframe, mostrada aquí con fotos de mis viajes.',
    chat: [
      '¿Algo de abrigo para la montaña por menos de 60 euros?',
      'Este forro polar del catálogo: 45 euros y queda tu talla.',
    ],
    me: 'Sobre mí',
    cb: 'Conversación de ejemplo',
  },
  de: {
    h: ['Software- und', 'KI-Entwickler'],
    say: 'Ich entwickle eigenständig KI-Produkte, vom ersten Commit bis zu zahlenden Kunden.',
    work: 'Projekte ansehen',
    mail: 'Schreib mir',
    q: [
      ['Neonlichter bei Nacht', 0],
      ['Schnee auf den Bergen', 1],
      ['ein Uhrturm', 2],
      ['ein Elefant', 5],
      ['Palmen', 4],
    ],
    find: 'Finde',
    nb: 'Die Idee hinter Clapframe, hier mit meinen eigenen Reisefotos.',
    chat: [
      'Etwas Warmes für die Berge, unter 60 Euro?',
      'Diese Fleecejacke aus dem Katalog: 45 Euro, in deiner Größe vorrätig.',
    ],
    me: 'Über mich',
    cb: 'Beispielgespräch',
  },
};
