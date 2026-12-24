# Changelog

## 1.2.1 · 24 Dec 2026

*The kit's own interface in neutral grey*

- The bar, page list, inspector, menus and phone sheets are always grey, whatever the device is set to. Blue still marks what's picked.
- Colours only: the layout, controls and keys are the same, and nothing inside a prototype changes. Its own light and dark still follow the device.

## 1.2.0 · 23 Dec 2026

*Made for whole apps: pages, a new Mac and iPhone interface, rulers that follow scrolling, and the parts kit link*

**A new interface**
- On a computer (900 points and wider): a bar along the top with the page's name, back and forward, device, light or dark, flip, a View menu, Just the prototype and Inspect. A page list on the left with search, and under it the prototype's own states, its sliders and the parts kit link.
- On a phone, and anything narrower: one round button that drags to either side and tucks into the edge. Controls open in a sheet from the bottom. Inspect is a small card that pulls up; the page slides so the picked part isn't covered, and the note box moves to the top while you type.
- By touch, a drag always scrolls; touch and hold moves or resizes the picked part.
- Drag any edge of the device to go from iPhone to iPad to Mac and back. The device no longer jumps when Inspect opens, unless it needs the room.
- Just the prototype (`\`) hides everything else. On a phone, a two-finger tap brings it back.
- Quiet start: Inspect starts off and the last choice is remembered. Look follows the device.

**Pages**
- New start options `pages` and `page`: a list you can search by name, ID or group, with back, forward and the keys `[` and `]`.
- A change stays on the page it was made on. Before, one made on an unnamed part could show up on another page. Changes saved by 1.1 go to the first page that has the part. Notes and Copy changes name the page.
- Flip (F) goes back and forth between the last two choices of a control.
- New start option `tune`: a prototype's own sliders, each with a dot at its default, Copy values and Reset.

**The inspector**
- Three tabs: Properties, Layers and Changes. Every control from 1.1 is still there.
- Properties: the part's name and note, then Position and size as sliders with a box to type in and a dot at each default, then Checks with a count, Spacing and Arrange. The spacing tint shows only while ⌥ is held or Spacing is pointed at.
- Layers fold, light up on the screen when pointed at, and drag to a new place inside their own group. They never merge.
- Changes is a list; clicking one goes to it.
- Contrast is read from gradients and from every piece of text in the part, and the check says so when it can't tell.
- A note is kept however its box is left.

**Rulers and guides**
- The left and top rulers follow scrolling and show the place on the page. Fixed bars keep screen numbers, with their stretch shaded. Ruler: Auto, Screen or Page. Top shows both numbers.
- Guides stick to what they're dropped on: scrolling content or a fixed bar. Hide them with the Guides button or ⌘;. Hidden guides are kept, and nothing snaps to them.
- Fast: the scale is drawn once, not on every move of the pointer.

**The parts kit link**
- New start option `parts`: with the Parts kit in the page, its parts follow Look, Motion and Reduce transparency, corners snap to its values, and Copy changes uses its names. Its settings can be switched from the controls, with `partSettings` to choose which.

**Tools**
- `tools/sheet.py` (new): every page in one picture, with a list of anything that looks wrong.
- `tools/check.py` checks any prototype on a computer, an iPad and a phone, side by side in about 20 seconds. `tools/check_kit.py` (new) checks the kit itself.
- `tools/bundle.py` puts every local stylesheet and script in the one file, not only the kit's.
- `CLAUDE.md` (new): a short guide for Claude when it makes a prototype.
- `SHARED.md` now covers the Parts kit too, and note format v1 gains `order` and `moved`.
- `Kit.setLauncher()` does nothing now that there is one kind of button; it is kept so older prototypes still open.

## 1.1.0 · 2 Nov 2026

*Works with the Atlas kit: notes Claude can read, the real app beside the prototype, one shared format*

**Notes Claude can read**
- On claude.ai, with the page's store declared, every note and change is saved on the page in note format v1 (one document per changed part in `notes`, the draft in `kit/draft`), so "check my notes" in a Claude chat finds them, and they reach every device.
- Statuses set by Claude or Ivan (Open, Looking into it, Fixed, Dismissed) are kept; a fixed or dismissed note reopens when it's edited.
- Changes made on another device arrive while the prototype is open; Undo puts them back. When it opens, the newer of the device's copy and the page's copy wins.
- Nothing typed into a field is stored. Elsewhere, notes stay on the device, as in 1.0. The panel says where they're kept.

**Real app**
- New "Real app" control: Off, Over (with Strength 30, 50 or 80%) or Beside, showing the Atlas's screenshot of the real screen. On a phone: Off or Over.

**Handing back**
- Copy changes starts with the shared header: source, app, screen, prototype, version and kit version.

**Shared basics**
- `SHARED.md`: devices, looks, text styles and note format v1, kept identical in the Atlas kit.

**Tools**
- New start options `screen`, `version`, `real` and `store`; new calls `notes`, `store`, `real` and `push`.
- `tools/check.py` also checks the page's store (with a stand-in), note format v1, kept statuses, another device's changes, a fresh device, the header, and the Real app overlay lining up at iPhone size. `tools/plain.html` is the plain page it uses to prove the kit stays universal.

## 1.0.0 · 2 Nov 2026

*First release of the prototype kit: one shared kit for any app's prototypes*

**Frame and controls**
- iPhone and iPad frames (Mac optional), scaled to fit; full screen on a phone.
- Controls panel with Device, Look, Motion and View, plus each prototype's own states; folds into a small launcher (circle on a computer, edge tab on a phone).
- Inspect switch beside the launcher, on by default and remembered on the device.

**Inspecting**
- Safari-inspired inspector: path, Left, Top, Width, Height and Corners boxes, box diagram, text style, colour and contrast, VoiceOver, tap area, Outline.
- Hover tips after a short pause. Skeleton view.

**Editing**
- Drag, nudge, smart snapping, rulers in points, guides pulled from the rulers, live distance while dragging.
- Align and space out, lined up with the key object (the first part picked), the selection, the parent or the screen. Group, lock (double-click to unlock).
- Option-drag copies, Shift-drag straight lines, ⌘-drag without snapping, Transform Again (⌘D).
- Notes on any part, with a bubble that stays visible. Undo and redo for every step.

**Handing back**
- Copy changes: one numbered list in points, measured on the device shown.
- Versions kept on the device, read-only when viewed, with onion skin (up to two layers each side) and a glide between them.

**Tools**
- `starter.html` for new prototypes, `tools/bundle.py` for one-file pages, `tools/check.py` for the self-check.
