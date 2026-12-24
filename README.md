# Prototype kit

![version](https://img.shields.io/badge/version-1.2.1-007aff)

**Current version:** 1.2.1 · 24 Dec 2026 · [changelog](CHANGELOG.md)

*Prototyping, but with a bit more power and manual adjustment that's intuitive.*

One shared kit for clickable app prototypes. Write the screens; the kit brings everything around them: the device frame, the controls, a page list, an inspector, and editing tools that turn your tweaks into one exact list of changes. It belongs to no app, so any prototype for any app can start from it.

## What's in it

- **Device frame:** iPhone (402 × 874) and iPad (820 × 1180), Mac optional (1440 × 900), scaled to fit. Drag any edge of the device to go from one to the next. On a phone the prototype fills the screen.
- **On a computer** (900 points and wider): a bar along the top (page name, back and forward, device, light or dark, flip, a View menu, Just the prototype, Inspect), and a list of pages on the left with search, the prototype's own states, its sliders and the parts kit's settings.
- **On a phone:** one round button that drags to either side and tucks into the edge, opening Pages, Controls and Inspect. By touch, a drag always scrolls; touch and hold moves or resizes a picked part.
- **Pages:** for prototypes of whole apps. Search by name, ID or group, step back and forward, and every change stays on the page it was made on.
- **Flip** between the last two choices of a control, and **Tune** sliders for values worth trying by eye, with Copy values and Reset.
- **Inspect** (key: I) starts off, so the prototype works normally; on, tapping picks parts. The last choice is remembered.
- **The inspector,** in three tabs:
  - **Properties:** the part's name and note; Position and size (sliders with a dot at each default, and boxes to type in); Checks (colour and contrast, text style, VoiceOver, tap area, with a count of anything wrong); Spacing; Arrange.
  - **Layers:** every part, folding, lit up on the screen when pointed at. On a computer, drag one to a new place inside its own group.
  - **Changes:** the list of changes, Copy changes, Show original and saved versions.
- **Rulers** in points outside the frame, following whatever scrolls; fixed bars keep screen numbers. Drag from a ruler to make a guide: it sticks to the content or the bar it's dropped on. Hide guides with ⌘;.
- **Moving and arranging:** drag, nudge with arrows, smart snapping, alignment to a key object, spacing, groups, locks, Option-drag copies, Shift-drag straight lines, a live distance tag, and Transform Again (⌘D).
- **Works with the Parts kit:** see below.
- **Undo and redo** for every step, **Copy changes** for a numbered list in points, **versions** saved on the device, and **onion skin** ghosts when switching between versions.
- **Notes Claude can read:** published on claude.ai with the page's store switched on, every note and change is kept on the page in the shared note format ([SHARED.md](SHARED.md)), so saying "check my notes" in a Claude chat picks them up, and they reach your phone and computer. Anywhere else they stay on the device.
- **Real app:** the Atlas's screenshot of the real screen over the prototype (with a strength) or beside it, to check the prototype against the live app.
- Copies, versions and guides are kept on the device through reloads.

**Works with the Atlas kit** (`imperialfox/atlas-kit`): the Atlas shows the real app and takes notes on it; the prototype tries a change. Both write notes in the same format. **Works with the Parts kit** (`imperialfox/parts-kit`): the parts a prototype is built from. [SHARED.md](SHARED.md) is identical in all three repos.

Try it: [Prototype kit demo](https://claude.ai/artifact/WTiCAEY7mAMmD9QgEKWtby). The demo's screen is a sample (a currency rate history page); the kit itself has no app's screens, names or colours.

## Start a new prototype

1. Copy `starter.html`, give it a new name, and change its `id` so its saved changes stay separate.
2. Put the screens inside `<div id="app">`. Keep their styles under `#app`.
3. Give each part a `data-name` in plain words ("Save button", "Total"). The inspector, Layers and Copy changes use these names.
4. Add the prototype's own states to `controls`, each with an `onChange` that redraws the screen.
5. More than one page? List them in `pages` and say which is showing with `page`.
6. If it changes a real screen, set `screen` (the Atlas's screen id) and, for the Real app overlay, copy the Atlas's screenshot into the page and set `real`.
7. Run `python tools/bundle.py my_prototype.html out.html` to make one self-contained file (needed where pages can't load other files, such as the Claude artifact viewer).
8. Run `python tools/check.py out.html shots` before sharing it, and with several pages `python tools/sheet.py out.html sheet`, then look at the pictures.
9. To keep notes where Claude can read them, publish it on claude.ai with the page's store (`db`) declared: everyone signed in who can open it reads, only you write (`rules: [{ path: '', read: 'interact', write: 'admin' }]`).

## Hooking a screen into the kit

```js
Kit.start({
  app: 'Your app',          // optional; heads the Copy changes list
  title: 'settings screen', // optional
  id: 'your-app-settings-v1',
  root: '#app',             // the default
  screen: 'settings',       // optional; the real screen this changes (its Atlas id)
  version: '3',             // optional; this prototype's own version, in notes and the header
  real: { iphone: 'real/settings-iphone.png' }, // optional; the Atlas screenshot for the Real app overlay
  store: true,              // the default; set false to keep notes on the device even on claude.ai
  controls: [
    { name: 'Signal', options: ['Online', 'Offline'], onChange: i => redraw({ offline: i === 1 }) }
  ],
  // all optional, new in 1.2
  pages: [{ name: 'Main', pages: [{ id: 'AB-001', name: 'Home', open: () => show('home') }] }],
  page: () => currentPageId,   // which page is showing; without it, the last one opened from the list
  tune: [{ name: 'Title size', var: '--title', min: 24, max: 44, value: 34, unit: 'px' }], // or onChange: v => …
  parts: true,                 // the Parts kit is in this page
  partSettings: ['tabBar'],    // which of its settings to show in the controls (all, if left out)
  mac: true,                   // offer the Mac size too
  look: 'auto',                // 'auto' follows the device; or 'light', 'dark'
  inspect: false               // leave out to remember the last choice
});
window.addEventListener('kit:change', e => {
  // e.detail: { device: 'iphone' | 'ipad' | 'mac', look: 0 | 1, motion: 0 | 1 | 2, inspect, skeleton, custom }
});
```

The screen gets Apple's base colours as variables (`--bg`, `--surface`, `--fg`, `--fg2`, `--fg3`, `--sep`, `--fill`, `--accent`), switched for Dark. `--k` is the motion speed (1 normal, 4 slow). The screen element also gets the classes `dark`, `is-iphone`, `is-ipad` or `is-mac`, and `motion-reduced`. An app with its own tokens can define them on its own root instead. `margin` (16) and `gaps` ([16]) set what parts snap to.

Other calls (all on `window.Kit`): `get`, `set(name, i)`, `select(name)`, `tap(name, add)`, `nudge(dx, dy)`, `field(key, value)`, `align(side)`, `distribute(axis)`, `group`, `ungroup`, `lock`, `note(text)`, `again`, `undo`, `redo`, `saveVersion(name)`, `view(i)`, `makeDraft`, `onion(mode, layers)`, `inspect(on)`, `deselect`, `clearGuides`, `changesText`, `original(on)`, `clear`, `state`, `notes` (the draft's notes in note format v1), `store` (where notes are kept), `real(src, mode)` (mode 0 Off, 1 Over, 2 Beside), `push` (save to the page's store now), `guides(on)`, `clean(on)` (Just the prototype), `contrast(selector)`.

## With the Parts kit

Put the Parts kit's `parts-kit.css` and `parts-kit.js` in the page, before `kit.js`, and pass `parts: true`. Then:

- its parts follow Look, Motion and Reduce transparency;
- the Corners slider snaps to the kit's own values, and a corner that isn't one is flagged;
- the inspector says which kit part you picked, and Copy changes uses the kit's names (`--r-card` rather than a bare number);
- its settings can be switched from the controls, and the ones you changed are listed in Copy changes.

## Where notes are kept

| Where the prototype is open | Notes and changes | Versions and guides |
|---|---|---|
| On claude.ai, with the page's store declared | On the page, in `notes` (one document per changed part, note format v1) and `kit/draft` (the draft itself) | On the device |
| Anywhere else | On the device | On the device |

When the page's store is on, whichever is newer wins when the prototype opens: what the device has or what the page keeps. Changes made on another device arrive while it's open, and Undo puts them back. The panel's last line says where notes are kept.

## Keys

| Key | Does |
|---|---|
| I | Inspect on or off |
| \ | Just the prototype |
| P | Show or hide the page list |
| [ · ] | Page before · page after |
| ⌘K | Find a page |
| F | Flip between the last two choices |
| N | Write a note on the picked part |
| Hold ⌥ | Show spacing |
| ⌘; | Hide or show guides |
| ⌘U | Smart snapping on or off |
| Arrows · Shift + arrows | Nudge by 1 · by 10 |
| ⌘Z · ⇧⌘Z | Undo · Redo |
| ⌘D | Repeat the last move or copy |
| ⌘G · ⇧⌘G | Group · Ungroup |
| ⇧⌘L | Lock or unlock |
| Esc · ⇧⌘A | Deselect |
| Delete | Remove a copy |
| Shift-drag · Option-drag · ⌘-drag | Straight line · Copy · No snapping |
| Double-click | Unlock |

## Tools

- `tools/bundle.py` puts the page's own stylesheets and scripts inside it, so it is one file.
- `tools/check.py` opens any prototype headless on a computer, an iPad and a phone, goes through every control, and tries the editing tools, the page's store (with a stand-in) and the Real app overlay. It reports errors, sideways scroll, and "NaN", "undefined" or "null" on screen.
- `tools/sheet.py` makes one picture of every page, and a list of anything that looks wrong: errors, words cut off, pictures that didn't load, buttons under 44 points.
- `tools/check_kit.py` checks the kit itself, on the pages in `tools/`. For changing the kit, not for making a prototype.

They need Python and Playwright (`pip install playwright`, then `playwright install chromium`).

## Files

- `kit.css`, `kit.js`: the kit.
- `starter.html`: a blank prototype to copy.
- `demo.html`: the kit with a sample screen; `assets/demo-real-iphone.png` is its sample "real app" picture.
- `CLAUDE.md`: a short guide for Claude when it makes or changes a prototype.
- `SHARED.md`: devices, looks, text styles and note format v1, identical in the Atlas kit and the Parts kit.
- `tools/plain.html`, `tools/pages.html`, `tools/parts.html`: plain pages with no app name, for checking the kit stays universal.
- `tools/vendor/parts-kit/`: an unchanged copy of the Parts kit, only for the checks.
- `HANDOFF.md`: what was approved and built. `BUILD_RECEIPTS.md`: what each build cost.
- `docs/blueprint.md`: the full plan and the decisions behind it.

## Licence

MIT. See [LICENSE.txt](LICENSE.txt).
