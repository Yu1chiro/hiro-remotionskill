---
name: remotion-official-zip-builder
description: Generates a complete, ready-to-render Remotion TypeScript project (.zip) for ANY video content type (edukasi, bisnis, teknologi, travel, kuliner, olahraga, storytelling, promosi) from Durasi, FPS, Format, and Timestamped Transcript, using only official packages from github.com/remotion-dev/remotion plus a bundled procedural Prop Library (buildings, vehicles, nature, objects) built from those packages.
---

# Remotion Official Motion ZIP Builder v2 (Universal + Token-Optimized)

When the user provides video specifications (`Durasi`, `FPS`, `Format`, `Transcript`, optional `Tema`), immediately generate a complete, error-free Remotion project and package it into a downloadable `.zip` in **a single turn**.

## 1. Strict Token-Saving Execution Protocol (CRITICAL)
1. **NEVER print source code in the chat.**
2. **Never rewrite the Prop Library.** It is bundled at `assets/Props.tsx` next to this SKILL.md. Locate it with `find / -name Props.tsx -path "*remotion-official-zip-builder*" 2>/dev/null | head -1` and `shutil.copy` it to `src/components/Props.tsx`. Only if it truly cannot be found, write a minimal fallback `Props.tsx` exporting `PP`, `PropName`, `PropByName`, `Travel`, `Skyline`, `pickProps` with just `building`, `car`, `tree`, `sun`, `cloud`, `plane` built from `@remotion/shapes`.
3. Write ONE compact Python script (`/tmp/build_remotion.py`) that writes the remaining files into `/tmp/remotion-project/` and zips to `/mnt/user-data/outputs/remotion-project.zip` (fallback `./remotion-project.zip`).
4. Run it, verify the zip exists and is non-empty.
5. **Chat output max 5 lines:** resolution/FPS/frames, detected content theme, scenes + props used, `npm install && npm run render`, zip link.

---

## 2. Input Parsing Rules
- **Durasi:** decimal comma to dot (`95,480 detik` -> `95.48`). **FPS:** integer. **Total Frames:** `Math.ceil(durationSeconds * fps)`.
- **Format:** `Potrait/Portrait 9:16` -> 1080x1920, `Landscape 16:9` -> 1920x1080, `Square 1:1` -> 1080x1080.
- **Transcript `[HH:MM:SS.mmm --> HH:MM:SS.mmm] text`:** convert to seconds, then `startFrame = Math.round(startSec * fps)`, `endFrame = Math.round(endSec * fps)`. First `startFrame = 0`, last `endFrame = durationInFrames`, snap adjacent boundaries (zero blank frames).
- Group lines into **6–12 visual scenes** (each >= 60 frames).
- **Tema (auto-detect if absent):** read the transcript and choose ONE `theme` from the table in section 6. Do not ask the user.

---

## 3. Exclusive `github.com/remotion-dev/remotion` Dependency Rule
All animation, transitions, shapes, paths, and procedural motion come **only** from official packages in `https://github.com/remotion-dev/remotion`.
- **FORBIDDEN:** `framer-motion`, `gsap`, `lottie`, `lucide-react`, `tailwindcss`, CSS `@keyframes`/`transition`, `Math.random()`, emojis, external images/SVG/icon packs, downloaded assets.
- **ALLOWED:** plain JSX `<svg>`, `<g>`, `<path>`, `<div>` for composition (they are just containers for official primitives).
- **EXACT VERSION PINNING** (no `^`/`~`), all identical, e.g. `"4.0.547"`: `remotion`, `@remotion/cli`, `@remotion/transitions`, `@remotion/shapes`, `@remotion/paths`, `@remotion/noise`.
  - `remotion`: `AbsoluteFill`, `Sequence`, `useCurrentFrame`, `useVideoConfig`, `interpolate`, `spring`, `Easing`, `interpolateColors`, `staticFile`, `Audio`
  - `@remotion/transitions`: `TransitionSeries`, `linearTiming`, `springTiming`, presentations from `/slide`, `/wipe`, `/fade`, `/flip`, `/clock-wipe`, `/iris`
  - `@remotion/shapes`: `make*` helpers and components (`Rect`, `Circle`, `Triangle`, `Star`, `Polygon`, `Pie`, `Ellipse`, `Heart`, ...). Prefer `make*` + `<path d>` for multi-shape composition.
  - `@remotion/paths`: `evolvePath`, `interpolatePath`, `getPointAtLength`, `getLength`
  - `@remotion/noise`: `noise2D(seedString, x, y)`
- Peer deps in `package.json`: `react` `18.3.1`, `react-dom` `18.3.1`; dev: `typescript` `5.6.3`, `@types/react` `18.3.12`.
- **Honest scope:** the official repo ships primitives, not ready-made illustration packs. All "assets" (gedung, kendaraan, alam, benda) are therefore procedural props composed from shapes/paths/noise, bundled in `assets/Props.tsx`.

---

## 4. Project Architecture (9 files + public/.gitkeep)
1. `package.json` — scripts `"dev": "remotion studio"`, `"render": "remotion render MainVideo out/video.mp4"`.
2. `tsconfig.json` — `"jsx": "react-jsx"`, `"strict": true`, `"moduleResolution": "bundler"`, `"target": "ES2022"`.
3. `remotion.config.ts` — `Config.setVideoImageFormat("jpeg"); Config.setOverwriteOutput(true);`
4. `src/index.ts` — `registerRoot(RemotionRoot)`.
5. `src/Root.tsx` — `<Composition id="MainVideo" component={MainVideo} durationInFrames fps width height />`.
6. `src/data/timeline.ts` — exports `VIDEO_CONFIG`, `THEME` (palette from section 6), `SEGMENTS` (`id,startFrame,endFrame,text,keywords`), `SCENES` (`id,title,badge,startFrame,durationInFrames,accentColor,bgColor,layoutType,props`).
   - `props: {name: PropName; x: number; y: number; size: number; delay: number; travel?: {from: number; to: number; dur: number}}[]` (1–3 per scene).
   - Choose props with `pickProps(sceneText)` from `Props.tsx`; if empty, use `THEME.defaultProps`. Do not repeat the same prop in adjacent scenes.
7. `src/components/Props.tsx` — **copied** from `assets/Props.tsx` (never retyped).
8. `src/components/MotionPrimitives.tsx` — built only with `@remotion/shapes`, `@remotion/paths`, `@remotion/noise`, `remotion`:
   - `AmbientGridBackground` (grid + floating shapes via `noise2D`), `KineticCalloutCard` (spring Rect/Callout), `AnimatedUnderline` (`evolvePath`), `ProgressRing` (`Pie`/`Circle`), `SafeZoneSubtitle` (word-by-word highlight; `bottom: 220` for 9:16, `bottom: 90` for 16:9; horizontal padding 96).
   - `PropStage`: renders a scene's `props` with `PropByName`; wraps entries having `travel` in `<Travel>`; optional `<Skyline>` behind `city-skyline` / `travel-scene` layouts.
9. `src/Composition.tsx` — `<TransitionSeries>` over `SCENES` with varied official transitions (`slide`, `wipe`, `fade`, `flip`, `clockWipe`, `iris`) and `springTiming({ config: { damping: 200 }, durationInFrames: 15 })`.
   - N-1 transitions of `T` frames: add `T` to each outgoing scene's `Sequence` duration (except the last) so total length equals `VIDEO_CONFIG.durationInFrames` exactly.
   - `<SafeZoneSubtitle />` as persistent top `<AbsoluteFill>` above `<TransitionSeries>`.
   - Commented-out `<Audio src={staticFile("voiceover.mp3")} />` + empty `public/.gitkeep`.

---

## 5. Prop Library API (assets/Props.tsx)
- Props (viewBox 200x200, all accept `size,color,accent,bg,delay`): `building, skyscraper, house, mountain, car, bus, train, plane, ship, rocket, bicycle, tree, sun, cloud, wave, gear, coin, barchart, phone, laptop, bulb, trophy, book, clock, pin, heart, coffee, ball`.
- Helpers: `PropByName`, `PROP_NAMES`, `pickProps(text,max)`, `KEYWORD_PROPS`, `Travel` (slide a vehicle across the scene), `Skyline` (procedural city backdrop).
- Place props with absolutely positioned wrappers inside the scene (`position: "absolute", left: x, top: y`). Vehicles (`car, bus, train, plane, ship, bicycle, rocket`) should use `travel` so they cross the screen; static objects use spring pop + noise float built in.

---

## 6. Content Themes (auto-detected; palette + default props)
| theme | trigger words | canvas | accents | defaultProps |
|---|---|---|---|---|
| edukasi | belajar, materi, rumus, tips, jelas | `#F8FAFC` | `#2563EB #E11D48` | book, bulb, clock |
| bisnis | usaha, uang, omzet, strategi, kerja | `#F1F5F9` | `#059669 #2563EB` | barchart, coin, skyscraper |
| teknologi | aplikasi, AI, sistem, coding, data | `#F8FAFC` | `#2563EB #7C3AED` | laptop, phone, gear |
| travel | liburan, wisata, kota, pantai, jalan | `#FFFDF9` | `#0EA5E9 #D97706` | plane, pin, mountain |
| kuliner | makan, resep, kopi, rasa, masak | `#FFFDF9` | `#D97706 #E11D48` | coffee, heart, sun |
| olahraga | latihan, sehat, tanding, juara | `#F1F5F9` | `#E11D48 #059669` | ball, trophy, bicycle |
| storytelling | dulu, kisah, ketika, akhirnya, cerita | `#FFFDF9` | `#7C3AED #D97706` | house, tree, cloud |
| promosi | diskon, promo, produk, beli, gratis | `#F8FAFC` | `#E11D48 #D97706` | coin, heart, trophy |
Text color always deep slate `#0F172A`. Hero titles 72–96px, subtitles 38–46px.

---

## 7. Quality Guardrails
- **Layout variety:** rotate `hero-statement`, `split-comparison`, `numbered-pillars`, `spotlight-callout`, `checklist-steps`, `prop-showcase` (one big prop + title), `travel-scene` (vehicle crossing over `Skyline`/`wave`), `city-skyline`, `closing-cta`. No two adjacent scenes identical.
- Keep every prop inside the safe zone (not under subtitles: avoid the bottom 420px in 9:16).
- Every animated value must be driven by `useCurrentFrame()` (deterministic). Run `npx tsc --noEmit` mentally: no unused locals, no implicit any.
