# Capture an Android app

`android.mjs` shells out to `adb`: found on the PATH, or in `ANDROID_HOME`, `ANDROID_SDK_ROOT` or the default SDK folder. A video also needs ffmpeg. The device or emulator must already be running, with the app open on the screen to capture. With several devices, pass `--serial <id>` (see `adb devices`); with none, the command fails.

## Screenshot

```
node android.mjs shot <out.png> [--serial <id>]
```

Put the app in the state to capture first (`adb shell input tap 540 1200`, a deep link, a typed value) and close the keyboard.

## Video

```
node android.mjs record start [--serial <id>]
# drive the flow on the device
node android.mjs record stop <out.mp4> [--serial <id>]
```

- `start` returns at once; a background process keeps recording. `screenrecord` stops one file after 180 s, so it chains segments of 170 s until `stop`.
- `stop` pulls every segment, joins them into one H.264 MP4, and deletes the segments from the device. A second `start` while one runs is refused: run `stop` first.
- Always `stop`: a forgotten recording keeps filling the device storage.
- The state lives in the system temp folder, one per device serial.
- No sound. A still screen produces few frames, so the MP4 can be shorter than the wall-clock time.
