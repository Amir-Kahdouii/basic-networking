# Networking slides

Run `npm ci` here, then `npm run dev` for Remotion Studio. Each of the 15 compositions uses the same scene template as the interactive slide deck. The Studio timeline controls one slide at a time.

- Edit slide copy, device positions, and ordered send/receive steps in `src/scenes.ts`. Device coordinates are in a 1920 × 1080 frame. The camera area spans x = 1454…1830 and y = 602…978.
- Edit the matching presenter notes in `src/notes.html`, keeping one template per slide in the same order.
- `src/particles.ts` projects the globe and its routes. The latitude scanlines in `src/land.ts` come from [Natural Earth](https://www.naturalearthdata.com/) land data at 1:110m via world-atlas. The triangle animation is an original interpretation of [Dala](https://dala.craftedbygc.com/).
- `src/models.ts` draws the hardware and packet models. `src/network.ts` positions them and interpolates the active path.
- The Persian font is the Vazirmatn variable font embedded in the original deck.

Run `npm run lint` to check the source and `npm run build` to regenerate the standalone `../index.html` with all runtime code, styles, notes and font included. GitHub Pages only publishes that file.
