# Capture an iOS app

No script: `xcrun simctl` does it. It needs Xcode and a booted simulator with the app open on the screen to capture (`xcrun simctl list devices booted` lists it).

On a Mac where `xcode-select -p` prints the Command Line Tools path, prefix each command with `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`.

## Screenshot

```
xcrun simctl io booted screenshot <out.png>
```

## Video

```
xcrun simctl io booted recordVideo --codec h264 <out.mp4>
```

The command runs until it gets SIGINT (Ctrl+C), so start it in the background, drive the flow, then interrupt it and wait for it to exit: the file is only complete after that.

```
xcrun simctl io booted recordVideo --codec h264 captures/flow.mp4 &
REC=$!
# drive the flow in the simulator
kill -INT $REC; wait $REC
```

The video has no sound.
