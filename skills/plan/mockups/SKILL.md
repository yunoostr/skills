---
name: mockups
description: Builds HTML mockups of screens that look like the real app, from the project's own design, then captures each screen as a PNG. Use when someone wants mockups, wireframes or a visual of screens before they are built, or when a brainstorm reaches its mockups step.
---

# Mockups

Draw the screens the user is about to build, in one HTML page they open in a browser, so close to the app that the review is about the product and not the style. Mockups are throwaway: they never become product code.

## Steps

1. **Pick the folder**: the one the caller gives (a brainstorm's `mockups/`), else `docs/brainstorm/<YYYY-MM-DD>-<topic>/mockups/`. It holds `index.html` and `shots/`.
2. **Learn the look** before drawing anything: the design tokens (CSS variables, Tailwind or theme config), fonts, icons and components the frontend already uses, a screen close to the new one, and the design repo or files `AGENTS.md` names. When the app runs, capture a screen or two of it for reference. Write down, in a few lines at the top of `index.html` as an HTML comment, what you reuse. With no frontend yet, propose a plain direction in one line and say it is your call.
3. **List the screens and their states** from the spec or the request: each screen with every state that changes what you see (default, empty, loading, error, long content). Use the project's sizes, else mobile `390x844` and desktop `1280x800`.
4. **Build `index.html`**, self-contained, with `<meta name="viewport" content="width=device-width, initial-scale=1">` so a mobile capture renders at the screen's real width: inline CSS, the project's real colors, fonts and icons, real copy from the spec (never lorem ipsum), local images only. Each screen and state is a `<section id="01-library-empty" data-caption="Library, no song yet">` that is the screen itself, at its device size, numbered in the order a user meets them. Captions, headings and any device frame go outside the sections. Style sections through classes: an id that starts with a digit is not a valid CSS selector. End the page with this script, so `index.html?only=<id>` shows one screen and nothing else:

   ```html
   <script>
     const only = new URLSearchParams(location.search).get("only");
     if (only) {
       document.body.replaceChildren(document.getElementById(only));
       document.body.style.cssText = "margin:0;padding:0";
     }
   </script>
   ```

5. **Show it**: open `index.html` in a browser, or give its absolute path, with one line per frame. Apply each piece of feedback, reopen, and repeat until the user gives an explicit ok. Capture nothing before that ok, even when the answer is slow to come.
6. **Capture every frame**: call the Skill tool with "capture" and shoot `file://<folder>/index.html?only=<id>` at the frame's size into `shots/<id>.png`. Open each PNG and check it shows that frame alone and complete.
7. **Hand over** the folder path and the list of PNGs with their captions.

Call the Skill tool with "anti-slop" for the copy on every screen.
