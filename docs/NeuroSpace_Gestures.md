# NeuroSpace • Hand interaction engineering prompt

Act as the computer vision and 3D interaction engineer for WillTech240/Neurospace. Implement and test natural webcam controls in the existing app. First inspect the current branch, especially track(), resetInteraction(), manipulate(), stateFor(), setSplit(), stopCam() and the current assembly UI. Preserve imported objects, lab switching, drawing, measuring, touch, mouse, keyboard and the existing two-pinch workflow. Ship a reviewable patch, tests and a short setup guide. Do not deploy.

## Design around one student task

A student points at the heart, pinches a component, moves it with a fist, opens their palm to release, then uses both hands to inspect and rebuild it. The selected component must stay selected through the transition. Show a live cursor, candidate highlight, active action, tracking status and a short recovery hint. Never require a camera for any lab action.

## Interaction contract

- Ask for camera access only after Enable camera. Keep frames and landmarks on-device. Provide a skippable guided calibration for open hand, fist and pinch with either hand. Normalize distances by palm width and use joint angles for finger curl. Mirror coordinates once, accounting for video cropping and canvas aspect ratio.
- Point with index extended to hover via raycasting. Resolve the nearest visible selectable mesh to its owning component. Exclude annotations, particles, hidden geometry and clipped regions. A pinch selects and locks the target. Maintain the existing active tool during pinch drag. A miss must never move an unrelated selection.
- Close a fist to grab the hovered object or detached part. Anchor palm movement in the camera-facing plane at the hit depth. Apply wrist roll around the view axis using unwrapped palm orientation relative to the grab. Freeze roll for ambiguous poses. Open palm releases immediately. No inertial drift.
- Hold index and middle fingers extended for 500 ms to arm measurement once. Confirm two surface points with separate pinches. Show scene units unless calibrated model metadata exists. Escape cancels and retains the existing camera shutdown behavior.
- Two pinches translate by midpoint, scale by aspect-corrected separation and rotate by signed angle. Preserve existing scale bounds. In explicitly enabled Assembly mode, use two open palms moving apart or together to preview explode or rebuild. Require a visible confirmation before merging moved parts. Ignore ordinary open-palm release as an assembly command. Provide undo.
- Prioritize stop/tracking loss, release, explicit assembly, dual pinch, single tool, then hover. Re-anchor on every transition. Require a fresh grab after one hand drops out of a two-hand action.

## Robustness and performance

Separate landmark acquisition, hand association, gesture classification, interaction state and rendering. Use timestamps, not frame counts. Associate hands by predicted wrist/palm proximity with handedness as a soft hint. Freeze uncertain crossings. Use a One Euro filter or velocity-adaptive smoothing, independent enter/exit thresholds and short dwell times. Start with 80 ms activation and 200 ms lost-track timeout. Stop applying transforms immediately on missing observations. Recalibrate thresholds using measured trials. Reset anchors on tab hide, camera stop, tool change, model replacement and stale frames.

Run inference in a worker where supported with one frame in flight and drop stale frames. Close transferred frames. Provide a throttled main-thread fallback. Stop tracks and release worker resources on exit. Show render FPS, inference duration and observation age separately. Handle denied permission, low light and missing model downloads without breaking pointer controls.

## Acceptance and evidence

Write deterministic timestamped landmark replay tests for both hands, mirrored inputs, varying palm sizes, jitter, crossings, occlusion, rotation across ±π, accidental gestures, camera failure and 15/30/60 FPS. Assert no movement after release, no transform on a miss, no jump on re-anchor and exact restoration of part poses after rebuild. Exercise every mode with the camera disabled.

On real hardware target ≥30 render FPS, p95 frame-to-visible-response below 120 ms and at least 18 successful attempts per 20 trials per gesture. Record device, browser, lighting and counts of false activations during two minutes of idle movement. Treat these as targets. Report measured results separately from synthetic tests and list any untested cases. Never claim metric depth, perfect recognition or hardware validation without evidence.
