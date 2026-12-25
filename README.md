# Nandini Ray — Portfolio

Next.js (App Router) + TypeScript. Animation is GSAP + ScrollTrigger only (no Framer Motion / Lenis — the design didn't need them).

```bash
npm install
npm run dev -- -p 3100     # http://localhost:3100  (use "localhost", not 127.0.0.1, in dev)
npm run build && npm start
```

## Edit your content (all in `src/data/`)

| File | What it controls |
|---|---|
| `profile.ts` | Name, email, hero text, **availability pill and roles**, LinkedIn / GitHub URLs, tech-stack marquee |
| `journey.ts` | The five timeline chapters and their photo slots |
| `projects.ts` | Every project / case study (typed — your editor will guide you). Add an object to `projects`. |
| `services.ts` | Freelance services, deliverables, process steps |

Links (LinkedIn, GitHub, company URL) are hidden until you fill them in `profile.ts`.

### Add a project
Append to `projects` in `src/data/projects.ts`. Every case-study field is optional — empty sections simply don't render. Set `status: "published"` when it's ready (drafts show a "Details coming soon" badge). Only add results you can stand behind.

### Add images
Drop optimized WebP/AVIF files in `public/images/…` and reference them:
- Portrait: `src/components/Intro.tsx` → `slot.image = { src, alt }`
- Journey photos: `image` on each step in `journey.ts`
- Project covers: `cover: { src, alt }` on the project

Until then, clearly-labelled placeholders show the exact filename to use. Nothing is faked.

### Resume
Put your file at `public/resume.pdf` — the "Download resume" button on the Hire section appears automatically.

## Contact form
The form posts to `/api/contact`, which Next.js forwards to the Express server in `backend/`. That server validates the message, saves it to MongoDB (`portfolio.messages`), emails it to you (press Reply to answer the sender) and sends the sender a thank-you.

1. `cd backend && npm install`
2. Copy `backend/.env.example` to `backend/.env` and fill in the MongoDB string, Gmail address and Gmail app password.
3. Run `npm run backend` and `npm run dev` in two terminals.

If MongoDB won't connect, add your IP under Atlas → Network Access.

Spam protection: honeypot, minimum fill time, per-IP rate limit, origin check, and limits on thank-you emails. The limits are in memory and reset when the server restarts.

**Going live:** host `backend/` as its own Node service with the same variables, set `ALLOWED_ORIGINS` to your site's address, and set `BACKEND_URL` to the backend's address when building the frontend.
Check that your host passes the visitor's IP (`x-forwarded-for`) to the backend; if it doesn't, all visitors share one limit of 5 messages per 10 minutes.

Set `NEXT_PUBLIC_SITE_URL` to your real domain for correct social-share metadata.

## Animation notes
- `MotionProvider` drives scroll reveals/parallax from `data-reveal` / `data-parallax` attributes; `Hero` and `Journey` have their own timelines.
- Only transforms/opacity (plus a clip-path on image reveals). Everything is gated behind `prefers-reduced-motion: no-preference`, and content is never hidden when motion is off.
- The custom cursor ring only appears on fine-pointer, motion-OK devices and never replaces the native cursor.
