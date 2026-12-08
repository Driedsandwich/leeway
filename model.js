"use strict";

const PlannerModel = (() => {
  const WINDOW_MINUTES = 240;
  const DEMO_START = 13 * 60 + 50;
  const SMALL_STEP = 5;
  const LARGE_STEP = 20;
  const LENGTHS = Object.freeze({ short: 25, regular: 40, long: 55 });
  const BUFFERS = Object.freeze({ short: 5, regular: 10, long: 15 });

  function demoBlocks() {
    return [
      { id: "shoot", name: "Shoot", start: 0, length: 55, before: 10, after: 10 },
      { id: "travel", name: "Travel", start: 95, length: 25, before: 5, after: 10 },
      { id: "edit", name: "Edit meeting", start: 150, length: 40, before: 5, after: 10 },
      { id: "submit", name: "Submit", start: 225, length: 25, before: 5, after: 5 },
    ];
  }

  // A start includes the before buffer. The activity begins at start + before.
  function blockLength(block) {
    return block.before + block.length + block.after;
  }

  function blockEnd(block) {
    return block.start + blockLength(block);
  }

  function arrangeBlocks(blocks) {
    let nextStart = 0;
    return [...blocks].sort((a, b) => a.start - b.start).map((block) => {
      const placed = { ...block, start: Math.max(nextStart, block.start) };
      nextStart = blockEnd(placed);
      return placed;
    });
  }

  function moveBlock(blocks, id, requestedStart) {
    const placed = arrangeBlocks(blocks);
    const index = placed.findIndex((block) => block.id === id);
    if (index === -1 || !Number.isFinite(requestedStart)) return placed;

    const target = placed[index];
    const earliest = placed.slice(0, index).reduce((sum, block) => sum + blockLength(block), 0);
    const start = Math.max(earliest, Math.round(requestedStart));

    if (start < target.start) {
      target.start = start;
      for (let i = index - 1; i >= 0 && blockEnd(placed[i]) > placed[i + 1].start; i--) {
        placed[i].start = placed[i + 1].start - blockLength(placed[i]);
      }
    } else {
      target.start = start;
      for (let i = index + 1; i < placed.length && placed[i].start < blockEnd(placed[i - 1]); i++) {
        placed[i].start = blockEnd(placed[i - 1]);
      }
    }
    return placed;
  }

  function swapBlock(blocks, id, direction) {
    const placed = arrangeBlocks(blocks);
    const from = placed.findIndex((block) => block.id === id);
    const to = from + direction;
    if (from === -1 || (direction !== -1 && direction !== 1) || to < 0 || to >= placed.length) {
      return placed;
    }

    const first = Math.min(from, to);
    const earlier = placed[first];
    const later = placed[first + 1];
    const gap = later.start - blockEnd(earlier);
    placed[first] = { ...later, start: earlier.start };
    placed[first + 1] = { ...earlier, start: blockEnd(placed[first]) + gap };
    return placed;
  }

  function fitsOnRuler(block) {
    return block.start >= 0 && blockEnd(block) <= WINDOW_MINUTES;
  }

  function summarizeBlocks(blocks) {
    const end = blocks.reduce((latest, block) => Math.max(latest, blockEnd(block)), 0);
    return {
      fitCount: blocks.filter(fitsOnRuler).length,
      overflow: Math.max(0, end - WINDOW_MINUTES),
    };
  }

  // Blocks are in ruler order and their buffers are included in the occupied time.
  function findFreeTime(blocks) {
    const gaps = [];
    let end = 0;
    for (const block of blocks) {
      const start = Math.min(block.start, WINDOW_MINUTES);
      if (start > end) gaps.push({ start: end, end: start });
      end = Math.max(end, blockEnd(block));
      if (end >= WINDOW_MINUTES) break;
    }
    if (end < WINDOW_MINUTES) gaps.push({ start: end, end: WINDOW_MINUTES });
    return gaps;
  }

  return {
    WINDOW_MINUTES, DEMO_START, SMALL_STEP, LARGE_STEP, LENGTHS, BUFFERS,
    demoBlocks, blockLength, blockEnd, arrangeBlocks, moveBlock, swapBlock,
    fitsOnRuler, summarizeBlocks, findFreeTime,
  };
})();

if (typeof module === "object" && module.exports) {
  module.exports = PlannerModel;
}
