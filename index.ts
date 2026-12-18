import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';
import {Spacer, Text} from '@earendil-works/pi-tui';
import {Type} from 'typebox';

const title = '↻ reload';
const continuation = 'pi-tool-reload:continue';

export default function reload(pi: ExtensionAPI): void {
  let requested = false;
  let reloaded = false;

  // Pi rebuilds chat history before session_start registers the TUI tool
  pi.registerToolRenderer((name, next) => {
    if (name !== 'reload') {
      return next();
    }

    return {
      renderShell: 'self',
      renderCall(_args, theme, {isError, outputPad}): Spacer | Text {
        if (isError) {
          return new Spacer(0);
        }

        return new Text(theme.fg('toolTitle', title), outputPad, 1, line =>
          theme.bg('customMessageBg', line),
        );
      },
      renderResult(result, _options, theme, {isError, outputPad}): Spacer | Text {
        if (!isError) {
          return new Spacer(0);
        }

        const error = result.content
          .filter(part => part.type === 'text')
          .map(part => part.text)
          .join('\n');

        const text = `${theme.fg('toolTitle', title)}\n${theme.fg('error', error)}`;

        return new Text(text, outputPad, 1, line => theme.bg('toolErrorBg', line));
      },
    };
  });

  pi.on('session_start', (event, ctx) => {
    if (ctx.mode !== 'tui') {
      return;
    }

    reloaded = event.reason === 'reload';

    pi.registerTool({
      name: 'reload',
      label: 'Reload',
      description: 'Reload Pi and automatically resume the current session. Call alone.',
      promptSnippet: 'Reload Pi extensions.',
      promptGuidelines: [
        'Use reload after requested changes to trusted Pi extensions. Never reload untrusted code.',
      ],
      exposure: 'model-only',
      executionMode: 'sequential',
      parameters: Type.Object({}),
      execute(_id, _params, signal) {
        signal?.throwIfAborted();
        requested = true;

        return Promise.resolve({
          content: [{type: 'text', text: 'Reload requested.'}],
          details: {},
          terminate: true,
        });
      },
    });
  });

  // a queued prompt can start another turn instead of settling the requested one
  pi.on('turn_start', () => {
    requested = false;
  });

  pi.on('agent_settled', (event, ctx) => {
    if (!requested) {
      return;
    }

    requested = false;

    if (event.aborted || !ctx.isIdle() || ctx.hasPendingMessages()) {
      return;
    }

    // register only on demand so the internal command stays out of autocomplete
    pi.registerCommand('reload-runtime', {
      async handler(_args, context) {
        if (context.isIdle()) {
          await context.reload();
        }
      },
    });

    // Pi drains these in order after all settled handlers; the old API expires on reload
    pi.sendUserMessage('/reload-runtime', {expandPromptTemplates: true});

    pi.sendMessage(
      {
        customType: continuation,
        content: 'Resume the task and verify changes.',
        display: false,
      },
      {triggerTurn: true},
    );
  });

  pi.on('before_agent_start', event => {
    const confirmed = reloaded;
    reloaded = false;

    if (event.messageType !== 'custom' || event.message.customType !== continuation) {
      return;
    }

    const content = confirmed
      ? 'New Pi runtime detected.'
      : 'Reload not confirmed. Do not retry automatically.';

    return {message: {customType: 'pi-tool-reload:status', content, display: false}};
  });
}
