# RxLogix interface review

The reference is the supplied Reevo desktop set. Preserve RxLogix content, white surfaces, dark headings and orange identity. Use pastel workflow colors consistently across the menu, product previews and dashboard. The 1280 px content limit and 20 px mobile gutters take priority over stretching screenshots to the full screen.

## Layout decisions

- Center the desktop navigation independently of the utility links. Keep the hero on the same center line through the tablet breakpoint. Use Anton for short English display headings and Inter for editorial headings. Japanese needs its own line height.
- Reserve the sign-in illustration column while authentication resolves. Keep row selection, publication and playback actions in place when state changes. Use tabular numbers and allow long localized labels to wrap.
- Keep images at 16:9 in editorial lists and reserve space for rich text images without cropping their content. Keep supplied images in color. Use the checker and stripe motifs as accents.
- Use a native disclosure, linked content or the existing Vue primitives when available. The dashboard has one live region for general save notices. Keep errors next to the task.

## Motion decisions

Keep the target still. Move a child icon or image on precise pointer hover. Use the existing action easing for short feedback and one entrance per element. Allow immediate input during a transition. Use the native scrollbar, trackpad and touch behavior, including inside the editor. Smooth discrete wheel input on the document and stop on manual interruption. Respect reduced motion.

## Review method

The Emil collection guided the following parts of the review.

| Skills | Application |
| --- | --- |
| ask-emil, ui-research, learn-taste, prototype | Compare the supplied captures and responsive renderings. Retain the centered headline, compact controls and segmented navigation. |
| fix-layout-shift, break-ui | Record shifts on slow loads and exercise selection changes, varying content lengths, Japanese and narrow widths. |
| review-animations, improve-animations, find-animation-opportunities, remove-animations | Audit page, heading, row and panel motion. Remove competing movement on the same element. |
| animate, animation-vocabulary, choreograph, animation-performance, interrupt-ui | Coordinate the headline and actions. Restrict movement to transforms and opacity. Keep navigation and scroll responsive to new input. |
| emil-design-eng, apple-design, gestures, mobile-native | Maintain touch targets, focus return, safe areas and native gesture handling. |
| pick-ui-library, ask-sonner | Use the existing Vue controls and a dismissible status message. |
| animate-expo, write-swift | Review reduced motion and lifecycle cleanup principles. This project has no Expo or Swift target. |

