# Leeway

See your next hours as length, not numbers.

Leeway is a four-hour visual planner for students who find clock arithmetic hard or have trouble judging how long plans will take. Each activity has striped time attached on both sides for preparation, travel, or rest. The width of the whole block shows how much room it needs. A dashed boundary marks the end of the ruler, and anything beyond it occupies the overflow area.

## Open the prototype

Open `index.html` in a modern browser. The four runtime files can also be published together on a static host. The planner uses no build step, library, CDN, external font, or external service. It saves changes and preferences in browser storage. Storage for directly opened files depends on the browser. If saving the plan fails, the planner shows a message and keeps the changes for the current visit. The title element in `index.html` defines the browser title, header name, and subtitle.

## Appearance

Choose **Ruler**, **Night**, or **High contrast** in the header. Ruler uses a white page and a wood-colored band with unnumbered tick marks. Night uses a matte charcoal page and amber accents. High contrast uses thicker edges and square corners on controls and panels.

On first use, a system preference for increased contrast selects High contrast. A dark color scheme selects Night when the system has no increased-contrast preference. Ruler is the default in other cases. Leeway saves an explicit choice in local storage and uses it on future visits. Reset demo keeps that choice. Forced colors use the browser's system palette.

## Try the demo

1. Open **Compare**. **On paper — your calendar** shows the demo's activity start times. **On the ruler — with leeway** shows the current plan with its buffers. Submit is highlighted and the **Overflow** bracket marks the part past the four-hour limit. The count beside the dots reads **3 of 4 plans fit**.
2. Choose **Fix it on the ruler →**. Select **Submit** and drag it toward **Edit meeting**, or press **Shift + Left Arrow** while Submit has focus. One large move brings the whole demo inside the ruler. Return to Compare to see **Fits — with free time left**. The **Free time** bracket marks the gap at the end or, if the last block ends at the boundary, the largest open gap on the ruler. A fully booked ruler reads **Fits**.
3. In **Rearrange**, drag blocks with a mouse or a finger. You can also select a block and click or tap **Earlier** or **Later**. Blocks push one another as gaps close, and both buffers stay attached. To swap neighbors, expand **Change block order** and choose **Place before previous** or **Place after next**.
4. Use **Add block** or **Edit details** to choose a name and a Short, Regular, or Long preset for the activity and for each buffer. Use **Delete block** in the details dialog to remove a block. **Reset demo** restores the sample blocks and turns both clock options off.
5. **Show clock times** reveals time labels on both rulers. With **Live clock** off, Now stays at the demo start. Turning Live clock on anchors the four-hour ruler to the current local minute. The needle advances inside that window and the ruler rolls forward after a full window. Live clock applies to Rearrange. Blocks keep their positions relative to the start when the clock changes.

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
| Secondary text and ruler labels | `#4A574D` | `#CCC2B2` | `#111111` |
| Accent | `#285840` | `#CFA566` | `#1746CC` |
| Text on accent | `#FFFFFF` | `#242321` | `#FFFFFF` |
| Quiet block fill and edge | `#E3EBE5` / `#5E6B5C` | `#3D3831` / `#A79B88` | `#F3F3F3` / `#252525` |
| Overflow block fill and edge | `#285840` | `#FFE4B8` | `#1746CC` |
| Hatch stripes | `#5E6B5C` | `#B6AA98` | `#252525` |
| Ticks and control edges | `#5E6B5C` | `#8A8173` | `#252525` |
| Ruler band | `#EBDCBF` | `#242321` | `#FFFFFF` |
| Overflow area fill | `#E9EFEB` | `#786D5A` | `#EFF3FF` |
| Hover and selected appearance wash | `#EDF2EE` | `#322F2B` | `#EFF3FF` |

| Pair | Minimum | Ruler | Night | High contrast |
| --- | ---: | ---: | ---: | ---: |
| Main text against the page | 4.5:1 | 14.79:1 | 10.33:1 | 18.88:1 |
| Secondary text against the page and hover wash | 4.5:1 | 6.71:1 | 7.56:1 | 17.03:1 |
| Clock times and ruler labels against the page | 4.5:1 | 7.60:1 | 8.92:1 | 18.88:1 |
| Empty-ruler text against the band | 4.5:1 | 5.62:1 | 8.92:1 | 18.88:1 |
| Text on the Now tag, accent blocks and primary buttons | 4.5:1 | 8.20:1 | 6.90:1 | 7.54:1 |
| Text on quiet blocks | 4.5:1 | 12.17:1 | 7.64:1 | 17.02:1 |
| Quiet block edge against the band and its fill | 3:1 | 4.16:1 | 4.25:1 | 13.81:1 |
| Overflow block edge against the band, overflow area and buffer base | 3:1 | 6.06:1 | 4.12:1 | 6.80:1 |
| Overflow area against the ruler band | — | 1.16:1 | 3.09:1 | 1.11:1 |
| Overflow area outline against the overflow fill and ruler band | 3:1 | 10.93:1 | 3.34:1 | 17.03:1 |
| Accent marks against the page, hover wash and buffer base | 3:1 | 7.24:1 | 5.85:1 | 6.80:1 |
| Hatching against the buffer base | 3:1 | 5.62:1 | 6.87:1 | 15.33:1 |
| Ticks and ruler edge against the band | 3:1 | 4.16:1 | 4.09:1 | 15.33:1 |
| Control edges against the page and hover wash | 3:1 | 4.96:1 | 3.47:1 | 13.82:1 |
| Focus against the page and hover wash | 3:1 | 13.05:1 | 8.76:1 | 17.03:1 |
| Dashed end line against the band and overflow fill | 3:1 | 10.93:1 | 3.34:1 | 17.03:1 |

The overflow area has a solid outline along its outer edges in all three appearances. High contrast draws it at three pixels.

## Accessibility and how to check it

- **Shape and position.** Check that striped buffers are visible, then move a block across the dashed end boundary and look for the **Overflow** bracket. Compare also shows the fit count beside filled and outlined dots.
- **Visible focus and keyboard operation.** Starting from Compare, use the keyboard to reveal the skip link, open Rearrange, move a block, add or edit one, and delete it. Check that focus stays on a nudged block, returns to the opener when details close, and moves to a remaining block or **Add block** after deletion.
- **Single-pointer drag alternative.** With one click or tap, select Submit and use **Earlier** four times. The demo should fit. Main action targets have a minimum height of 44 CSS pixels, and the navigation and disclosure controls also exceed 24 CSS pixels in height.
- **Screen reader text.** On Compare, read the fit count and the names of any blocks that run past the end. Then nudge a block in Rearrange and listen for the short status update. The movement messages use plain language and avoid clock times. The focused block also has a description of its approximate place on the ruler and its fit.
- **Contrast and system preferences.** In each appearance, check the focus indicator, block edges, and ruler ticks. Enable forced colors and check that the stripes, dashed end boundary, dots, and focus remain visible. Enable reduced motion and check that block movement and clock updates are instantaneous.

The prototype targets relevant WCAG 2.2 AA criteria for contrast, focus, drag alternatives, and target size. A full conformance audit, testing with students who have dyscalculia or ADHD, and validation with a screen reader or Windows High Contrast are pending. The narrow editor needs horizontal space for its time scale. Duration and buffers use three presets each, storage is specific to the browser, and there is no calendar import or sync.

## Model tests

From this directory, run `node tests/model.test.mjs`. The tests use Node's built-in test runner. They cover the demo, buffer placement, collision chains in both directions, the left edge, exact fit and overflow, the free-time bracket range, swapping, and input immutability.

## About this project

Leeway was made by one student for the Taskforge hackathon on Devpost, during the event period. No code from earlier projects was reused. The work had extensive AI assistance: Anthropic Claude, OpenAI Codex, and Google Gemini were used to generate and compare ideas, draw mockups, write and review code, and draft text. The code was checked with automated model tests and scripted checks in a desktop browser. The sample plans are made up, and the planner has not yet been tried with the students it is meant for.

Licensed under the MIT License (see `LICENSE`).
