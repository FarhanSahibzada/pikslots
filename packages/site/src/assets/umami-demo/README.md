# Umami integration demo

The recording shown when you open Umami on the integrations page. `FlowDemo` plays it.

- `light/NN.webp`, `dark/NN.webp`: one 1440×900 screenshot per step.
- `manifest.json`: for each frame, its caption, how long it stays, where the pointer clicks next (in percent of the frame) and, for frames outside the dashboard, the address bar text. Captions are translated under `integrations.umami.captions` in `src/i18n/locales`.

## How it was recorded

The frames come from the real dashboard, booking page and an Umami instance, recorded in a browser:

1. Load each screen in a 1440×900 iframe on a page of the same origin, so the frame has a fixed size whatever the window, and toasts stay inside it.
2. Before each screenshot, swap development text for demo text: the business owner becomes "Sara Ahmed", the service "Haircut", `localhost:5173` becomes `pikslots.com`, the Website ID and script host become placeholders, and Umami's location and times become "United Kingdom" and "Just now".
3. Drive the flow from script: open the card, Connect, type the Website ID, tick "I host Umami myself", type the script URL, Connect. Record each pointer target with `getBoundingClientRect()`, in percent of 1440×900.
4. Record the dashboard once in light and once in dark (the app's `theme` in `localStorage`). The booking page keeps its own theme, so frames 07 and 08 are the same in both. Umami's light frame removes its `dark` class.
5. Convert to WebP at quality 90.

To change the story, re-record the frames, keep the numbering, and update `manifest.json`.
