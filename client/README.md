# PASC Client

React 19 + Vite + Tailwind CSS 4 frontend for the PASC (Parakkalmukku Arts & Cultural Club)
management platform. See the [root README](../README.md) for the full project overview.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
```

## Build & preview

```bash
npm run build     # outputs to dist/
npm run preview   # serve the production build locally
```

## Notes

- Demo data lives in `src/data/` — the app is fully interactive without a backend.
- The hero video is optional: place `sports-hero.mp4` in `public/videos/` to enable it;
  otherwise an animated SVG backdrop is rendered automatically.
- Public site routes: `/`, `/about`, `/committee`, `/events`, `/gallery`, `/contact`, `/register`
- Admin console routes: `/admin/dashboard`, `/admin/members`, `/admin/payments`,
  `/admin/events`, `/admin/minutes`, `/admin/rules`, `/admin/documents`, `/admin/reports`,
  `/admin/settings`
