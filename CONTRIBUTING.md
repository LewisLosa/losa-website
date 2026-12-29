# Contributing

Fixes are welcome. Please open an issue before making a bigger change.

- Keep pages readable without JavaScript. Check UI changes in Chrome, Firefox, and Safari.
- Shared colors are in `src/styles/global.css`. Set both light and dark values; use `rgb()` for translucent colors because Dark Reader misreads minified `oklch()` with alpha.
- Update both languages when changing UI copy. Update `src/data/privacy.ts` if the site collects something new.

## Before you commit

```sh
bun run format
bun run check
bun run build
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org): one short line, no body.

```
fix(menu): stop the strip jumping after a tap
```
