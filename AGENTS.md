# Shared instructions

- Keep this file identical across all `k03mad/pi-*` repositories.
- When changing this file, discover all non-archived `k03mad/pi-*` repositories on GitHub, clone missing repositories alongside the current one and synchronize `AGENTS.md` across all of them.
- Preserve local changes and report conflicts instead of overwriting them.
- Verify that all copies are identical after synchronization.
- Include this file when creating a new repository.

# Development

- **Compatibility:** Support only the latest stable Pi release and current plugin versions. Never add or retain backward compatibility code, fallbacks, migrations or tests for older APIs, configurations or data formats unless explicitly requested. Update Pi dev dependencies before changing code or tests, and run all checks against the latest stable release.
- **New plugins:** Follow a sibling plugin’s layout. Include an initial CHANGELOG entry, update the shared README menu across packages and use GitHub topics `pi`, `pi-coding-agent`, `pi-extension`.
- **Source layout:** Keep `app/index.ts` as the entry point and the only file directly under `app/`. Place internal modules in `app/lib/` or group related modules in dedicated subdirectories. Name files by their role without repeating the parent directory name. Avoid nested `index.ts` files and unnecessary nesting.
- **Checks:** Run `npm run lint` and `npm test` after code changes.
- **README.md:** Keep it short. Update it only when users need new or corrected guidance to install, configure or use the package. Skip implementation details, fix descriptions, reminders about unchanged behavior and anything the screenshot already shows.
- **Screenshots:** After UI changes and before release, check that the README screenshot reflects the current UI, including labels, icons and layout. Update it if outdated. Edit the plugin’s `demo/` files, not the SVG. From the sibling `pi-screenshots` repository, run `npm run preview -- pi-ui-editor` to preview or `npm run update -- pi-ui-editor` to replace the SVG. Substitute the target repository name. Clone `k03mad/pi-screenshots` alongside the plugin if missing.

# Testing

- **Stack:** Use `node:test` and `node:assert/strict`. Mirror the `app/` structure and filenames in `test/`.
- **Behavior:** Test observable behavior, not implementation details. Prefer real Pi components over mocks of their internals. When fixing a bug, add a regression test that fails before the fix.
- **Scenarios:** Give each independent scenario its own test, even if setup repeats. Name the expected behavior and relevant condition. Prefer one primary action with related assertions. Keep multiple actions together only when their sequence is the behavior under test.
- **Parameterization:** For independent input cases, loop around `test()` so each case has a descriptive name, runs separately and reports its own failure.
- **Structure:** Separate arrange, act and assert with blank lines, not comments. Omit unnecessary phases. Extract small fixtures for shared setup, but keep the key inputs, action and expected outcome visible in the test. Prefer a little repetition over branching or complex helpers.
- **Assertions:** Prefer assertions that show actual and expected values on failure, e.g. `assert.equal(count, 3)` over `assert.ok(count === 3)`.
- **Isolation:** Every test must pass alone and in any order. Restore global state and release resources even on failure. Prefer `t.mock` and `t.after` for cleanup.
- **Determinism:** Keep tests independent of network access, user configuration and installed extensions. Await observable events or use mock timers instead of fixed delays.
- **Coverage:** Cover all meaningful behavior, including edge cases and failures. Treat coverage thresholds as a safety net, not a target. Never change production code solely to increase coverage. Never lower thresholds or exclude code to make tests pass. If a threshold cannot be met without compromising code quality, explain why and ask before proceeding.

# npm packages

Applies only to publishable npm packages.

- **Versioning:** Bump the package version only when explicitly asked to release. Choose the appropriate version bump yourself; ask if unsure.
- **CHANGELOG.md:** Update only when bumping the package version. Summarize user-facing changes since the previous release, following the existing format.
- **npm authentication:** Run interactive npm commands in a PTY and open the browser prompt. Ask the user only to complete authentication in the browser.
- **First release:** Use `npm stage publish`, wait for `staged`, then `npm stage approve`. Configure npm Trusted Publishing for `ci.yml`.
- **Later releases:** GitHub Actions publishes to npm on push to `master` when the version in `package.json` changes. Don’t run `npm publish` manually.
