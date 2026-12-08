# Working title

Working title is a four-hour visual planner for students who find clock arithmetic hard or have trouble judging how long plans will take. Each activity has striped time attached on both sides for preparation, travel, or rest. The width of the whole block shows how much room it needs. A dashed boundary marks the end of the ruler, and anything beyond it occupies the overflow area.

## Open the prototype

Open `index.html` in a modern browser. On GitHub Pages, publish the app directory so that the four runtime files sit together. The planner uses no build step, library, CDN, or external service. It saves changes and clock preferences in browser storage. Storage for directly opened files depends on the browser. If a save fails, the planner shows a message and keeps the changes for the current visit. Change the `APP_NAME` constant in `app.js` to rename the app.

## Try the demo

1. Open **Compare**. The calendar and ruler show the same sample activities. On the ruler, Submit crosses the end because the activity and its attached time extend beyond the window. Filled dots indicate blocks that fit. Outlined dots indicate blocks that extend past the end.
2. Choose **Fix it on the ruler →**. Select **Submit** and drag it toward **Edit meeting**, or press **Shift + Left Arrow** while Submit has focus. One large move brings the whole demo inside the ruler. The sample on Compare stays available for reference.
3. In **Rearrange**, drag blocks with a mouse or a finger. You can also select a block and click or tap **Earlier** or **Later**. Blocks push one another as gaps close, and both buffers stay attached. To swap neighbors, expand **Change block order** and choose **Place before previous** or **Place after next**.
4. Use **Add block** or **Edit details** to choose a name and a Short, Regular, or Long preset for the activity and for each buffer. Use **Delete block** in the details dialog to remove a block. **Reset demo** restores the sample blocks and turns both clock options off.
5. **Show clock times** reveals labels in both views. With **Live clock** off, Now stays at the demo start. Turning Live clock on anchors the four-hour ruler to the current local minute. The needle advances inside that window and the ruler rolls forward after a full window. Live clock applies to Rearrange. Blocks keep their positions relative to the start when the clock changes.

## Keyboard

| Key | Action |
| --- | --- |
| **Tab** and **Shift + Tab** | Move through controls and blocks. Focusing a block selects it. |
| **Left Arrow** and **Right Arrow** | With a block focused, move it earlier or later by one small step. |
| **Shift + Left Arrow** and **Shift + Right Arrow** | Move the focused block by one large step. |
| **Enter** | Open details for the focused block or activate a focused control. |
| **Space** | Activate buttons or toggle a focused checkbox. |
| **Escape** | Close the details dialog or cancel an active drag. |

At narrow widths, the larger editing ruler scrolls within its own region. Tab to the scroll region and use the arrow keys to pan it, or Tab to a block to bring that block into view.

## Accessibility and how to check it

- **Shape and position.** Check that striped buffers are visible, then move a block across the dashed end boundary and look for the **Overflow** label. The fill status also uses filled and outlined dots.
- **Visible focus and keyboard operation.** Starting from Compare, use the keyboard to reveal the skip link, open Rearrange, move a block, add or edit one, and delete it. Check that focus stays on a nudged block, returns to the opener when details close, and moves to a remaining block or **Add block** after deletion.
- **Single-pointer drag alternative.** With one click or tap, select Submit and use **Earlier** four times. The demo should fit. Main action targets have a minimum height of 44 CSS pixels, and the navigation and disclosure controls also exceed 24 CSS pixels in height.
- **Screen reader text.** On Compare, check for an announced fit count and a description of the last block. Then nudge a block in Rearrange and listen for the short status update. The movement messages use plain language and avoid clock times. The focused block also has a description of its approximate place on the ruler and its fit.
- **Contrast and system preferences.** Meaningful text, visible focus, and control edges use high-contrast grayscale pairs. Enable forced colors and check that the stripes, dashed end boundary, dots, and focus remain visible. Enable reduced motion and check that block movement and clock updates are instantaneous.

The prototype targets relevant WCAG 2.2 AA criteria for contrast, focus, drag alternatives, and target size. It has not had a full conformance audit, been tested with students who have dyscalculia or ADHD, or been validated with a screen reader or Windows High Contrast. The narrow editor needs horizontal space for its time scale. Duration and buffers use three presets each, storage is specific to the browser, and there is no calendar import or sync.

## Model tests

From this directory, run `node tests/model.test.mjs`. The tests use Node's built-in test runner. They cover the demo, buffer placement, collision chains in both directions, the left edge, exact fit and overflow, swapping, and input immutability.
