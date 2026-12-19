<p align="center">
  <a href="https://github.com/k03mad/pi-cmd-btw">cmd-btw</a> · <a href="https://github.com/k03mad/pi-cmd-context">cmd-context</a><br>
  <a href="https://github.com/k03mad/pi-prompt-code-audit">prompt-code-audit</a> · <a href="https://github.com/k03mad/pi-prompt-codex-image">prompt-codex-image</a> · <a href="https://github.com/k03mad/pi-prompt-deps-rollout">prompt-deps-rollout</a><br>
  <a href="https://github.com/k03mad/pi-tool-background">tool-background</a> · <a href="https://github.com/k03mad/pi-tool-recall">tool-recall</a> · <strong><code>tool-reload</code></strong> · <a href="https://github.com/k03mad/pi-tool-todo">tool-todo</a> · <a href="https://github.com/k03mad/pi-tool-web">tool-web</a><br>
  <a href="https://github.com/k03mad/pi-ui-bell">ui-bell</a> · <a href="https://github.com/k03mad/pi-ui-clean-copy">ui-clean-copy</a> · <a href="https://github.com/k03mad/pi-ui-edit">ui-edit</a> · <a href="https://github.com/k03mad/pi-ui-footer">ui-footer</a> · <a href="https://github.com/k03mad/pi-ui-rounded">ui-rounded</a> · <a href="https://github.com/k03mad/pi-ui-shell">ui-shell</a> · <a href="https://github.com/k03mad/pi-ui-sidebar">ui-sidebar</a> · <a href="https://github.com/k03mad/pi-ui-timer">ui-timer</a><br>
  <a href="https://github.com/k03mad/pi-session-name">session-name</a> · <a href="https://github.com/k03mad/pi-session-temp">session-temp</a><br>
  <a href="https://github.com/k03mad/pi-agents-md">agents-md</a> · <a href="https://github.com/k03mad/pi-config-backup">config-backup</a> · <a href="https://github.com/k03mad/pi-openai-fast">openai-fast</a>
</p>

# Pi Tool Reload

[Pi](https://pi.dev) can reload a trusted extension after editing it and try the change in the same session. You don’t need to type `/reload` or repeat your request.

![Pi edits a greeting, reloads and reports the new greeting for Ada](./screenshot.svg)

## Install

```bash
pi install npm:@k03mad/pi-tool-reload
```

## Usage

In the interactive terminal, ask Pi to change an extension and verify the result. The agent can call `reload` on its own. If you interrupt the turn or queue another message, Pi skips the pending reload. Manual `/reload` still works as usual.

Only use this with extensions you trust. Reloading runs extension code with your permissions.
