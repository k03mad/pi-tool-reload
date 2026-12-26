# Shared instructions

- Keep this file identical across all `k03mad/pi-*` repositories.
- When changing this file, discover all non-archived `k03mad/pi-*` repositories on GitHub, clone missing repositories alongside the current one and synchronize `AGENTS.md` across all of them.
- Preserve local changes and report conflicts instead of overwriting them.
- Verify that all copies are identical after synchronization.
- Include this file when creating a new repository.

# Development

- **New plugins:** Follow a sibling plugin’s layout. Include an initial CHANGELOG entry, update the shared README menu across packages and use GitHub topics `pi`, `pi-coding-agent`, `pi-extension`.
- **Source layout:** Keep `app/index.ts` as the entry point and the only file directly under `app/`. Place internal modules in `app/lib/` or group related modules in dedicated subdirectories. Name files by their role without repeating the parent directory name. Avoid nested `index.ts` files and unnecessary nesting.
- **README.md:** Keep it short. Update it only when users need new or corrected guidance to install, configure or use the package. Skip implementation details, fix descriptions, reminders about unchanged behavior and anything the screenshot already shows.
- **Screenshots:** After UI changes and before release, check that the README screenshot reflects the current UI, including labels, icons and layout. Update it if outdated. Edit the plugin’s `demo/` files, not the SVG. From the sibling `pi-screenshots` repository, run `npm run preview -- pi-ui-editor` to preview or `npm run update -- pi-ui-editor` to replace the SVG. Substitute the target repository name. Clone `k03mad/pi-screenshots` alongside the plugin if missing.

# npm packages

Applies only to publishable npm packages.

- **Versioning:** Bump the package version only when explicitly asked to release. Choose the appropriate version bump yourself; ask if unsure.
- **CHANGELOG.md:** Update only when bumping the package version. Summarize user-facing changes since the previous release, following the existing format.
- **npm authentication:** Run interactive npm commands in a PTY and open the browser prompt. Ask the user only to complete authentication in the browser.
- **First release:** Use `npm stage publish`, wait for `staged`, then `npm stage approve`. Configure npm Trusted Publishing for `ci.yml`.
- **Later releases:** GitHub Actions publishes to npm on push to `master` when the version in `package.json` changes. Don’t run `npm publish` manually.
