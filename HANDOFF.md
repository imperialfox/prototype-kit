# Prototype kit · Handoff

One shared kit for every clickable prototype of Ivan's apps: device frame, controls panel and launcher, Inspect switch and inspector, rulers and guides, smart snapping, alignment, lock, copies, Transform Again, undo, notes, Copy changes, versions and onion skin. Universal: it belongs to no app, so it has no Q number and isn't in any app's queue.

Plan: [`docs/blueprint.md`](docs/blueprint.md) (first planned in the Suki project as `claude/prototype_kit_blueprint.md`; this repo is its home now). Approved prototype: [Prototype kit demo](https://claude.ai/artifact/WTiCAEY7mAMmD9QgEKWtby), version 1793641901-293e; built as 1793642735-726e.

## Kit 1.0

**Render:** 2 Nov 2026, 17:49. Ivan: "im happy with this now, render!"
Scope, as in the blueprint's "What the build touches", with the four defaults taken:
1. New public repo `imperialfox/prototype-kit` holding `kit.css`, `kit.js`, `demo.html`, `starter.html`, `tools/bundle.py`, `tools/check.py`, `README.md`, `CHANGELOG.md` (starting at 1.0), `LICENSE.txt` (MIT) and this `HANDOFF.md`.
2. The rate history prototype rebuilt on the kit as the proof, published as a new version of the same artifact.
3. A skill card for `ivan-app-look` section 2 ("Start from the prototype kit"; "change prototypes by editing, not redrawing"), saved only if Ivan saves it.

Universal (17:50, Ivan: "this prototype kit should be universal and not limited to just this app."): no app's name, colours or screens in `kit.css`, `kit.js` or the tools; each prototype brings its own; README and `starter.html` written for any app; the Suki rate history screen is only the demo and the proof. Checked on a plain Notes page with no app name.
Settled with the defaults: kit lives in its own public repo; launcher is a circle on a computer and an edge tab on a phone; kit starts at 1.0 with its own changelog and this handoff; proof prototype is rate history.
Not in scope: the four Illustrator ideas still offered, and everything under the blueprint's "Still out".

**Build:** 2 Nov 2026, 17:53 (Ivan: "build"). Kit 1.0.0.

## Debrief (2 Nov 2026)

**How it was built**
- The approved prototype's `kit.css` and `kit.js` became the kit as they were, plus three fixes found while building:
  - the kit's button reset beat app styles (the rate history Refresh button lost its blue); it now has the lowest priority, so any app's own rule wins;
  - with no app name the kit said "App"; it now says "the prototype" and "not part of the app";
  - Copy changes always said "iPhone points"; it now names the device shown.
- `Kit.version` is `'1.0.0'`; `kit.js` starts with the version, licence and repo link.
- `starter.html` is a blank prototype naming no app, with comments for each step. The README explains starting a prototype, hooking a screen in, the keys and the tools.
- `tools/check.py` now waits for the prototype's own motion to finish before measuring, picks two small on-screen parts for the key object test, picks the locked part directly, and skips the editing tests on a page with fewer than five named parts (the starter).
- **Rate history rebuilt on the kit** ([Suki rate history prototype](https://claude.ai/artifact/PMTmqDCE7i2cXavLkqYekA), version 1793642745-fdc9). Its own frame, controls panel and skeleton inspector were removed; the kit runs Device, Look, Motion and View, and its own states (Signal, When, Saved rate from, Trip, News) are kit controls. Its old list of part names now names the parts for the kit's inspector. Screens, data and wording are unchanged.
- The four defaults were used: own public repo, circle and edge tab launcher, version 1.0 with this handoff, rate history as the proof.

**Tests** (`tools/check.py`, computer 1280 × 900 and phone 402 × 874, all passing)
- Demo: 15 control states and every editing tool.
- Rebuilt rate history: 20 control states and every editing tool.
- A plain Notes page with no app name: 9 control states and every editing tool.
- Starter: 9 control states; frame, panel and empty screen open with no errors.
- Looked at side by side with the old rate history: Convert and Rate history on a phone and a computer, iPad in dark, and Skeleton. Same look; on a phone it now fills the screen.

**For your iPhone**
- The rebuilt rate history: swipe back from Rate history to Convert, and open a news row's sheet.
- Inspect on the phone: the edge tabs, picking a part with a finger, and the inspector sheet.
- Pulling a guide from the thin ruler strip with a finger.
- Copy changes in the Claude app: copies, or shows the select-all box.

**Left for later**
- The four Illustrator ideas still offered (Option + arrows, Shift/Option resize, Option-hover measuring, hide and lock from the Outline).
- Everything under "Still out" in the blueprint.
- With the history page open, Skeleton outlines the page underneath too, because both pages are on screen. Harmless; could hide covered pages later.

## Kit 1.1

**Render:** 2 Nov 2026, 19:50. Ivan: "Render. This is how I want things to be. Building system in place to be more optimal."
**Build:** 2 Nov 2026, 19:59 (Ivan: "build for Prototype kit 1.1"). Kit 1.1.0.

Makes the Prototype kit work in tandem with the Atlas kit (`imperialfox/atlas-kit`, its own repo, no Q number), so notes from a prototype and notes from a real app's Atlas come back together when Ivan says "check my notes". Plan: Ivan's project notes, `claude/atlas_kit_prototype_kit_tandem_blueprint.md` (ask him to attach it).

**Build order:** this first, then Atlas kit 1.0 (its own repo and handoff), then Vocal Sessions Q31 (moves its Atlas onto the Atlas kit).

Scope:
1. **`SHARED.md`** (new): the basics kept identical in both kits, so changing it means changing both in the same sitting.
   - Devices: iPhone 402 × 874, iPad 820 × 1180, Mac 1440 × 900.
   - Looks: Light and Dark; Reduce Motion.
   - Text styles by size: 34 Large title, 28 Title 1, 22 Title 2, 20 Title 3, 17 Body, 16 Callout, 15 Subhead, 13 Footnote, 12 Caption 1, 11 Caption 2.
   - **Note format v1:** number, source (`atlas` or `prototype`), app, screen, part name (`data-name` when there is one), marked area (as fractions and in points), element details (tag, classes, text, path, key styles), the note, kind, status (Open · Looking into it · Fixed · Dismissed), where it came from (scan id and app version, or prototype id and version), edits (prototype only: moves, sizes, corners), created and updated.
   - Never stored: anything typed in a field, real user data.
2. **Notes and edits in note format v1,** saved to the page's own store when the prototype is published on claude.ai, so Claude can read them and they reach Ivan's phone and Mac. Elsewhere they stay on the device, as in 1.0.
3. **"Real app" overlay:** show the Atlas's screenshot of the real screen over or beside the prototype, using the existing onion-skin controls, to check the prototype against the live app.
4. **Copy changes** gains a short header in the shared format (app, screen, prototype version), so pasted changes and stored notes read the same.
5. `CHANGELOG.md` 1.1, README updated, `Kit.version` `'1.1.0'`, `tools/check.py` covering the above.

Agreed (defaults taken at Render): prototype notes on a page not published on claude.ai stay on that device; "check my notes" covers both kits; each kit version gets its own Render and Build in its own `HANDOFF.md`, with no Q number.
Still universal: no app's name, colours or screens in the kit.
Not in scope: the four Illustrator ideas still offered; everything under the blueprint's "Still out"; the Atlas kit itself.

Done when:
- A note made in a published prototype is stored in note format v1 and Claude can list it from a chat.
- The "Real app" overlay lines up with an Atlas screenshot at iPhone size.
- Copy changes starts with the shared header.
- `tools/check.py` passes on the demo, the starter, the rebuilt rate history and a plain page with no app name.

## Debrief · kit 1.1 (2 Nov 2026)

**How it was built**
- **`SHARED.md`** written as approved, plus a field table for note format v1 that follows the Atlas prototype's notes (`box` as fractions, `px` in points, `element` with `tag`, `cls`, `text`, `path`, `style`), so the Atlas kit can adopt it without renaming. Readers ignore fields they don't know.
- **The page's store:** when `claude.use('db')` answers, the kit keeps the draft in `kit/draft` and one note per changed part in `notes` (ids start `p-`, so they never clash with Atlas notes). It writes half a second after a change, and only what changed. Whichever is newer when the page opens wins (the device's copy or the page's); another device's changes arrive while it's open and go on the undo list as "Changes from another device". Versions and guides stay on the device (not in scope).
- **Statuses:** kept when the kit rewrites a note; a Fixed or Dismissed note reopens if its note or change is edited.
- **Nothing typed is stored:** element text is left empty for text boxes and editable areas (checked by typing into the plain page's search box).
- **Real app:** `real` start option (a file per device, or one string for iPhone) and a "Real app" control: Off, Over with Strength 30/50/80%, Beside (Off and Over on a phone). Show original hides it. The side frame uses padding rather than a border, because browsers round borders to whole device pixels and it sat 1 point off.
- **Copy changes** now starts with the shared header (source, app, screen, prototype, version, kit). The inspector's hint and the panel's last line say where notes are kept.
- **New:** start options `screen`, `version`, `real`, `store`; calls `Kit.notes()`, `Kit.store()`, `Kit.real(src, mode)`, `Kit.push()`. `tools/plain.html` (a plain Notes page with no app name) is now in the repo; `tools/check.py` serves the repo folder for pages inside it.
- **Demo republished** ([Prototype kit demo](https://claude.ai/artifact/WTiCAEY7mAMmD9QgEKWtby), version 1793650230-3126) with the page's store declared (everyone with access reads, only Ivan writes) and a sample "real app" picture (its own starting screen, `assets/demo-real-iphone.png`). Its store is empty and Claude can list it. The rebuilt Suki rate history page was checked on 1.1 but not republished (it isn't part of this kit's scope).

**Tests** (`tools/check.py`, computer 1280 × 900 and phone 402 × 874, all passing)
- Demo: 18 control states (17 on a phone), every editing tool, store and real app.
- Rate history on 1.1: 20 control states, every editing tool, store and real app.
- Plain page: 9 control states, every editing tool, store and real app.
- Starter: 9 control states, store and real app.
- New checks: a note record has every v1 field with the right move, box fractions and kit version; the draft is on the page; typed text is never stored; a status set by Claude is kept and a changed note reopens; the header; another device's change arrives and Undo lists it; a fresh device opens with the page's changes; clearing removes the notes; without the store the panel says "kept on this device"; Over lines up with a test picture at iPhone size (a red line at x 100 lands within a pixel of 100 points); Show original hides it; Beside sits next to the phone at the same size with no sideways scroll; a phone offers Off and Over only.

**For your iPhone**
- Open the demo in the Claude app, tap a part, write a note, then ask in any chat "check my notes on the Prototype kit demo".
- Open the same demo on your Mac: the note and any moves should already be there.
- Real app → Over: drag Strength and check the picture sits exactly on the screen.
- On the Mac, Real app → Beside: the picture should be the same size, next to the phone.

**Left for later**
- Versions and guides on the page's store (only notes and the draft go there now).
- The Atlas reading a prototype's notes: that's Atlas kit 1.0, next.

## Kit 1.2

**Render:** 2 Nov 2026, 20:25. Ivan: "I'm ready to fast track it 1.2, render" (straight from the plan, no preview).
**Render (widened):** 4 Nov 2026, 16:35. Ivan: "fold this the kit 1.2 add to the inspector menu a way to hide guides, also arrange the menu just how adobo illustrator would have it. use tabs if necessary to reduce clutter. render". Adds items 8 to 12 below. The layout details in them are Claude's defaults, set at this Render; Ivan can change any of them before Build.
**Render (new scope):** 21 Dec 2026, 22:01. Ivan: "okay add all to that render 1-6", after seeing the proposal of 21 Dec (parts N1 to N8 below) and the list of what November's 1.2 held (parts 1 to 6 of that list). Replaces the scope of the two stamps above with **"Kit 1.2: the approved scope (21 Dec 2026)"**, below. The older scope text after it stays as the detail for the rulers, guides and tabs.
**Render (widened):** 23 Dec 2026, 00:31. Ivan: "looks good, lets render that", after trying the new interface preview (Mac, then iPhone), then "fold it in as one". Adds N9 to N12 below: the draggable frame and the kit's new interface. All of 1.2 is one version and one Build.
**Build:** 23 Dec 2026, 00:32 (Ivan: "build the kit"). Kit 1.2.0.

### Kit 1.2: the approved scope (21 Dec 2026)

One version, in a fresh chat. Prototypes are now whole apps with dozens of pages, and the kit was made for one screen at a time.

**From the 21 December proposal.** N1 to N6 work in the [preview](https://claude.ai/artifact/XEbzohP56TdeNz6deZVKmg); its patch, tools and test notes are in Ivan's project files, `prototypes/kit-1-2-preview/` (a starting point, not finished code).

- **N1 · Fast rulers.** 1.1.0 rebuilds both rulers on every pointer move and scroll, even with Inspect off. The scale is drawn once per size; only the markers change, and with Inspect off nothing follows the pointer.
- **N2 · Changes stay on their page.** In 1.1.0 an unnamed part is remembered by its position alone, so a change made on one page can land on another. Every change carries its page's ID; notes and Copy changes name the page. Must also hold for copies (Option-drag), versions, onion skin, groups and changes saved by 1.1.
- **N3 · Pages.** Start options `pages` and `page`: a searchable list by name, ID or group, back and forward, keys [ and ].
- **N4 · Flip** between the last two choices of a control: a button in the panel, F on a computer, a third button on a phone.
- **N5 · Tune.** Start option `tune`: a prototype's own sliders, each with a dot at its default, Copy values and Reset.
- **N6 · Quiet start.** Inspect starts off (the last choice is remembered), Look follows the device, and the phone buttons sit in the strip at the top. This replaces "on by default".
- **N7 · Every page in one picture.** `tools/sheet.py`: a contact sheet of every page, plus a list of anything that looks wrong.
- **N8 · A short guide for Claude** (`CLAUDE.md`): use the kit's pages, flip, tune and parts link, look at the contact sheet, and run the check before sharing.

**From the new interface (Render of 23 December).** Works in the [interface preview](https://claude.ai/artifact/6CRzMT2h2QJc2QxSrSJnYg); its files and README are in Ivan's project files, `prototypes/kit-1-2-ui/`. That `kit.js` and `kit.css` already hold N1 to N6 and November's 1 to 5 as previews too, so they are the starting point for the Build. Where N10 to N12 differ from anything else here (the launcher, the panel, the order of Properties, phone buttons in the strip at the top), they win.

- **N9 · A frame you can drag.** Pull any edge of the device to go smoothly from iPhone to iPad to Mac and back; the edge stays under the pointer.
- **N10 · The computer layout** (900 pt and wider). A bar along the top: page name with back and forward, device, light or dark, flip, a View menu, Just the prototype, Inspect. A page list always open on the left with search (⌘K), and under it the prototype's own states, Tune and the parts kit link. The device sits in the middle and doesn't move when Inspect opens, unless it needs the room. Keys: `\` for just the prototype, P for the page list, N for a note.
- **N11 · The inspector.** The three tabs stay. Properties shows a plain name, then the note, then folding sections: Position and size (the sliders, open), Checks (open, with a count), Spacing, Arrange. A picked part keeps its real colours; the spacing tint shows only while ⌥ is held or Spacing is pointed at. Layers have icons and plain names, and light up on the screen when pointed at. Changes is a list; clicking one goes to it. The contrast check reads gradients and every piece of text in the part, and says when it can't tell. A note is kept however its box is left.
- **N12 · The phone layout** (everything narrower). One round button that drags to either side and tucks into the edge. Controls in a sheet from the bottom, with Pages and Controls. Inspect as a small card that pulls up; the page slides so the picked part isn't covered, and the note box goes to the top while typing. A finger drag always scrolls; touch and hold moves or resizes a picked part. Rulers are off until asked for. Just the prototype hides the button; a two-finger tap brings it back.

**From November's plan** (Ivan's project notes, `claude/prototype_kit_1_2_blueprint.md`, sections A to E, all of it).

- **1 · Rulers and guides that follow scrolling** (section A; items 1 to 7 below).
- **2 · Hide guides** (section B; item 8 below), with the small Guides toggle beside undo and redo.
- **3 · The inspector in tabs,** Properties, Layers and Changes (section C; items 9 to 12 below). Where the two differ, the blueprint wins.
- **4 · Transform sliders** for position, size and corners, with typed boxes and a dot at each default (blueprint item 12).
- **5 · Layers** that fold, and drag to reorder within their own level only; never merging (blueprint item 14).
- **6 · The parts kit link** (section D, blueprint items 16 to 22). Ivan singled this one out: "specially n6".

**Agreed** (defaults taken at this Render; Ivan can change any before Build)
- The parts kit copy used by the checks is the newest release at Build (1.5.0 today), not the 1.1.0 the blueprint names.
- N5's Tune sliders and 4's Transform sliders share one slider, so the dots, snapping and reset feel the same.
- N1 comes first, and the scrolling rulers (1) are built on it, so following a scroll moves the scale rather than redrawing it.
- Build order: N1 and N2; then 1 and 2; then 3, 4 and 5; then 6; then N3 to N6; then N7, N8, checks and release. If the chat runs long, the Build stops at the end of a stage with its checks passing and says so.
- N9 to N12 (23 Dec): start from the interface preview and build N10 to N12 straight after N1 and N2, so the later parts go into the new layout once. Copy changes keeps its wording: plain names are for the screen only.
- `SHARED.md`'s text goes to `atlas-kit` and `parts-kit` too, as documentation-only commits (blueprint item 23).

**Not in scope:** the Parts tab (kit 1.3); any app change; the parts gallery's demo moving onto 1.2 (a parts kit release); guides on the page's store; dragging Layers on a phone.

**Done when**
- Everything in the older "Done when" list below holds.
- With Inspect off, moving the pointer adds nothing to the page. With Inspect on, the scale isn't redrawn.
- A change made on one page never shows on another, including after a reload.
- A prototype with many pages can be searched, stepped through, flipped, tuned and pictured with no code of its own beyond the start options.
- A prototype built from kit parts follows Look, Motion and Reduce transparency with `parts: true` alone, and Copy changes uses the kit's names.
- Dragging the frame's edge reaches all three devices and the edge follows the pointer.
- The frame doesn't move when Inspect opens on an iPhone-sized prototype.
- White text on a gradient gets its true contrast.
- By touch, a quick drag over a picked part scrolls and changes nothing; a held one moves it.
- Ivan's iPhone check: the keyboard stays clear of the note box, touch and hold feels right, and swiping the controls shut doesn't clash with the Claude app. Not reported yet at Render.
- `tools/check.py` covers all of it and passes on the demo, the starter, the rebuilt rate history, the plain page and a parts page, on a computer, a phone and an iPad.

### Older scope text (2 and 4 Nov 2026)

Makes the rulers, guides and inspector follow scrolling, so positions read right on long, scrolling screens. Today both rulers measure the screen (0 is always its top), guides are pinned to the screen, and a part far down a list reads its on-screen position. Moves and size changes are stored as differences, so Copy changes is not affected.

Scope:
1. **The left ruler follows the scroll.** When the picked part (or, with nothing picked, the part under the pointer) sits in a scrolling area, the ticks slide as it scrolls and the numbers show its place on the whole page. Fixed bars (such as a top bar or tab bar) keep screen numbers, and their stretch of the ruler is shaded so the scrolling area's start and end show.
2. **A "Ruler" control:** Auto (default; as in 1), Screen (as in 1.1), Page (always from the top of the content).
3. **Guides stick to what they're dropped on:** on scrolling content they scroll with it; on a fixed bar they stay. Saved, so they survive a reload (guides saved by 1.1 stay screen guides).
4. **A scroll marker on the left ruler:** a thin bar for how far down the page it is, and a "Scrolled 240" tag while scrolling.
5. **The inspector's Top box shows both** for a part in a scrolling area, e.g. "Top 120 on screen · 480 on page".
6. **The same for sideways scrolling** (carousels) on the top ruler.
7. When several areas scroll (a sheet over a list), the rulers follow the one holding the picked part.
8. **Hide guides.** A "Show guides" switch, like Illustrator's View › Guides › Hide Guides, with the same shortcut ⌘;. Hidden guides are kept, not cleared: they aren't drawn, can't be grabbed and nothing snaps to them. While hidden, the switch reads "Guides hidden · 3". Dragging a new guide out of a ruler shows them all again. The choice is remembered on the device, like Inspect. This covers your own guides only; the pink snapping lines shown while dragging are Smart snapping.
9. **The inspector in three tabs, named and ordered like Illustrator's panel dock:** Properties · Layers · Changes. Undo and redo stay above the tabs; the status line stays below them. The open tab is remembered on the device. Picking a part doesn't switch tabs (as in Illustrator); Layers highlights it.
10. **Properties, in the order of Illustrator's Properties panel.**
    - With a part picked, top to bottom: its name and path; **Transform** (Left, Top, Width, Height, Corners, and the box sizes); **Appearance** (Fill, Colour with its contrast, Text style); **Align** (the six align buttons, Space out with Gap, Line up with: Key object, Selection, Parent, Screen); **Quick actions** (Group or Ungroup, Lock, Repeat, Select several); **Checks** (VoiceOver, Tap area); **Note**.
    - With nothing picked, as Illustrator's document view: **Rulers and guides** (Ruler: Auto, Screen, Page from item 2; Show guides; Clear guides with its count; Smart snapping), then the shortcuts hint.
    - So the Ruler control from item 2 lives here, not in the controls panel, and Clear guides and Smart snapping move here from Arrange. Smart snapping also gets Illustrator's Smart Guides shortcut, ⌘U, so it can be switched with a part picked.
11. **Layers** is today's Outline, always open in its own tab, with the change numbers beside parts. **Changes** holds Copy changes, Show original, Save as version, Clear, the saved versions count and the text to paste.
12. On a phone, the inspector sheet gets the same tabs, each at least 44 pt tall.
13. `CHANGELOG.md` 1.2, README updated, `Kit.version` `'1.2.0'`, a longer list on `tools/plain.html` so there is something to scroll, and `tools/check.py` covering the above (scroll a long list, read the rulers, guides and Top box; every tab and section reachable on a computer and a phone; hide guides by switch and by ⌘;; hidden guides not drawn, grabbed or snapped to; a new guide showing them again; the switch and the open tab kept after a reload).

Agreed (default taken at Render): Ruler starts on Auto; the control's choice is remembered on the device like Inspect.
Agreed (widened Render): guides start shown; the inspector opens on Properties; tab names and section order as in items 9 to 11; nothing in 1.1's inspector is removed, only moved.
Still universal: no app's name, colours or screens in the kit.
Not in scope: guides on the page's store (they stay on the device); locking guides and hide or lock from the Outline (still under "Left for later" and "Still out"); anything else in "Left for later".

Done when:
- With a part picked in a scrolled list, the left ruler's numbers match its place on the page, and fixed bars keep screen numbers with their stretch shaded.
- A guide dropped on scrolling content scrolls with it, one dropped on a fixed bar doesn't, and both are back after a reload.
- The Top box shows both numbers in a scrolling area, and one number elsewhere.
- Screen mode behaves exactly as 1.1.
- Show guides off hides every guide, by switch or ⌘;, and turning it back on shows them unchanged.
- The inspector has Properties, Layers and Changes tabs, Properties follows Illustrator's order, and every control from 1.1 is still there.
- `tools/check.py` passes on the demo, the starter, the rebuilt rate history and the plain page.

## Debrief · kit 1.2 (23 Dec 2026)

**How it was built**
- Started from the interface preview (`prototypes/kit-1-2-ui/` in Ivan's project files), as agreed. The old panel, launcher and dock are gone; `Kit.setLauncher()` stays as a call that does nothing, so 1.1 prototypes still open.
- **Pages:** every change carries its page's ID. A change saved by 1.1 has no page, so it goes to the first page opened that has a matching part. Copies only show on their own page. Notes keep the place they were last seen, so closing a page doesn't reopen a fixed note.
- **Rulers:** the scale is drawn once and moved, not redrawn. It only lengthens, when a longer area than any before comes under the pointer.
- **Parts kit link:** corners are read from the kit's values in force (`--r-*`), so an app that changes one gets its own value. `parts: true` without the kit in the page says so.
- **Found and fixed while building:** on a phone, tapping another part while typing a note left the note box open and could carry the words to the next part; slider arrow keys would have stuck at the default dot.
- `tools/check.py` is for any prototype; `tools/check_kit.py` holds the kit's own longer checks. The parts page uses an unchanged copy of Parts kit 1.5.0 in `tools/vendor/`.
- `SHARED.md` now covers three kits; the same text went to `atlas-kit` and `parts-kit` as documentation-only commits.
- Defaults used: all those under "Agreed".

**Tests**
- `tools/check_kit.py`, all passing: pages, scroll, layers, transform, touch, parts, look and bundle; then the demo, starter, plain, pages and parts pages on a computer, an iPad and a phone.
- Ivan's 78-page redesign rebuilt on this kit in a scratch copy: `tools/check.py` passes on all three devices, and `tools/sheet.py` pictures all 78 pages.
- WebKitGTK (the same engine family as Safari, on Linux), 18 checks passing: dragging the frame from iPhone to iPad, picking and moving a part, notes and Inspect kept after a reload, a guide from the ruler, the tabs, the page keys, and the demo, pages and redesign opening with no errors. Not real Safari, and no touch.
- **Not checked: the rebuilt rate history,** though "Done when" asks for it. It only exists as a published page, which couldn't be brought into the workspace. The redesign stood in for it. It still runs on its own copy of kit 1.0, so nothing about it changes.

- Demo republished on 1.2.0 ([Prototype kit demo](https://claude.ai/artifact/WTiCAEY7mAMmD9QgEKWtby), version 1797987446-0433), store kept.
- Atlas kit's tests with this kit beside it: everything that uses a prototype passes. One of its own phone swipe tests stops in this browser, and does the same without these changes.

**Receipt:** Prototype kit 1.2 · guess Heavy · the session's usage couldn't be read here, so there are no real numbers · 1 full test run.

**For your iPhone** (the first three were asked before and not reported yet)
- Write a note on a part: the keyboard stays clear of the note box.
- Touch and hold a picked part, then move it: it feels right, and a quick drag still scrolls.
- Swipe the controls sheet shut inside the Claude app: it doesn't clash with the app's own swipes.
- Drag the round button to the other side and let it tuck into the edge.
- Just the prototype, then a two-finger tap to come back.

**Left for later**
- The Parts tab (kit 1.3), and the parts gallery's demo moving onto 1.2 (a parts kit release).
- Guides on the page's store; dragging Layers on a phone.
- The redesign prototype itself moving from the preview onto the released kit.

## Kit 1.2.1 · Greys

**Render:** 24 Dec 2026, 20:05. Ivan: "render and build", after trying the [grey preview](https://claude.ai/artifact/S8sTvRzdsZwGx25dunz2SK).
**Build:** 24 Dec 2026, 20:05 (same message). Kit 1.2.1.

Scope: the kit's own interface takes the neutral greys of an editing suite. Colours only: layout, sizes, controls and keys stay as in 1.2.0.

**Agreed**
- Always grey, also when the device is in light mode. The prototype's own Look still follows the device.
- Blue still marks what's picked.
- On phones and iPads too.

**Turned down** (24 Dec, 19:31, Ivan: "all i'd probably keep is the how the grey is used for the ui"): the rest of the DaVinci Resolve-style layout: page pictures, a timeline, workspaces, transport buttons and numbers that drag.

**Done when:** the kit's checks pass, nothing inside the prototype changes, and the text is easy to read on every grey.

## Debrief · kit 1.2.1 (24 Dec 2026)

- One set of colours in `kit.css` replaces the light and dark pair, with a few new names (`--k-sel`, `--k-on`, `--k-btn`, `--k-hov`, `--k-edge`). `kit.js` changed only its version.
- `SHARED.md` is untouched, so the other two kits need nothing.
- **Tests:** `tools/check_kit.py` passes in full. Every label in the bar, page list, inspector and phone sheets measured at 4.5:1 or better. 32 pictures of the 78-page redesign, light and dark, match 1.2.0 inside the frame. Chrome on Linux only, not Safari.
- The [demo](https://claude.ai/artifact/WTiCAEY7mAMmD9QgEKWtby) is on 1.2.1 (version 1798143008-3abf), store kept.
- **Receipt:** Prototype kit 1.2.1 · guess Light · the session's usage couldn't be read here · 2 full test runs (the first run's result line was cut off, so it was run again).
- **For your iPhone:** the grey controls sheet is easy to read outdoors.
