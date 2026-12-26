# guillegas.xyz

Personal site of Guillermo Andújar, software & AI developer. Live at **[guillegas.xyz](https://guillegas.xyz)**.

A daruma made of characters stands in the middle of the page. Slide the ring around it and it turns into each section: projects, experience, about me, contact and hobbies.

## How it works

- **No framework.** Plain JavaScript modules, CSS and [Vite](https://vite.dev).
- **`src/object.js`, `src/shaders.js`**: a WebGL2 renderer. It ray-marches a 3D object with one sample per character cell and prints the result with a glyph atlas. Browsers without WebGL2 get plain pictures.
- **`src/title.js`**: the handle, sampled once into cells and redrawn with characters that keep changing.
- **`src/main.js`**: the ring, the intro, the menu, routing and the frame loop. Movement is critically damped, so nothing overshoots.
- **`src/i18n.js`**: every text in English, Spanish and German.
- Reduced motion, keyboard and touch are supported.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist`, and `npm run lint` checks the code. Add `?intro` to the address to replay the intro.

## Contact

[LinkedIn](https://www.linkedin.com/in/guillermo-and%C3%BAjar-mart%C3%ADnez/) · [GitHub](https://github.com/Guillegas)
