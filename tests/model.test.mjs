import assert from "node:assert/strict";
import { test } from "node:test";
import model from "../model.js";

const {
  WINDOW_MINUTES, DEMO_START, LARGE_STEP, demoBlocks, blockLength, blockEnd,
  arrangeBlocks, moveBlock, swapBlock, fitsOnRuler, summarizeBlocks, findFreeTime,
} = model;

const sample = (id, start, length = 25, before = 5, after = 5) => ({
  id, name: id, start, length, before, after,
});

const starts = (blocks) => blocks.map((block) => block.start);

test("demo calendar and ruler share the same four planned activity starts", () => {
  assert.deepEqual(demoBlocks().map((block) => DEMO_START + block.start + block.before),
    [14 * 60, 15 * 60 + 30, 16 * 60 + 25, 17 * 60 + 40]);
  assert.deepEqual(arrangeBlocks(demoBlocks()), demoBlocks());
});

test("the demo has three fitting blocks and only Submit overflows", () => {
  const blocks = demoBlocks();
  assert.deepEqual(summarizeBlocks(blocks), { fitCount: 3, overflow: 20 });
  assert.deepEqual(blocks.filter((block) => !fitsOnRuler(block)).map((block) => block.id), ["submit"]);
});

test("moving Submit one large step earlier makes the full demo fit", () => {
  const blocks = demoBlocks();
  const moved = moveBlock(blocks, "submit", blocks.at(-1).start - LARGE_STEP);
  assert.deepEqual(starts(moved), [0, 95, 150, 205]);
  assert.deepEqual(summarizeBlocks(moved), { fitCount: 4, overflow: 0 });
  assert.deepEqual(findFreeTime(moved), [{ start: 75, end: 95 }, { start: 135, end: 150 }]);
});

test("free time includes the leading, interior, and trailing gaps in ruler order", () => {
  const blocks = [sample("a", 5), sample("b", 48), sample("c", 83), sample("d", 202)];
  assert.deepEqual(findFreeTime(blocks), [
    { start: 0, end: 5 }, { start: 40, end: 48 }, { start: 118, end: 202 }, { start: 237, end: 240 },
  ]);
});

test("free time stops at four hours even when a block starts beyond the ruler", () => {
  assert.deepEqual(findFreeTime([sample("a", 0), sample("b", 245)]), [{ start: 35, end: WINDOW_MINUTES }]);
});

test("free time covers the whole empty ruler and disappears when all time is booked", () => {
  assert.deepEqual(findFreeTime([]), [{ start: 0, end: WINDOW_MINUTES }]);
  const full = [0, 60, 120, 180].map((start) => sample(String(start), start, 40, 10, 10));
  assert.deepEqual(findFreeTime(full), []);
});

test("block size and end include both buffers", () => {
  const block = sample("a", 10, 40, 15, 5);
  assert.equal(blockLength(block), 60);
  assert.equal(blockEnd(block), 70);
});

test("arrangement sorts blocks and pushes overlaps using the full buffered length", () => {
  const result = arrangeBlocks([sample("c", 40), sample("b", 15), sample("a", -10, 25, 10, 15)]);
  assert.deepEqual(result.map((block) => block.id), ["a", "b", "c"]);
  assert.deepEqual(starts(result), [0, 50, 85]);
});

test("equal starts preserve the input order during arrangement", () => {
  const result = arrangeBlocks([sample("b", 10), sample("a", 10)]);
  assert.deepEqual(result.map((block) => block.id), ["b", "a"]);
  assert.deepEqual(starts(result), [10, 45]);
});

test("rightward movement can chain through neighbors without shifting an earlier block", () => {
  const blocks = [sample("a", 0), sample("b", 50), sample("c", 90), sample("d", 130)];
  assert.deepEqual(starts(moveBlock(blocks, "b", 80)), [0, 80, 115, 150]);
});

test("leftward movement can chain through neighbors without shifting a later block", () => {
  const blocks = [sample("a", 25), sample("b", 75), sample("c", 120), sample("d", 180)];
  assert.deepEqual(starts(moveBlock(blocks, "c", 85)), [15, 50, 85, 180]);
});

test("the left edge stops a chain with all buffers still attached", () => {
  const blocks = [sample("a", 20, 25, 10, 10), sample("b", 80), sample("c", 130)];
  assert.deepEqual(starts(moveBlock(blocks, "c", -60)), [0, 45, 80]);
});

test("nudge within a gap leaves neighboring blocks in place", () => {
  const blocks = [sample("a", 0), sample("b", 50), sample("c", 110)];
  assert.deepEqual(starts(moveBlock(blocks, "b", 55)), [0, 55, 110]);
});

test("editing a length pushes subsequent blocks past the end when needed", () => {
  const blocks = [sample("a", 170, 55, 10, 10), sample("b", 210)];
  const arranged = arrangeBlocks(blocks);
  assert.deepEqual(starts(arranged), [170, 245]);
  assert.deepEqual(summarizeBlocks(arranged), { fitCount: 0, overflow: 40 });
});

test("a block ending at the limit fits and a trailing buffer past the limit overflows", () => {
  const exact = sample("exact", WINDOW_MINUTES - 35);
  const bufferOverflow = sample("buffer", WINDOW_MINUTES - 34);
  assert.equal(fitsOnRuler(exact), true);
  assert.equal(fitsOnRuler(bufferOverflow), false);
  assert.equal(summarizeBlocks([bufferOverflow]).overflow, 1);
});

test("swapping neighbors preserves their sizes, attached buffers, gap, and outer endpoints", () => {
  const blocks = [sample("a", 15, 40, 15, 10), sample("b", 90), sample("c", 145)];
  const result = swapBlock(blocks, "b", -1);
  assert.deepEqual(result, [{ ...blocks[1], start: 15 }, { ...blocks[0], start: 60 }, blocks[2]]);
  assert.deepEqual(swapBlock(result, "b", 1), blocks);
});

test("empty, unknown, and boundary operations return valid layouts", () => {
  const blocks = [sample("a", 10)];
  assert.deepEqual(summarizeBlocks([]), { fitCount: 0, overflow: 0 });
  assert.deepEqual(moveBlock([], "missing", 30), []);
  assert.deepEqual(moveBlock(blocks, "missing", 30), blocks);
  assert.deepEqual(moveBlock(blocks, "a", Infinity), blocks);
  assert.deepEqual(swapBlock(blocks, "a", -1), blocks);
});

test("arrangement, movement, and swapping leave their inputs unchanged", () => {
  const input = Object.freeze(demoBlocks().map(Object.freeze));
  const original = demoBlocks();
  arrangeBlocks(input);
  moveBlock(input, "travel", 200);
  swapBlock(input, "edit", -1);
  assert.deepEqual(input, original);
});
