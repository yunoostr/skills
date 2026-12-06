# Capture a web app

`web.mjs` drives headless Chrome over the DevTools protocol. It needs Chrome or Chromium (`CHROME_PATH`, or `google-chrome`, `chromium`, `chromium-browser` on the PATH, or the macOS app) and, for a video, ffmpeg. Start the app first: the commands take a URL, they don't start a server.

## Screenshot

```
node web.mjs shot <url> <out.png> [--size 1280x800] [--scale 2] [--wait 1500] [--eval "<js>"] [--eval-wait 800]
```

| Option | Default | Meaning |
|---|---|---|
| `--size` | `1280x800` | Viewport, `WIDTHxHEIGHT`. |
| `--scale` | `2` | Device pixel ratio. |
| `--wait` | `1500` | Milliseconds to wait after the page loads. |
| `--eval` | none | JavaScript to run once the page has settled. |
| `--eval-wait` | `800` | Milliseconds to wait after `--eval`. |

Sizes to use: desktop `1280x800`, mobile `390x844` (below 768 px wide the page gets mobile emulation).

A state that needs a click goes in `--eval`:

```
node web.mjs shot http://localhost:3000/settings captures/02-settings-menu.png \
  --eval "document.querySelector('[aria-label=Menu]').click()"
```

## Video

```
node web.mjs record <flow.json> <out.mp4>
```

```json
{
  "url": "http://localhost:3000",
  "size": "390x844",
  "steps": [
    { "wait": 1000 },
    { "click": "#sign-in" },
    { "waitFor": ".dashboard" },
    { "type": ["#search", "alarm"] },
    { "eval": "window.scrollTo(0, 400)" },
    { "wait": 1500 }
  ]
}
```

- `url` is required and absolute (`http://`, `https://` or `file://`); `size` defaults to `1280x800`.
- `wait` pauses for that many milliseconds. `click` and `type` take a CSS selector, scroll the element into view and use real mouse and key events. `waitFor` blocks until the selector matches, up to 10 s. `eval` runs JavaScript.
- Each step has exactly one key. A bad step is reported with its number before Chrome starts.
- The video is H.264, `yuv420p`, at the viewport size (scale 1), and a still screen keeps its real length. It ends half a second after the last step, so finish the flow with a `wait` when the result needs time to be seen.
