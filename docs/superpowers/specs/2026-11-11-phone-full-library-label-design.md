# Full mobile Strategy Library label — approved correction

Owner: [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15), preserving the delivered LIB-01/UI-12 scope. Date: 2026-11-11.

## Approval and scope

The user's correction supersedes D-33's shortened visible **Library** label. The user then selected **Wider Library slot**: retain one-line **Strategy Library**, use one shared 10–12px text scale across all five items, and allocate extra width to the longer label. The accessible name remains **Strategy Library**. This is approval of the bounded correction, not acceptance of its later release.

Keep Overview / Strategy Library / Builder / Portfolio / More in their existing order. Preserve the 60px bar, 52px controls, existing icons, safe-area insets, active/focus states, More overlay/dismissal, selection/portfolio restore, top-right Close and tablet/Desktop-site navigation. All supported phone targets remain at least 44px in both dimensions. No trading values, data, chart code, calculations or NQ explanations change.

## Layout

Use existing CSS Grid with one fractional track for each short label and 1.6 fractional tracks for Strategy Library. The four short-label tracks have a 44px minimum. Apply `clamp(10px, 2.8vw, 12px)` to every control through a shared custom property; never shrink or abbreviate the Library label independently. Keep one-line, centered labels and the current 18px SVG icons.

The observed D-33 baseline at 320px gives each label 62px; the full name needs about 76px at the current 10px font. The correction addresses the width allocation rather than hiding that requirement through abbreviation. Supported portrait coverage begins at 280px; layout must also pass landscape, tablet, Desktop-site and reduced-motion regressions. Do not claim support for impossible combinations of five 44px targets and less remaining width than the full label requires.

## Proof

First update the native/browser tests and observe the full-label assertion fail on unchanged D-33. Then change only `index.html` and `css/app.css`. Verify each text range is one line contained by its own control—not merely its span—every target is at least 44px, and all five computed font sizes match within the approved range.

Run existing phone/navigation, NQ/profile, modern/Chromium 101, data, non-deploying CI and publisher gates. Review actual phone screenshots in both themes, plus landscape, keyboard/focus and reduced motion. Commit/push normally; reconcile the live base and publish only to the existing production slug after those gates. Keep UI-14 open for the user's live test. Physical Tecno acceptance remains separate.

## Self-review

- No abbreviation, independent tiny Library text or navigation-owner change.
- No new styling direction, dependency, backend or trading-data work.
- Approval, automated verification, publication and personal acceptance stay distinct.
- D-33 approval/release evidence remains unchanged historical evidence.

**OpenCode — EdgeOS implementation agent**
