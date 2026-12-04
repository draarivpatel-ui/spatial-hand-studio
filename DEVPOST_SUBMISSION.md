# SpatialHand Studio Devpost Submission

## Elevator pitch

SpatialHand Studio is a browser-local spatial input workbench: it renders a 25-joint hand rig and curved window layout in Canvas 2D, exposes every pinch and filter transition, and bridges to WebXR hand tracking when the browser supports it. A deterministic lab lets judges compare filter profiles, inspect posture-moment math, and verify digest-stamped exports without any network request.

## Links

- Live Demo: https://aariv.xyz/spatial-hand-studio/
- Repository: https://github.com/draarivpatel-ui/spatial-hand-studio

## 60-second judge demo script

1. **0-14 s:** Open the live demo and click `Run 30s Judge Demo` above the fold. The demo loads the real pinch preset, drives the deterministic kinematic and comfort-envelope analyzer, and fills the live ergonomics proof verdict card.
2. **14-22 s:** Point to the verdict card: the 25-joint hierarchy check, pinch classification, hysteresis transition into `DRAGGING`, independent comfort-cone calculation, documented shoulder-moment comparison, and balanced 1-Euro chatter rejection. If the wrist reach leaves the cone, the card says `Comfort warning` instead of hiding it.
3. **22-30 s:** Drag the hand rig and a window in the `Canvas 2D viewport`. Use `Shift + Drag` to orbit, then press `R` or `Reset layout` to restore the scene.
4. **30-36 s:** Select `Two-hand stretch`, `Palm-up palette`, or `Index poke scroll` and point out that each preset changes the rig pose and the same measured readouts rather than playing a canned video.
5. **36-46 s:** Scroll to `Filter and biomechanics lab`. Click the `Micro-tremor hover`, `Step saccade grab`, `Pinch chatter boundary`, and `Tracking dropout recovery` preset chips. Point to the five-filter comparator columns for jitter RMS, effective lag, 90% settle, false pinch count, and recovery frames.
6. **46-53 s:** Move the `Enter threshold`, `Exit threshold`, `Upper arm angle`, or `Elbow flexion` sliders. Select a 1-Euro row and click `Apply selected filter to the live rig`; the same profile now drives the desktop rig.
7. **53-60 s:** Click `Run lab self-tests`, then `Verify integrity` and `Tamper demo`. Finish on the SHA-256 digest and the `#shs=` bookmark link, which preserve the exact lab state and catch a mutated export.

## Inspiration

Extended-arm pointing at floating windows keeps the shoulder loaded for the whole session. We wanted a small, inspectable test bench for the opposite posture: a hand near a desk, a short reach, explicit gesture states, and readouts that show their math instead of hiding it.

## What it does

SpatialHand Studio renders a 25-joint hand rig, a desk grid, a curved guide, a 30 degree comfort cone, and three demonstration windows with Canvas 2D perspective projection. Mouse, touch, and keyboard input move the rig, drag windows, orbit the scene, and toggle a pinch. Five presets cover pinch grab, two-hand stretch, palm-up palette, index poke scroll, and manual control.

Every frame computes thumb-to-index tip distance, filters it with a documented 1-Euro filter bank, and passes it to a hysteresis pinch state machine. The app reports wrist orientation, filter residual, measured render FPS, telemetry rollups, scene JSON, and frame CSV. When WebXR hand tracking is available, the bridge samples real `XRHand` joint poses with explicit feature fallbacks.

The filter and biomechanics lab compares five filter profiles over four deterministic synthetic 90 Hz trajectories, plots filter traces and jitter-versus-lag tradeoffs, sweeps a two-segment shoulder-moment model, exports digest-stamped JSON, CSV, and Markdown, restores state from a `#shs=` bookmark, and runs twenty in-page checks.

## How we built it

The app uses five classic local script files with no bundler, runtime package, external font, or network request. `js/xr-hand-kinematics.js` holds joint definitions, filters, pinch states, gesture rules, and the quasi-static shoulder model. `js/hand-telemetry.js` computes session metrics and CSV export. `js/filter-lab.js` holds deterministic trajectories, metrics, SHA-256, exporters, bookmark codec, and self-tests. `js/spatial-renderer.js` draws the Canvas 2D scene. `js/app.js` wires DOM input, audio cues, the WebXR bridge, and exports. The same files are loaded by Node test suites through CommonJS exports and DOM or Canvas doubles.

## Challenges

The main challenge was keeping geometry honest. A reflected WebXR mirror can flip handedness, a filtered derivative can understate motion, and a comfort-cone drawing can diverge from its membership test. The project now uses determinant-positive rotation, raw-sample derivatives, shared cone geometry, palm-relative gesture classification, and regression tests for those edge cases. Other work included touch release ordering, monotonic focus-timer accounting, telemetry sample rejection, fail-closed bookmark parsing, and making the lab export digest identical across the page and all three file formats.

## Accomplishments

The repository contains a working browser-local simulator, an optional WebXR input bridge, a deterministic comparator lab, digest-stamped exports, a bookmarkable lab state, a one-click above-the-fold ergonomics proof demo, and a documented verification surface. The README records 406 Node tests, one Python wrapper test, a synthetic benchmark over 2400 frames, 20 in-page lab checks, and a headless Chromium pass with zero console errors, zero page exceptions, zero external requests, and zero horizontal overflow. Hardware-dependent claims remain explicitly limited because no physical headset session was run.

## What we learned

Small transform and filtering errors can look plausible while breaking the meaning of hand input. Showing equations, state transitions, timestamps, and scope notes beside the demo made defects easier to find and made the final claims narrower but stronger. Deterministic synthetic data is useful for regression analysis, but it is not a substitute for future headset measurements.

## What's next

Run the input pipeline on a WebXR-capable headset with `local-floor` and `hand-tracking`, then measure task accuracy, pinch false starts, completion time, and reported comfort with appropriate consent. Add a per-viewer reference-space transform, a stereo renderer, and a tested scene import format. Replace the fixed colour centroid experiment with a hand landmark detector, record device traces, and publish measured jitter comparisons for the filter profiles.

## Assistance disclosure

A human-directed automated coding assistant helped draft and edit implementation and documentation text. The author reviewed, tested, and approved the final repository, and all verification claims are limited to the commands and scope stated here.

## Exact local test command

```bash
npm test
```

`npm test` expands to `node --test tests/*.test.cjs`. The README also documents `npm ci --ignore-scripts`, `npm run check`, `npm run benchmark`, and the pinned Python pytest wrapper for full local verification.
