# The animated background

`components/shader-stage.tsx` draws one raymarched shape per page in WebGL and dithers it to two colours. `app/globals.css` decides where it sits. This page covers what is easy to break.

## How it draws

- The canvas is a third of its CSS size, so one art pixel is 3 CSS pixels.
- Pages map to shapes in `SHAPES`: home, about, projects, contact. Any other path uses the home shape. Going to a new page morphs to its shape.
- The pointer, dragging and scrolling turn the shape. Clicks send ripples, up to four at once.
- `BOUNDS` holds a radius around each fixed shape. Rays that miss it are skipped, which saves a lot of work. If a shape grows, raise its radius or its edges get cut off. The contact page's blobs move, so their radius is worked out each frame.
- When the shape is only drifting, it draws at about 30fps. Scrolling, dragging, ripples and morphs run at full rate. The contact page always does, because its blobs move faster.
- Movement is eased by elapsed time, so it looks the same on 60Hz and 120Hz screens.
- Layout is read in `measure()` when something changes size, never in the draw loop.
- With reduced motion on, it draws a still frame and page wipes are skipped.
- Without WebGL, the page colour shows and the text still works.

## Colours

The shader reads `--lo`, `--hi` and `--night` from `:root`. It reads them again on a page change, a light or dark switch, and when the window crosses 820px. If a colour can change at any other time, add a trigger for it. Use 6-digit hex, because the parser handles nothing else.

## Phones (820px and under)

- Home puts its text on the plain page colour, with full-strength art below it.
- Other pages draw the art as a soft tint with the text straight on top. There is no blur, because it looked poor and is slow on phones. Desktop keeps its blur.
- Safari cuts off sticky and fixed elements at its bottom address bar. So a scroll-driven animation (`.pin`) holds the art in place, and Safari draws it behind the bar. Browsers without scroll-driven animations keep the old cut-off.
- `FitScreen` stops a page scrolling when its content leaves the bottom quarter of the screen free. This keeps the art behind the bar.
- At the very end of a page that scrolls, the art fades out just above the bar, because Safari has nothing to draw past the end of the page.

## Checking a change

- Look at all four pages at phone and desktop widths, in light and dark.
- Try scrolling, dragging, clicking, page changes, rotating a phone, and reduced motion.
- Use Safari on an iPhone or the iOS simulator for anything near the address bar. Desktop browsers can't show that problem.
- Speed figures from a headless browser are only good as before and after ratios.

The December 2026 mobile design was checked in the iOS 27.0 simulator. The speed work was measured in Chromium. Neither had been tried on a real iPhone when it shipped.
