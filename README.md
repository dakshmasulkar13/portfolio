# Daksh Masulkar — The Digital Identity

React + Vite + TypeScript, GSAP/ScrollTrigger, Lenis smooth scroll, three.js via React Three Fiber.

## Run
```
npm install
npm run dev        # local
npm run build      # type-check + production build into dist/
```

## Deploy (Vercel)
Import the folder/repo in Vercel — `vercel.json` is already configured (Vite, `dist`).
After you have your domain, change `og:image` in `index.html` to an absolute URL (e.g. `https://your-domain.com/og.jpg`).

## Fill in your real details — `src/data/content.ts`
`LINKS.email / linkedin / github / resume` and each project's `github` / `demo` are empty on purpose.
Empty = a clearly labelled disabled button (no broken links). Fill one in and it becomes a real link.
For the resume, drop the PDF in `public/` and set `resume: '/Your-Resume.pdf'`.
`RECORDS` (hackathons, certifications, workshops, achievements) is empty until you have verified entries.

## Notes
- Portrait: your original photo (`public/media/portrait.webp`) on a depth-displaced mesh (`depth.webp`). This is a **2.5D depth estimate**, hand-built from the photo — not a true 3D scan. Swap `depth.webp` for an AI-generated depth map (e.g. Depth Anything) for sharper parallax; same dimensions, white = near.
- Background videos (`atmosphere`, `industrial`) are procedurally generated seamless loops (MP4 + WebM + poster). Replace the files with the same names to use your own footage. `scripts/make_assets.py` regenerates them.
- Reduced-motion: no smooth scroll, pins, or video; static photo.
- Touch devices: custom cursor off; tap a skill to expand it.
