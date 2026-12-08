"use strict";

(() => {
  const STORAGE_KEY = "visual-time-planner-v1";
  const THEME_KEY = "leeway-theme";
  const MINIMUM_SPAN = 285;
  const RULER_MIN_WIDTH = 630;
  const MINIMUM_FREE_MINUTES = 5;
  const {
    WINDOW_MINUTES, DEMO_START, SMALL_STEP, LARGE_STEP, LENGTHS, BUFFERS,
    demoBlocks, blockLength, blockEnd, arrangeBlocks, moveBlock, swapBlock,
    fitsOnRuler, summarizeBlocks, findFreeTime,
  } = PlannerModel;

  const byId = (id) => document.getElementById(id);
  const timesToggles = [...document.querySelectorAll(".clock-times")];
  const themeToggles = [...document.querySelectorAll('input[name="appearance"]')];
  const liveToggle = byId("live-clock");
  const scroller = byId("ruler-scroll");
  const form = byId("block-form");
  const dialog = byId("block-dialog");
  const nameField = form.elements.namedItem("name");
  const lengthField = form.elements.namedItem("length");
  const beforeField = form.elements.namedItem("before");
  const afterField = form.elements.namedItem("after");
  const state = loadState();
  let selectedId = state.blocks[0]?.id;
  let alertFrame = 0;
  let clockTimer = 0;
  let editingId;
  let returnFocus;
  let idCounter = 0;
  let drag;
  let autoScrollFrame = 0;
  let labelFrame = 0;

  const branding = document.querySelector("title");
  byId("product-name").textContent = branding.textContent.split(" — ")[0];
  byId("product-subtitle").textContent = branding.dataset.subtitle;
  const compareView = createRuler(byId("compare-ruler"), false);
  const editView = createRuler(byId("edit-ruler"), true);
  const scrollHint = byId("scroll-hint");
  const resizeObserver = new ResizeObserver(() => {
    scrollHint.hidden = !scroller.clientWidth || scroller.scrollWidth <= scroller.clientWidth;
    scheduleBlockLabels();
  });
  resizeObserver.observe(scroller);
  resizeObserver.observe(compareView.bed);
  resizeObserver.observe(editView.bed);

  function setupAppearance() {
    const contrast = matchMedia("(prefers-contrast: more)");
    const dark = matchMedia("(prefers-color-scheme: dark)");
    let chosen;
    try {
      chosen = localStorage.getItem(THEME_KEY);
    } catch {
      // Use the system preference when storage is unavailable.
    }
    if (!themeToggles.some((toggle) => toggle.value === chosen)) chosen = null;

    function applyTheme() {
      const theme = chosen ?? (contrast.matches ? "high-contrast" : dark.matches ? "night" : "ruler");
      document.documentElement.dataset.theme = theme;
      themeToggles.forEach((toggle) => { toggle.checked = toggle.value === theme; });
      scheduleBlockLabels();
    }

    function chooseTheme(event) {
      const toggle = event.currentTarget;
      if (!toggle.checked || chosen === toggle.value) return;
      chosen = toggle.value;
      applyTheme();
      try {
        localStorage.setItem(THEME_KEY, chosen);
      } catch {
        // Keep the selected appearance for this visit.
      }
    }

    for (const toggle of themeToggles) {
      toggle.addEventListener("click", chooseTheme);
      toggle.addEventListener("change", chooseTheme);
    }
    contrast.addEventListener("change", applyTheme);
    dark.addEventListener("change", applyTheme);
    applyTheme();
  }

  function newClockStart() {
    return Math.floor(Date.now() / 60000) * 60000;
  }

  function loadState() {
    const defaults = { blocks: demoBlocks(), showTimes: false, liveStart: null };
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!parsed || !Array.isArray(parsed.blocks)) return defaults;
      const seen = new Set();
      const blocks = parsed.blocks.filter((block) => {
        if (!block || typeof block.id !== "string" || seen.has(block.id)
          || typeof block.name !== "string" || !block.name.trim()
          || !Number.isSafeInteger(block.start) || block.start < 0
          || !Object.values(LENGTHS).includes(block.length)
          || !Object.values(BUFFERS).includes(block.before)
          || !Object.values(BUFFERS).includes(block.after)) return false;
        seen.add(block.id);
        return true;
      });
      return {
        blocks: arrangeBlocks(blocks),
        showTimes: parsed.showTimes === true,
        liveStart: Number.isSafeInteger(parsed.liveStart) ? parsed.liveStart : null,
      };
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      byId("storage-note").hidden = true;
    } catch {
      byId("storage-note").hidden = false;
    }
  }

  function announce(message) {
    const region = byId("announcement");
    cancelAnimationFrame(alertFrame);
    region.textContent = "";
    alertFrame = requestAnimationFrame(() => { region.textContent = message; });
  }

  function clockAt(offset, liveStart = null) {
    const date = liveStart === null ? null : new Date(liveStart + offset * 60000);
    const minutes = DEMO_START + offset;
    const hours = date ? date.getHours() : Math.floor(minutes / 60) % 24;
    const remainder = date ? date.getMinutes() : minutes % 60;
    return [hours, remainder].map((part) => String(part).padStart(2, "0")).join(":");
  }

  function locationWords(start) {
    if (start >= WINDOW_MINUTES) return "Past the end.";
    if (start < 20) return "Near the start.";
    if (start < 90) return "About a quarter of the way along the ruler.";
    if (start < 150) return "About halfway along the ruler.";
    if (start < 210) return "About three quarters of the way along the ruler.";
    return "Near the end.";
  }

  function presetFor(presets, value) {
    return Object.keys(presets).find((key) => presets[key] === value);
  }

  function fittingMessage(block) {
    if (block && !fitsOnRuler(block)) return `${block.name} does not fit. It runs past the end.`;
    if (!state.blocks.length) return "The ruler is empty.";
    if (!summarizeBlocks(state.blocks).overflow) return "All blocks fit.";
    const firstOverflow = state.blocks.find((item) => !fitsOnRuler(item));
    return `${firstOverflow.name} runs past the end.`;
  }

  function createRuler(host, interactive) {
    const ruler = document.createElement("div");
    ruler.className = "ruler";
    ruler.innerHTML = `
      <div class="ruler-labels">
        ${interactive ? '<span class="now-tag" aria-hidden="true" hidden>Now</span>' : ""}
        <span class="after-label">After 4 hours</span>
      </div>
      <div class="ruler-bed">
        <div class="overflow-zone" aria-hidden="true"></div>
        <div class="ticks" aria-hidden="true"></div>
        <div class="end-line" aria-hidden="true"></div>
        ${interactive ? '<div class="now-line" aria-hidden="true"></div>' : ""}
        <ol class="block-list" role="list" aria-label="Blocks in ruler order"></ol>
        <p class="empty-ruler" hidden>${interactive ? "No blocks on the ruler. Use Add block to begin." : "No blocks on the ruler."}</p>
      </div>
      <div class="ruler-axis"><span class="start-label">Now</span><span class="end-label">4 hours</span></div>
      <div class="ruler-times" aria-label="Clock times" hidden></div>
      <div class="ruler-ranges"></div>
      <div class="block-labels" aria-hidden="true" hidden></div>
      ${interactive ? '<span class="sr-only now-description" hidden></span>' : ""}`;
    const find = (selector) => ruler.querySelector(selector);
    const ticks = [];
    for (let i = 1; i < 16; i++) {
      const tick = document.createElement("span");
      tick.className = i % 4 === 0 ? "scale-tick major" : i % 2 === 0 ? "scale-tick medium" : "scale-tick";
      ticks.push(tick);
    }
    find(".ticks").append(...ticks);
    host.append(ruler);
    return {
      ruler, host, interactive, ticks,
      bed: find(".ruler-bed"), labels: find(".block-labels"),
      list: find(".block-list"), ranges: find(".ruler-ranges"),
      empty: find(".empty-ruler"), times: find(".ruler-times"),
      startLabel: find(".start-label"), nowTag: find(".now-tag"),
      nowDescription: find(".now-description"),
      slots: [], span: MINIMUM_SPAN, tracksReady: false,
    };
  }

  function createSlot(block, interactive) {
    const item = document.createElement("li");
    item.className = "block-item";
    const shape = document.createElement(interactive ? "button" : "div");
    shape.className = "block";
    if (interactive) {
      shape.type = "button";
      shape.dataset.blockId = block.id;
      shape.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight Enter");
    } else {
      shape.setAttribute("role", "img");
    }
    shape.innerHTML = `
      <span class="hatch" aria-hidden="true"></span>
      <span class="block-body"><span class="block-name"></span></span>
      <span class="hatch" aria-hidden="true"></span>`;
    const description = document.createElement("span");
    description.hidden = true;
    description.id = `description-${interactive ? "" : "compare-"}${block.id}`;
    shape.setAttribute("aria-describedby", description.id);
    item.append(shape, description);
    const label = document.createElement("span");
    label.className = "block-label";
    label.hidden = true;
    return {
      id: block.id, item, shape, description, label, name: shape.querySelector(".block-name"),
      pads: shape.querySelectorAll(".hatch"),
    };
  }

  function scheduleBlockLabels() {
    if (labelFrame) return;
    labelFrame = requestAnimationFrame(() => {
      labelFrame = 0;
      layoutBlockLabels(compareView);
      layoutBlockLabels(editView);
    });
  }

  function layoutBlockLabels(view) {
    const width = view.ruler.clientWidth;
    if (!width) return;
    const clipped = view.slots.filter(({ name }) => name.scrollWidth > name.clientWidth);
    const visibleLabels = new Set(clipped.map(({ label }) => label));
    for (const { label } of view.slots) label.hidden = !visibleLabels.has(label);
    view.labels.hidden = !clipped.length;
    if (!clipped.length) return;

    view.labels.style.setProperty("--label-limit", `${Math.min(width, view.host.clientWidth)}px`);
    const positions = clipped.map(({ item, label }) => {
      const center = view.bed.clientLeft + item.offsetLeft + item.offsetWidth / 2;
      const left = Math.max(0, Math.min(center - label.offsetWidth / 2, width - label.offsetWidth));
      return { label, left, right: left + label.offsetWidth, height: label.offsetHeight };
    }).sort((a, b) => a.left - b.left);

    // Place each label in the first row with room, keeping it under its block when possible.
    const gap = 6;
    const rows = [];
    for (const position of positions) {
      let row = rows.find((entry) => position.left >= entry.right + gap);
      if (!row) {
        row = { right: 0, height: 0, positions: [] };
        rows.push(row);
      }
      row.right = position.right;
      row.height = Math.max(row.height, position.height);
      row.positions.push(position);
    }

    let top = 0;
    for (const row of rows) {
      for (const { label, left } of row.positions) {
        label.style.left = `${left}px`;
        label.style.top = `${top}px`;
      }
      top += row.height + gap;
    }
    view.labels.style.height = `${top - gap}px`;
  }

  function percent(minutes, span) {
    return `${(minutes / span) * 100}%`;
  }

  function paintClockTimes(view, liveStart) {
    view.times.hidden = !state.showTimes;
    if (!state.showTimes) {
      view.times.replaceChildren();
      return;
    }
    const markers = [];
    for (let i = 0; i <= 4; i++) {
      const offset = i * WINDOW_MINUTES / 4;
      const time = document.createElement("time");
      time.style.setProperty("--at", percent(offset, view.span));
      time.dateTime = clockAt(offset, liveStart);
      time.textContent = time.dateTime;
      markers.push(time);
    }
    view.times.replaceChildren(...markers);
  }

  function paintRanges(view, overflow, freeTime) {
    const ranges = overflow ? [{ start: WINDOW_MINUTES, end: WINDOW_MINUTES + overflow }] : freeTime;
    view.ranges.replaceChildren(...ranges.map(({ start, end }) => {
      const range = document.createElement("div");
      range.className = "ruler-range";
      range.toggleAttribute("data-overflow", overflow > 0);
      range.style.setProperty("--range-start", percent(start, view.span));
      range.style.setProperty("--range-width", percent(end - start, view.span));
      range.style.setProperty("--range-center", percent((start + end) / 2, view.span));
      range.innerHTML = '<span class="range-line" aria-hidden="true"></span><span class="range-label"></span>';
      range.lastElementChild.textContent = overflow ? "Overflow" : "Free";
      return range;
    }));
  }

  function paintRuler(view, blocks, freeTime = []) {
    const summary = summarizeBlocks(blocks);
    const span = Math.max(MINIMUM_SPAN, WINDOW_MINUTES + summary.overflow + 10);
    if (span !== view.span || !view.tracksReady) {
      view.span = span;
      view.tracksReady = true;
      view.ruler.style.setProperty("--window-end", percent(WINDOW_MINUTES, span));
      if (view.interactive) {
        view.ruler.style.setProperty("--track-width", percent(span, MINIMUM_SPAN));
        view.ruler.style.setProperty("--track-minimum", `${RULER_MIN_WIDTH * span / MINIMUM_SPAN}px`);
      }
      view.ticks.forEach((tick, index) => {
        tick.style.setProperty("--at", percent((index + 1) * WINDOW_MINUTES / 16, span));
      });
      paintClockTimes(view, view.interactive ? state.liveStart : null);
    }
    view.ruler.toggleAttribute("data-overflow", summary.overflow > 0);
    paintRanges(view, summary.overflow, freeTime);
    view.empty.hidden = blocks.length !== 0;
    if (view.slots.length !== blocks.length || view.slots.some((slot, i) => slot.id !== blocks[i].id)) {
      view.slots = blocks.map((block) => createSlot(block, view.interactive));
      view.list.replaceChildren(...view.slots.map((slot) => slot.item));
      view.labels.replaceChildren(...view.slots.map((slot) => slot.label));
    }

    blocks.forEach((block, i) => {
      const slot = view.slots[i];
      const total = blockLength(block);
      const fits = fitsOnRuler(block);
      slot.item.style.setProperty("--start", percent(block.start, span));
      slot.item.style.setProperty("--length", percent(total, span));
      slot.shape.toggleAttribute("data-overflow", !fits);
      slot.pads[0].style.setProperty("--slice", percent(block.before, total));
      slot.pads[1].style.setProperty("--slice", percent(block.after, total));
      if (slot.name.textContent !== block.name) {
        slot.name.textContent = block.name;
        slot.label.textContent = block.name;
        slot.shape.setAttribute("aria-label", block.name);
      }
      const details = [
        `${presetFor(LENGTHS, block.length)} activity`,
        `${presetFor(BUFFERS, block.before)} time before`,
        `${presetFor(BUFFERS, block.after)} time after`,
      ];
      const description = `${details.join(", ")}. ${locationWords(block.start)} ${fits ? "Fits." : "Runs past the end."}`;
      if (slot.description.textContent !== description) slot.description.textContent = description;
    });
    if (view.interactive) paintNow();
    scheduleBlockLabels();
  }

  function paintFit(id, blocks) {
    const target = byId(id);
    const { fitCount } = summarizeBlocks(blocks);
    const fitPattern = blocks.map((block) => fitsOnRuler(block) ? "1" : "0").join("");
    if (target.dataset.pattern === fitPattern) return;
    target.dataset.pattern = fitPattern;
    const label = document.createElement("span");
    label.className = "fit-label";
    label.textContent = blocks.length ? `${fitCount} of ${blocks.length} ${blocks.length === 1 ? "plan fits" : "plans fit"}` : "No blocks yet";
    if (!blocks.length) {
      target.replaceChildren(label);
      return;
    }
    const dots = document.createElement("span");
    dots.className = "fit-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.append(...blocks.map((block) => {
      const dot = document.createElement("span");
      dot.className = "fit-dot";
      dot.toggleAttribute("data-fit", fitsOnRuler(block));
      return dot;
    }));
    target.replaceChildren(dots, label);
  }

  function paintCalendar() {
    function calendarRow(offset, label) {
      const row = document.createElement("li");
      const time = document.createElement("time");
      time.dateTime = clockAt(offset);
      time.textContent = time.dateTime;
      const name = document.createElement("span");
      name.textContent = label;
      row.append(time, " ", name);
      return row;
    }
    const now = calendarRow(0, "· now");
    now.className = "calendar-now";
    const activities = demoBlocks().map((block) => calendarRow(block.start + block.before, block.name));
    byId("calendar-list").replaceChildren(now, ...activities);
  }

  function paintCompare() {
    const overflowing = state.blocks.filter((block) => !fitsOnRuler(block));
    const caption = byId("compare-caption");
    const conclusion = byId("compare-conclusion");
    const freeTime = overflowing.length ? [] : findFreeTime(state.blocks);
    if (overflowing.length) {
      const names = new Intl.ListFormat("en").format(overflowing.map((block) => block.name));
      conclusion.textContent = "Doesn't fit";
      caption.textContent = `${names} ${overflowing.length === 1 ? "runs" : "run"} past the end.`;
    } else {
      conclusion.textContent = freeTime.length ? "Fits — with free time left" : "Fits";
      caption.textContent = "";
    }
    byId("fix-it-label").textContent = overflowing.length ? "Fix it on the ruler" : "Rearrange on the ruler";
    paintRuler(compareView, state.blocks, freeTime.filter(({ start, end }) => end - start >= MINIMUM_FREE_MINUTES));
    paintFit("compare-fit", state.blocks);
  }

  function paintNow() {
    const live = state.liveStart !== null;
    const minutes = live ? Math.min(WINDOW_MINUTES, Math.max(0, (Date.now() - state.liveStart) / 60000)) : 0;
    editView.ruler.style.setProperty("--now", percent(minutes, editView.span));
    editView.nowTag.hidden = !live;
    editView.nowDescription.hidden = !live;
    const start = live ? "Window start" : "Now";
    if (editView.startLabel.textContent !== start) editView.startLabel.textContent = start;
    const description = `Now. ${locationWords(minutes)}`;
    if (editView.nowDescription.textContent !== description) editView.nowDescription.textContent = description;
  }

  function updateClock() {
    if (state.liveStart !== null) {
      const duration = WINDOW_MINUTES * 60000;
      const elapsed = Date.now() - state.liveStart;
      if (elapsed >= duration || elapsed < 0) {
        state.liveStart = elapsed < 0 ? newClockStart()
          : state.liveStart + Math.floor(elapsed / duration) * duration;
        saveState();
        paintClockTimes(editView, state.liveStart);
      }
    }
    paintNow();
  }

  function scheduleClock() {
    clearInterval(clockTimer);
    if (state.liveStart !== null) clockTimer = setInterval(updateClock, 5000);
    updateClock();
  }

  function paintSettings() {
    timesToggles.forEach((toggle) => { toggle.checked = state.showTimes; });
    liveToggle.checked = state.liveStart !== null;
    paintClockTimes(compareView, null);
    paintClockTimes(editView, state.liveStart);
  }

  function paintSelection() {
    const index = state.blocks.findIndex((block) => block.id === selectedId);
    const block = state.blocks[index];
    byId("selection").hidden = !block;
    if (!block) return;
    const name = byId("selected-name");
    if (name.textContent !== block.name) name.textContent = block.name;
    byId("place-before").setAttribute("aria-disabled", String(index === 0));
    byId("place-after").setAttribute("aria-disabled", String(index === state.blocks.length - 1));
    editView.slots.forEach((slot) => {
      const selected = slot.id === selectedId;
      slot.shape.toggleAttribute("data-selected", selected);
      slot.shape.setAttribute("aria-pressed", String(selected));
    });
  }

  function paintEditor(blocks = state.blocks) {
    paintRuler(editView, blocks);
    paintFit("edit-fit", blocks);
    paintSelection();
  }

  function changeView(name) {
    if (drag) endDrag(false);
    if (name === "compare") paintCompare();
    for (const panel of ["compare", "rearrange"]) {
      const current = panel === name;
      byId(panel).hidden = !current;
      const button = byId(`show-${panel}`);
      if (current) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    byId(`${name}-heading`).focus();
  }

  function revealBlock(id) {
    const slot = editView.slots.find((entry) => entry.id === id);
    if (!slot || byId("rearrange").hidden) return;
    const outer = scroller.getBoundingClientRect();
    const inner = slot.item.getBoundingClientRect();
    const margin = 8;
    if (inner.left < outer.left + margin) scroller.scrollLeft -= outer.left + margin - inner.left;
    else if (inner.right > outer.right - margin) scroller.scrollLeft += inner.right - outer.right + margin;
  }

  function focusBlock(id) {
    const slot = editView.slots.find((entry) => entry.id === id);
    if (!slot) return false;
    slot.shape.focus();
    revealBlock(id);
    return true;
  }

  function setSelection(id) {
    selectedId = id;
    paintSelection();
  }

  function finalizeMove(id, previousStart) {
    const block = state.blocks.find((entry) => entry.id === id);
    if (block.start === previousStart) {
      announce(`${block.name} stayed in place. ${fittingMessage(block)}`);
      return;
    }
    saveState();
    const direction = block.start < previousStart ? "earlier" : "later";
    const fit = fittingMessage(block);
    announce(`${block.name} moved ${direction}. ${fit}`);
  }

  function nudge(id, delta) {
    if (drag) endDrag(false);
    const block = state.blocks.find((entry) => entry.id === id);
    if (!block) return;
    state.blocks = moveBlock(state.blocks, id, block.start + delta);
    paintEditor();
    revealBlock(id);
    finalizeMove(id, block.start);
  }

  function reorder(direction, button) {
    if (drag) endDrag(false);
    if (button.getAttribute("aria-disabled") === "true") return;
    state.blocks = swapBlock(state.blocks, selectedId, direction);
    saveState();
    paintEditor();
    revealBlock(selectedId);
    const block = state.blocks.find((entry) => entry.id === selectedId);
    announce(`${block.name} moved ${direction < 0 ? "before the previous block" : "after the next block"}. ${fittingMessage(block)}`);
  }

  function openDetails(id, source) {
    if (drag) endDrag(false);
    const block = state.blocks.find((entry) => entry.id === id);
    editingId = block?.id;
    returnFocus = source;
    form.reset();
    byId("dialog-heading").textContent = block ? "Block details" : "Add block";
    byId("save-block").textContent = block ? "Save block" : "Add block";
    byId("delete-block").hidden = !block;
    nameField.setCustomValidity("");
    nameField.value = block?.name ?? "";
    lengthField.value = block ? presetFor(LENGTHS, block.length) : "regular";
    beforeField.value = block ? presetFor(BUFFERS, block.before) : "short";
    afterField.value = block ? presetFor(BUFFERS, block.after) : "short";
    dialog.showModal();
  }

  function appendId() {
    let id;
    do {
      id = `block-${++idCounter}`;
    } while (state.blocks.some((block) => block.id === id));
    return id;
  }

  function saveBlock(event) {
    event.preventDefault();
    const name = nameField.value.trim();
    if (!name) {
      nameField.setCustomValidity("Enter a block name.");
      nameField.reportValidity();
      return;
    }
    const oldBlock = state.blocks.find((block) => block.id === editingId);
    const block = {
      id: oldBlock?.id ?? appendId(), name,
      start: oldBlock?.start ?? (state.blocks.length ? blockEnd(state.blocks.at(-1)) : 0),
      length: LENGTHS[lengthField.value],
      before: BUFFERS[beforeField.value],
      after: BUFFERS[afterField.value],
    };

    state.blocks = arrangeBlocks(oldBlock
      ? state.blocks.map((entry) => entry.id === block.id ? block : entry)
      : [...state.blocks, block]);
    selectedId = block.id;
    saveState();
    paintEditor();
    if (!oldBlock) returnFocus = undefined;
    dialog.close();
    announce(`${name} ${oldBlock ? "updated" : "added"}. ${fittingMessage(state.blocks.find((entry) => entry.id === block.id))}`);
  }

  function deleteBlock() {
    const index = state.blocks.findIndex((block) => block.id === editingId);
    if (index === -1) return;
    const [block] = state.blocks.splice(index, 1);
    selectedId = (state.blocks[index] ?? state.blocks.at(-1))?.id;
    returnFocus = undefined;
    saveState();
    paintEditor();
    dialog.close();
    announce(`${block.name} deleted. ${fittingMessage()}`);
  }

  function beginDrag(event) {
    const button = event.target.closest("button.block");
    if (!button || !event.isPrimary || event.button !== 0 || drag) return;
    const id = button.dataset.blockId;
    const origin = state.blocks.find((block) => block.id === id).start;
    drag = {
      id, button, origin, pointer: event.pointerId, x: event.clientX, lastX: event.clientX,
      scroll: scroller.scrollLeft, scale: editView.ruler.getBoundingClientRect().width / editView.span,
      preview: state.blocks, moved: false, lastRequested: origin,
    };
    setSelection(id);
    button.setPointerCapture(event.pointerId);
  }

  function previewDrag(x) {
    const delta = x - drag.x + scroller.scrollLeft - drag.scroll;
    if (!drag.moved && Math.abs(delta) < 5) return;
    drag.moved = true;
    drag.button.setAttribute("data-dragging", "");
    const request = drag.origin + Math.round(delta / drag.scale / SMALL_STEP) * SMALL_STEP;
    if (drag.lastRequested === request) return;
    drag.lastRequested = request;
    drag.preview = moveBlock(state.blocks, drag.id, request);
    paintEditor(drag.preview);
  }

  function autoScroll() {
    autoScrollFrame = 0;
    if (!drag?.moved) return;
    const bounds = scroller.getBoundingClientRect();
    const edge = 28;
    const direction = drag.lastX > bounds.right - edge ? 1 : drag.lastX < bounds.left + edge ? -1 : 0;
    if (!direction) return;
    const oldScroll = scroller.scrollLeft;
    scroller.scrollLeft += direction * 7;
    if (scroller.scrollLeft !== oldScroll) {
      previewDrag(drag.lastX);
      autoScrollFrame = requestAnimationFrame(autoScroll);
    }
  }

  function endDrag(commit) {
    const current = drag;
    drag = undefined;
    cancelAnimationFrame(autoScrollFrame);
    autoScrollFrame = 0;
    current.button.removeAttribute("data-dragging");
    if (current.button.hasPointerCapture(current.pointer)) current.button.releasePointerCapture(current.pointer);
    if (!current.moved) return;
    if (commit) {
      state.blocks = current.preview;
      finalizeMove(current.id, current.origin);
    }
    paintEditor();
  }

  byId("show-compare").addEventListener("click", () => changeView("compare"));
  byId("show-rearrange").addEventListener("click", () => changeView("rearrange"));
  byId("fix-it").addEventListener("click", () => changeView("rearrange"));

  timesToggles.forEach((toggle) => toggle.addEventListener("change", () => {
    state.showTimes = toggle.checked;
    saveState();
    paintSettings();
  }));
  liveToggle.addEventListener("change", () => {
    state.liveStart = liveToggle.checked ? newClockStart() : null;
    saveState();
    paintClockTimes(editView, state.liveStart);
    scheduleClock();
  });

  byId("add-block").addEventListener("click", (event) => openDetails(undefined, event.currentTarget));
  byId("edit-block").addEventListener("click", (event) => openDetails(selectedId, event.currentTarget));
  byId("earlier").addEventListener("click", () => nudge(selectedId, -SMALL_STEP));
  byId("later").addEventListener("click", () => nudge(selectedId, SMALL_STEP));
  byId("place-before").addEventListener("click", (event) => reorder(-1, event.currentTarget));
  byId("place-after").addEventListener("click", (event) => reorder(1, event.currentTarget));
  byId("reset-demo").addEventListener("click", () => {
    if (drag) endDrag(false);
    state.blocks = demoBlocks();
    state.showTimes = false;
    state.liveStart = null;
    selectedId = state.blocks[0].id;
    byId("order-controls").open = false;
    saveState();
    paintSettings();
    scheduleClock();
    paintEditor();
    scroller.scrollLeft = 0;
    announce(`Demo reset. ${fittingMessage()}`);
  });

  form.addEventListener("submit", saveBlock);
  nameField.addEventListener("input", () => nameField.setCustomValidity(""));
  byId("delete-block").addEventListener("click", deleteBlock);
  byId("cancel-edit").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (returnFocus?.isConnected && !returnFocus.closest("[hidden]")) {
      returnFocus.focus({ preventScroll: true });
    } else if (!focusBlock(selectedId)) {
      byId("add-block").focus();
    }
    returnFocus = undefined;
  });

  editView.list.addEventListener("focusin", (event) => {
    const button = event.target.closest("button.block");
    if (button) setSelection(button.dataset.blockId);
  });
  editView.list.addEventListener("keydown", (event) => {
    const button = event.target.closest("button.block");
    if (!button || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      openDetails(button.dataset.blockId, button);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      nudge(button.dataset.blockId, direction * (event.shiftKey ? LARGE_STEP : SMALL_STEP));
    }
  });
  editView.list.addEventListener("click", (event) => {
    const button = event.target.closest("button.block");
    if (button) setSelection(button.dataset.blockId);
  });
  editView.list.addEventListener("pointerdown", beginDrag);
  editView.list.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.pointer) return;
    drag.lastX = event.clientX;
    previewDrag(event.clientX);
    if (drag.moved && !autoScrollFrame) autoScrollFrame = requestAnimationFrame(autoScroll);
  });
  editView.list.addEventListener("pointerup", (event) => {
    if (event.pointerId === drag?.pointer) endDrag(true);
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    editView.list.addEventListener(type, (event) => {
      if (event.pointerId === drag?.pointer) endDrag(false);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drag) endDrag(false);
  });

  setupAppearance();
  paintCalendar();
  paintCompare();
  paintSettings();
  scheduleClock();
  paintEditor();
})();
