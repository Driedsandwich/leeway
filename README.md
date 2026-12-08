# Leeway

See your next hours as length, not numbers.

Leeway is a four-hour visual planner for students who find clock arithmetic hard or have trouble judging how long plans will take. Both rulers show the striped legend **Leeway = prep · travel · rest around each plan**. The width of the whole block shows how much room the activity and its leeway need. A dashed boundary marks the four-hour limit, with a shaded **After 4 hours** area on its right.

## Open the prototype

Open `index.html` in a modern browser. The four runtime files can also be published together on a static host. The planner uses no build step, library, CDN, external font, or external service. It saves changes and preferences in browser storage. Storage for directly opened files depends on the browser. If saving the plan fails, the planner shows a message and keeps the changes for the current visit. The title element in `index.html` defines the browser title, header name, and subtitle.

## Appearance

Choose **Ruler**, **Night**, or **High contrast** in the header. Ruler uses a white page and a wood-colored band with unnumbered tick marks. Night uses a matte charcoal page, amber accents, and lighter fills for quiet blocks. High contrast uses thicker edges, square corners, a solid blue background for the selected appearance, and diagonal stripes in the **After 4 hours** area.

On first use, a system preference for increased contrast selects High contrast. A dark color scheme selects Night when the system has no increased-contrast preference. Ruler is the default in other cases. Leeway saves an explicit choice in local storage and uses it on future visits. Reset demo keeps that choice. Forced colors use the browser's system palette.

## Try the demo

1. Open **Compare**. **On paper — your calendar** starts at **13:50 · now**, which matches **Now** at the ruler's left edge. The first activity, Shoot, starts at 14:00 after its preparation time. **On the ruler — with leeway** shows the current plan with its buffers. Submit is highlighted, and the **Overflow** bracket marks the part beyond **4 hours**. The count beside the dots reads **3 of 4 plans fit**.
2. Choose **Fix it on the ruler →**. Select **Submit** and drag it toward **Edit meeting**, or press **Shift + Left Arrow** while Submit has focus. One large move brings the whole demo inside the ruler. Return to Compare to see **Fits — with free time left**. Each gap of five minutes or more within the four-hour window gets a **Free** bracket, including gaps at the start or end. Smaller gaps count as free time in the heading. A fully booked ruler reads **Fits**. Both rulers reserve a row for brackets in every state.
3. In **Rearrange**, drag blocks with a mouse or a finger. An inset outline marks the selected block. You can also select a block and click or tap **Earlier** or **Later**. Blocks push one another as gaps close, and both buffers stay attached. To swap neighbors, expand **Change block order** and choose **Place before previous** or **Place after next**.
4. Use **Add block** or **Edit details** to choose a name and a Short, Regular, or Long preset for the activity and for each buffer. Use **Delete block** in the details dialog to remove a block. **Reset demo** restores the sample blocks and turns both clock options off.
5. **Show clock times** reveals time labels on both rulers. The demo rulers use **Now** and **4 hours** at their ends, with clock times of 13:50 and 17:50. **Live clock** applies to Rearrange. Turning it on anchors the ruler to the current local minute and changes the fixed left label to **Window start**. **Now** follows the moving needle, and **4 hours** stays at the right edge of the window. The ruler rolls forward after a full window. Blocks keep their positions relative to the start when the clock changes.

When a block's name exceeds the width of the activity, an ellipsis keeps it on one line. Read the full name on the label below the ruler or through the block's accessible name. Nearby labels can use multiple rows to avoid overlap.

## Keyboard

| Key | Action |
| --- | --- |
| **Tab** and **Shift + Tab** | Move through controls and blocks. Focusing a block selects it. |
| **Left Arrow** and **Right Arrow** | With a block focused, move it earlier or later by one small step. |
| **Shift + Left Arrow** and **Shift + Right Arrow** | Move the focused block by one large step. |
| **Enter** | Open details for the focused block or activate a focused control. |
| **Space** | Activate buttons, toggle a focused checkbox, or choose a focused appearance. |
| **Arrow keys** | Within the Appearance group, move between its radio buttons. |
| **Escape** | Close the details dialog or cancel an active drag. |

At narrow widths, Compare fits its ruler to the card. The larger editing ruler scrolls within its own region. Tab to the scroll region and use the arrow keys to pan it, or Tab to a block to bring that block into view.

## Contrast

The ratios use WCAG relative luminance for the sRGB colors in `style.css`. Rows with several backgrounds report the lowest ratio for each appearance. These calculations cover the authored colors. The browser and operating system supply the forced-colors palette.

| Surface or mark | Ruler | Night | High contrast |
| --- | --- | --- | --- |
| Page, card and buffer base | `#FFFFFF` | `#242321` | `#FFFFFF` |
| Main text, focus and overflow outline | `#212A23` | `#D7D1C5` | `#111111` |
| Secondary text and ruler labels | `#4A574D` | `#D9D0C1` | `#111111` |
| Accent | `#285840` | `#CFA566` | `#1746CC` |
| Text on accent | `#FFFFFF` | `#242321` | `#FFFFFF` |
| Quiet block fill and edge | `#E3EBE5` / `#5E6B5C` | `#514B41` / `#B9AD9A` | `#F3F3F3` / `#252525` |
| Overflow block fill and edge | `#285840` | `#FFE4B8` | `#1746CC` / `#111111` |
| Hatch stripes | `#5E6B5C` | `#B6AA98` | `#252525` |
| Ticks and control edges | `#5E6B5C` | `#8A8173` | `#252525` |
| Ruler band | `#EBDCBF` | `#242321` | `#FFFFFF` |
| After 4 hours area fill and stripes | `#E9ECEE` | `#706E6A` | `#EFF3FF` / `#667DBD` |
| Hover wash | `#EDF2EE` | `#322F2B` | `#EFF3FF` |
| Selected appearance fill | `#EDF2EE` | `#322F2B` | `#1746CC` |
| Selected block ring and outline | `#FFFFFF` / `#212A23` | `#242321` / `#D7D1C5` | `#FFFFFF` / `#111111` |

| Pair | Minimum | Ruler | Night | High contrast |
| --- | ---: | ---: | ---: | ---: |
| Main text against the page | 4.5:1 | 14.79:1 | 10.33:1 | 18.88:1 |
| Secondary text against the page and hover wash | 4.5:1 | 6.71:1 | 8.71:1 | 17.03:1 |
| Clock times and ruler labels against the page | 4.5:1 | 7.60:1 | 10.28:1 | 18.88:1 |
| Empty-ruler text against the band | 4.5:1 | 5.62:1 | 10.28:1 | 18.88:1 |
| Text on the Now tag, accent blocks and primary buttons | 4.5:1 | 8.20:1 | 6.90:1 | 7.54:1 |
| Text on the selected appearance | 4.5:1 | 13.05:1 | 8.76:1 | 7.54:1 |
| Text on quiet blocks | 4.5:1 | 12.17:1 | 5.68:1 | 17.02:1 |
| Quiet block edge against the band and its fill | 3:1 | 4.16:1 | 3.91:1 | 13.81:1 |
| Overflow block edge against the band, outside area and buffer base | 3:1 | 6.06:1 | 4.13:1 | 4.71:1 |
| After 4 hours area fill against the ruler band | — | 1.14:1 | 3.09:1 | 1.11:1 |
| After 4 hours area outline against its fill, stripes and ruler band | 3:1 | 10.93:1 | 3.35:1 | 4.71:1 |
| Accent marks against the page, hover wash and buffer base | 3:1 | 7.24:1 | 5.85:1 | 6.80:1 |
| Hatching against the buffer base | 3:1 | 5.62:1 | 6.87:1 | 15.33:1 |
| After 4 hours stripes against their base | 3:1 | — | — | 3.62:1 |
| Ticks and ruler edge against the band | 3:1 | 4.16:1 | 4.09:1 | 15.33:1 |
| Control edges against the page and hover wash | 3:1 | 4.96:1 | 3.47:1 | 13.82:1 |
| Focus against the page and hover wash | 3:1 | 13.05:1 | 8.76:1 | 17.03:1 |
| Dashed end line against the band and After 4 hours area | 3:1 | 10.93:1 | 3.35:1 | 4.71:1 |
| Selected block ring against its outline | 3:1 | 14.79:1 | 10.33:1 | 18.88:1 |

When a block overflows, the **After 4 hours** area gains a solid outline along its outer edges. High contrast draws it at three pixels.

## Accessibility and how to check it

- **Shape and position.** Match the striped buffers to the legend, then move a block across the dashed end boundary and look for the **Overflow** bracket. When the plans fit, Compare marks the open gaps with **Free** brackets and still labels the **After 4 hours** area. The fit count appears beside filled and outlined dots.
- **Visible focus and keyboard operation.** Starting from Compare, use the keyboard to reveal the skip link, open Rearrange, move a block, add or edit one, and delete it. Check that focus stays on a nudged block, returns to the opener when details close, and moves to a remaining block or **Add block** after deletion.
- **Single-pointer drag alternative.** With one click or tap, select Submit and use **Earlier** four times. The demo should fit. Check that Submit's inset outline stays inside its block where it touches Edit meeting and that the fit and **Selected block** panels stay in place when the **Overflow** bracket disappears. Main action targets have a minimum height of 44 CSS pixels, and the navigation and disclosure controls also exceed 24 CSS pixels in height.
- **Screen reader text.** On Compare, read the fit count and the names of any blocks that run past the end. Then nudge a block in Rearrange and listen for the short status update. The movement messages use plain language and avoid clock times. The focused block also has a description of its approximate place on the ruler and its fit.
- **Contrast and system preferences.** In each appearance, check the focus indicator, block edges, and ruler ticks. Enable forced colors and check that the stripes, dashed end boundary, dots, and focus remain visible. Enable reduced motion and check that block movement and clock updates are instantaneous.

The prototype targets relevant WCAG 2.2 AA criteria for contrast, focus, drag alternatives, and target size. A full conformance audit, testing with students who have dyscalculia or ADHD, and validation with a screen reader or Windows High Contrast are pending. The narrow editor needs horizontal space for its time scale. Duration and buffers use three presets each, storage is specific to the browser, and there is no calendar import or sync.

## Model tests

From this directory, run `node tests/model.test.mjs`. The tests use Node's built-in test runner. They cover the demo, buffer placement, collision chains in both directions, the left edge, exact fit and overflow, free gaps at the start, between blocks and at the end, swapping, and input immutability.

## About this project

Leeway was made by one student for the Taskforge hackathon on Devpost, during the event period. No code from earlier projects was reused. The work had extensive AI assistance: Anthropic Claude, OpenAI Codex, and Google Gemini were used to generate and compare ideas, draw mockups, write and review code, and draft text. The code was checked with automated model tests and scripted checks in a desktop browser. The sample plans are made up, and the planner has not yet been tried with the students it is meant for.

Licensed under the MIT License (see `LICENSE`).
