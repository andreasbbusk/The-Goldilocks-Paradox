# Goldilocks Paradox

Single-page WebGL scrollytelling experience focused on the three Goldilocks narrative planets:

- Earth (The Oasis)
- Venus (The Warning)
- Mars (The Frontier)

## SPA Structure

- `src/scrollytelling/chapters.ts`: chapter content and ids (single source of truth)
- `src/scrollytelling/chapter-state.ts`: active chapter state + change events
- `src/scrollytelling/scene-renderer.ts`: WebGL scene creation and chapter render configs
- `src/scrollytelling/bootstrap.ts`: SPA startup and section observer orchestration

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
