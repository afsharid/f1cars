# Vendored anatomy kit

A copy of the `anatomy` skill's `kit/` (as `kit/kit/`) and `scripts/` (as `kit/scripts/`), MIT-licensed (see LICENSE).
Machines import it by relative path, so figures build the same on any machine.

Local changes:
- `scripts/drive.mjs`: Chrome's start window is `ISO_CHROME_TIMEOUT` ms (default 60 s, was 20 s), and Chrome is killed when it is missed, so a slow start no longer leaves an orphaned headless browser behind.

To update, copy the skill's `kit/` and `scripts/` over these folders and re-apply the change above.

Known, not patched: `scripts/capture.mjs` has the same orphan-on-timeout behaviour `drive.mjs` had. It is not in the build pipeline.
