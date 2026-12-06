import assert from "node:assert/strict";
import { test } from "node:test";
import { concatList, parseShotArgs, parseSize, validateFlow } from "./web.mjs";

test("parseSize reads WIDTHxHEIGHT and rejects the rest", () => {
	assert.deepEqual(parseSize("390x844"), { width: 390, height: 844 });
	for (const bad of ["1280", "1280X800", "0x800", "axb", "", undefined]) {
		assert.throws(() => parseSize(bad), /Bad size/);
	}
});

test("parseShotArgs fills the defaults", () => {
	const args = parseShotArgs(["http://localhost:3000", "out.png"]);
	assert.deepEqual(args, {
		url: "http://localhost:3000",
		out: "out.png",
		size: { width: 1280, height: 800 },
		scale: 2,
		wait: 1500,
		eval: undefined,
		evalWait: 800,
	});
});

test("parseShotArgs reads every option", () => {
	const args = parseShotArgs([
		"http://localhost:3000/a", "out.png",
		"--size", "390x844", "--scale", "3", "--wait", "0", "--eval", "document.title", "--eval-wait", "50",
	]);
	assert.deepEqual(args.size, { width: 390, height: 844 });
	assert.equal(args.scale, 3);
	assert.equal(args.wait, 0);
	assert.equal(args.eval, "document.title");
	assert.equal(args.evalWait, 50);
});

test("parseShotArgs rejects bad input", () => {
	assert.throws(() => parseShotArgs(["http://localhost"]), /url and an output file/);
	assert.throws(() => parseShotArgs(["localhost:3000/x", "out.png"]), /Bad url/);
	assert.throws(() => parseShotArgs(["http://localhost", "out.png", "--size", "big"]), /Bad size/);
	assert.throws(() => parseShotArgs(["http://localhost", "out.png", "--scale", "0"]), /--scale/);
	assert.throws(() => parseShotArgs(["http://localhost", "out.png", "--wait", "-1"]), /--wait/);
	assert.throws(() => parseShotArgs(["http://localhost", "out.png", "--nope", "1"]));
});

const flow = (steps, extra = {}) => ({ url: "http://localhost:3000", steps, ...extra });

test("validateFlow accepts every step kind and defaults the size", () => {
	const result = validateFlow(
		flow([{ wait: 500 }, { click: "#a" }, { type: ["#b", "hi"] }, { eval: "1" }, { waitFor: ".c" }]),
	);
	assert.deepEqual(result.size, { width: 1280, height: 800 });
	assert.equal(result.steps.length, 5);
	assert.deepEqual(validateFlow(flow([{ wait: 1 }], { size: "390x844" })).size, { width: 390, height: 844 });
});

test("validateFlow rejects an unknown step, a bad value and a bad size", () => {
	assert.throws(() => validateFlow(flow([{ wait: 1 }, { hover: "#a" }])), /Step 2: unknown step "hover"/);
	assert.throws(() => validateFlow(flow([{ wait: "soon" }])), /Step 1: bad value for "wait"/);
	assert.throws(() => validateFlow(flow([{ type: ["#a"] }])), /bad value for "type"/);
	assert.throws(() => validateFlow(flow([{ click: "#a", wait: 1 }])), /exactly one key/);
	assert.throws(() => validateFlow(flow([{ wait: 1 }], { size: "wide" })), /Bad size/);
});

test("validateFlow rejects a missing url or steps", () => {
	assert.throws(() => validateFlow({ steps: [{ wait: 1 }] }), /"url"/);
	assert.throws(() => validateFlow({ url: "nope", steps: [{ wait: 1 }] }), /Bad flow url/);
	assert.throws(() => validateFlow({ url: "http://localhost" }), /"steps"/);
	assert.throws(() => validateFlow(flow([])), /"steps"/);
});

test("concatList gives each frame the time until the next one", () => {
	const list = concatList(
		[
			{ file: "/t/a.jpg", ts: 100 },
			{ file: "/t/b.jpg", ts: 100.5 },
			{ file: "/t/c.jpg", ts: 103 },
		],
		104.25,
	);
	assert.equal(
		list,
		[
			"ffconcat version 1.0",
			"file '/t/a.jpg'", "duration 0.500",
			"file '/t/b.jpg'", "duration 2.500",
			"file '/t/c.jpg'", "duration 1.250",
			"file '/t/c.jpg'",
			"",
		].join("\n"),
	);
});

test("concatList escapes quotes and rejects an empty recording", () => {
	assert.match(concatList([{ file: "/t/it's.jpg", ts: 1 }], 2), /file '\/t\/it'\\''s\.jpg'/);
	assert.throws(() => concatList([], 1), /No frame/);
});
