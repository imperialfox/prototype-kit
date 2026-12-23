# Making a prototype with this kit

For Claude, when making or changing a prototype. The [README](README.md) has every option and key.

1. **Start from `starter.html`.** Put the screens in `#app`; let the kit bring the frame, controls, page list and inspector. Don't draw your own.
2. **Name the parts.** Every part worth talking about gets a `data-name` in plain words, used once per page. Notes and changes are kept by name, so don't rename a part without reason.
3. **More than one page: use `pages` and `page`.** Give each page a permanent ID (the app's own screen ID if it has one). Changes stay with their page's ID.
4. **Two ways to do something: make it a control.** The person then goes back and forth with Flip.
5. **A size, gap or speed to be judged by eye: use `tune`.** Set it as a CSS variable, with today's value as the default.
6. **Built from the Parts kit: include it unchanged and pass `parts: true`.** Its parts then follow Look, Motion and Reduce transparency by themselves.
7. **Change a prototype by editing it,** not by drawing it again. Keep its `id`, page IDs and part names, so saved notes and changes still fit.
8. **Before sharing:**
   - `python tools/bundle.py page.html out.html`
   - `python tools/check.py out.html shots` must pass.
   - `python tools/sheet.py out.html sheet`, then **look at `sheet/sheet.jpg`** and read `sheet/report.json`. Do dark and iPad too (`sheet.py out.html sheet dark ipad`) if the change touches them.
9. **"Check my notes":** read `notes` in the page's store ([SHARED.md](SHARED.md) has the format).

**Changing the kit itself:** no app's name, colours or screens in `kit.js`, `kit.css` or `tools/`. Run `python tools/check_kit.py`. Changing `SHARED.md` means changing it in all three kits.
