import assert from "node:assert/strict";
import { test } from "node:test";
import { concatList, parseCliArgs, parseDevices, pickSerial, remoteSegments, segmentName, stateDir } from "./android.mjs";

const OUTPUT = "List of devices attached\nemulator-5554\tdevice\nR58M123ABC\tunauthorized\n0123456789\toffline\n\n";

test("parseCliArgs reads --serial anywhere", () => {
	assert.deepEqual(parseCliArgs(["record", "stop", "out.mp4", "--serial", "emulator-5554"]), {
		serial: "emulator-5554",
		positionals: ["record", "stop", "out.mp4"],
	});
	assert.deepEqual(parseCliArgs(["--serial", "abc", "shot", "a.png"]).positionals, ["shot", "a.png"]);
	assert.equal(parseCliArgs(["shot", "a.png"]).serial, undefined);
	assert.throws(() => parseCliArgs(["shot", "a.png", "--nope"]));
});

test("parseDevices keeps only ready devices", () => {
	assert.deepEqual(parseDevices(OUTPUT), ["emulator-5554"]);
	assert.deepEqual(parseDevices("List of devices attached\n\n"), []);
});

test("pickSerial takes the only device and errors on zero or several", () => {
	assert.equal(pickSerial(["emulator-5554"]), "emulator-5554");
	assert.throws(() => pickSerial([]), /No device/);
	assert.throws(() => pickSerial(["a", "b"]), /Several devices \(a, b\)/);
	assert.equal(pickSerial(["a", "b"], "b"), "b");
	assert.throws(() => pickSerial(["a"], "z"), /not listed/);
});

test("remoteSegments keeps this run's segments in order", () => {
	const ls = "Download\ncapture-k2-001.mp4\ncapture-k2-000.mp4\r\ncapture-zz-000.mp4\ncapture-k2-000.mp4.tmp\n";
	assert.deepEqual(remoteSegments(ls, "k2"), ["capture-k2-000.mp4", "capture-k2-001.mp4"]);
	assert.equal(segmentName("k2", 7), "capture-k2-007.mp4");
});

test("concatList lists the segments in order and escapes quotes", () => {
	assert.equal(concatList(["/t/a.mp4", "/t/b'c.mp4"]), "ffconcat version 1.0\nfile '/t/a.mp4'\nfile '/t/b'\\''c.mp4'\n");
	assert.throws(() => concatList([]), /no segment/);
});

test("stateDir is keyed by serial and safe as a folder name", () => {
	assert.notEqual(stateDir("emulator-5554"), stateDir("emulator-5556"));
	assert.match(stateDir("192.168.1.5:5555"), /192\.168\.1\.5_5555$/);
});
