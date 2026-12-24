# The Hermetic Instrument Company

A static shop site: no build step, no dependencies. Open `index.html`, or serve this folder.

| File | What it holds |
| --- | --- |
| `data.js` | Stock, prices (old pence), carriage rules, wand options. Edit this to change what is sold. |
| `art.js` | Every drawing, as SVG functions. Instruments share a 200 × 240 box and one light direction. |
| `app.js` | Cabinet filters, detail sheet, order slip, commission bench, hours and moon phase. |
| `styles.css` | Spacing ramp, grid, colours and components. |

## Which guideline went where

| Source | Used for |
| --- | --- |
| Atlassian, Ant Design, Carbon | 8px unit; one spacing ramp (`--s1` to `--s11`) with a 4px half-step inside components |
| Ant Design | 1168px content width at a 1440px window; fixed gutters while columns flex |
| Fluent 2 | 12 columns; the most important item takes the most compartments; 44px minimum targets |
| Material 3 | Breakpoints at 600, 840 and 1200; navigation bar at the foot on compact, full-screen sheet on compact |
| Apple HIG | Every function kept at every size; detail disclosed on demand; controls distinct from content |
| Carbon | 2x idea: the lead compartment is two units by two |

Press Shift+G on the page to lay the 12 columns and 8px baseline over it.

## Before it goes live

Stock, prices, address, telephone and hours are samples. There is no payment or order submission: "Copy this order"
puts the slip on the clipboard. The cart lives in the visitor's browser (`localStorage`).
