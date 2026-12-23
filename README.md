# Coffee Coders · Static Pages

One Next.js (App Router) project that hosts many **tiny, independent websites**.

> **The rule:** every first-level route (like `/devquotes`) is its own website
> with its own theme, fonts, colors and UI. Anything nested deeper is a sub-page of that site
> and inherits its look automatically.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also type-checks)
npm run lint
```

## Sites

| Route        | Vibe                                                         | Edit content in                          |
| ------------ | ------------------------------------------------------------ | ---------------------------------------- |
| `/`          | No landing page: shows a "wrong URL" 404 screen              | `app/not-found.tsx`                      |
| `/devquotes` | Dark terminal / coder theme. Filterable, copyable quotes     | `app/devquotes/_content/quotes.ts`       |
| `/posterstudio` | Gallery-wall editor for generative animal posters, PNG export | `app/posterstudio/_content/` (animals, palettes, examples) |
| `/dailyspin` | Dark listening room: one release a day (random year), opens a YouTube search. Fetches live from ListenBrainz + MusicBrainz in the browser | `app/dailyspin/_lib/api.ts` (ranking, song choice). Test with `?date=MM-DD` (random year) or `?date=YYYY-MM-DD` |

## How the structure works

```
app/
├── layout.tsx            # BARE root layout: <html><body> only. No theme.
├── globals.css           # Reset only (box-sizing, margin 0). No colors/fonts.
├── not-found.tsx         # 404 screen (also what "/" shows: no landing page)
│
└── devquotes/            # ← A site. Folder name = URL.
    ├── layout.tsx        #   Loads this site's fonts, applies this site's theme class
    ├── page.tsx          #   /devquotes
    ├── devquotes.module.css  # ALL styling + color palette for this site
    ├── _components/      #   Private (not routable) components for this site
    └── _content/         #   Editable text/data
```

Why this keeps sites isolated:

- **Root layout has no design.** It only provides `<html>`/`<body>`, so nothing leaks into children.
- **Each site's `layout.tsx` is its theme boundary.** It loads its own fonts via `next/font` and wraps
  children in a theme class from its own CSS module. Colors live as CSS variables on that class
  (e.g. `--rose`, `--green`), so the palette is defined in exactly one place per site.
- **CSS Modules** scope class names to the file, so `.title` in one site can never collide with `.title` in another.
- **`_underscore` folders** are private: Next.js never turns them into routes. Put components and data there.

## Adding a sub-route to a site

Subroutes live **inside** the site folder and automatically inherit its layout, fonts and theme:

```
app/devquotes/about/page.tsx      →  /devquotes/about   (same dark theme)
```

Import the parent's CSS module with a relative path (`import styles from "../devquotes.module.css"`).

## Adding a brand-new site

1. Create `app/<name>/` (lowercase; the folder name is the URL).
2. Add `layout.tsx`: pick fonts with `next/font/google`, wrap `children` in your theme class.
   Copy `app/devquotes/layout.tsx` as a starting point and set the `LayoutProps<"/<name>">` type.
3. Add `page.tsx` and `<name>.module.css`. Define your palette as CSS variables on the theme class.
4. Put private components in `_components/` and editable content in `_content/`.

Never put site-specific colors or fonts in `app/globals.css` or the root layout; that would affect every site.

## Customizing the starter site

- **Quotes:** add objects to `app/devquotes/_content/quotes.ts`. Each has `text`, `author`, and a `tag`
  (`craft | focus | simplicity | growth`; add new tags to the `Tag` type and `tags` array).

## Notes

- Built on Next.js 16 with `cacheComponents` enabled (see `next.config.ts`). Avoid `Math.random()` /
  `Date.now()` during render in components; use fixed values or compute in event handlers/effects.
- Interactive pieces are client components (`"use client"`): the quote filter/copy board.
- The site respects `prefers-reduced-motion`.
- Fonts come from Google Fonts at build time, so the first build needs internet access.

## Daily Spin notes

- **No API keys.** Releases and ranks come from ListenBrainz; the song title comes from MusicBrainz + ListenBrainz.
- The play button opens a YouTube search for "song artist" (`youtubeUrl` in `_lib/api.ts`). Nothing is checked
  against a streaming service, so there's no waiting on that.
- Date: `?date=MM-DD` (random year) or `?date=YYYY-MM-DD`. The random year is seeded by your local date.

## Poster Studio notes

- **Geometry** lives in `app/posterstudio/_lib/geometry/` and runs in a web worker; it knows nothing about the UI.
  `sites.ts` lays out seeded stone centres, `exclusion.ts` carves the grown animal silhouettes, `mosaic.ts` turns
  what is left into rounded stones.
- **Built-in animals** are generated by `_scripts/generate-animals.mjs`. Edit that script rather than their files,
  then run `node app/posterstudio/_scripts/generate-animals.mjs`.
- **New animal or pose:** add a file in `_content/animals/` (SVG path strings, see `types.ts`), list it in
  `animals/index.ts` (every animal starts with the same uncoloured `startingFinish`). `bounds` must tightly enclose the silhouette.
- The current poster is saved in `localStorage` under `posterstudio:v1`.
