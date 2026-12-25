# Design review

The site uses the master brief’s white canvas, dark typography and orange accent. Inter and Noto Sans JP are provisional. The wordmark and workflow drawings are development artwork pending approved brand assets.

## Visual checks

Playwright captured English and Japanese homepages at 360, 768, 1024 and 1440 pixels. PV Signal first screens were captured at 390 × 844 and 1440 × 900. The files are in [the screenshot folder](../output/playwright/screenshots/). Screenshots use reduced motion to show the final composition.

The first tablet review revealed cramped navigation and domain labels. The layout now stacks the hero at tablet widths and uses two domain columns. At 1024 pixels, the language label wrapped vertically. The header spacing and label wrapping were corrected. The case study now presents its challenge, solution and outcome together. The final screenshots were reviewed after the Japanese font optimization. The screenshot script reported no horizontal overflow at the tested widths.

## Skill review

Frontend Design and Hallmark informed hierarchy, composition and typography. Unslop guided copy and layout review. The 21st.dev navigation references informed accessible Vue patterns without adding React. Emil’s design-engineering guidance informed timing, focus restoration and press states. Playwright guided the responsive and keyboard checks.

The named Impeccable skill was unavailable in the installed skill catalog and filesystem search. Its requested visual critique, responsive and accessibility practices were applied directly.

The [Hallmark audit](hallmark-audit.txt) reported zero failures with app scope. Its remaining findings include optical spacing values, Vue-bound poster detection and the requested original workflow illustrations. The 4-pixel spacing rule is waived where small optical adjustments keep icons, text and navigation aligned. Original labeled SVG diagrams are retained because approved imagery is unavailable. Video posters are bound at runtime. Review the recorded warnings with the design owner.
