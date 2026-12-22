---
name: capture
description: "Takes screenshots, or a video when asked, of a web, Android or iOS app to prove a UI change. Use when a change needs visual proof for a pull request or an issue, or when someone asks for screenshots or a screen recording."
---

# Capture

Prove a UI change with images of the real app: one **capture** per screen or state the change touches, saved into one folder. A capture is a PNG, or the MP4 of a flow.

If the project's `AGENTS.md` or `CLAUDE.md` names its own capture scripts (some repos ship emulator helpers), use those and skip the platform files below.

## What to capture

- **Screenshots**: one PNG per screen or state the change touches, the new state first and, when the change replaces something, the old one too.
- **Video**: only when the issue carries the `needs-video` label or the user asks for one. It shows the flow the issue describes, from the first screen to the result, and nothing else.
- **Name** each file after its caption, numbered in the order a reader sees them, all in the one folder the caller gives (ask for it when missing): `01-sign-in.png`, `02-step-2-alarm.png`, `flow.mp4`.

## Steps

1. **Pick the platform** and read only its file: `web.md` for a website or web app, `android.md` for an Android device or emulator, `ios.md` for the iOS simulator. A change on several platforms gets one set of captures per platform, with the platform in the name (`01-web-sign-in.png`).
2. **List the captures** before taking any: the screens, the states, and whether a video is needed. Reach each state first: a click, a typed value or an open menu goes in the capture command (`web.md`) or is done on the device before the shot.
3. **Take them** into the folder, one command per capture.
4. **Check every image** before handing it over: open it and confirm that it shows the right state, with no keyboard, toast, loading spinner or debug banner left over. For a video, check a frame at the start, the middle and the end. Retake what fails, never hand over a doubtful image.
5. **Hand over** the folder path and the list of files with one caption and the window size each (`390x844`). Publishing them (a pull request, an issue) is the caller's job.

## Example

Issue: "The alarm step shows the wrong time on small phones", labelled `needs-video`.

```
captures/
  01-sign-in.png
  02-step-2-alarm-before.png
  03-step-2-alarm-after.png
  flow.mp4
```
