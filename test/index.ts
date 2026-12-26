import assert from 'node:assert/strict';
import {test, type TestContext} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import reload from '../app/index.ts';

const color = (_: string, s: string): string => s;

const setup = (
  t: TestContext,
  registerTool = t.mock.fn(),
  registerCommand = t.mock.fn(),
  registerToolRenderer = t.mock.fn(),
): {
  registerTool: typeof registerTool;
  registerCommand: typeof registerCommand;
  registerToolRenderer: typeof registerToolRenderer;
  messages: unknown[];
  emit: (key: string, event?: object, ctx?: object) => {message: {content: string}} | undefined;
} => {
  const on = t.mock.fn();

  const messages: unknown[] = [];
  const send = (...args: unknown[]): number => messages.push(args);

  reload({
    on,
    registerTool,
    registerCommand,
    registerToolRenderer,
    sendMessage: send,
    sendUserMessage: send,
  } as unknown as ExtensionAPI);

  const emit = (
    key: string,
    event: object = {},
    ctx: object = {},
  ): {message: {content: string}} | undefined => {
    const call = on.mock.calls.find(c => c.arguments[0] === key);
    assert.ok(call);
    return call.arguments[1](event, ctx);
  };

  return {emit, registerTool, registerCommand, messages, registerToolRenderer};
};

const idle = {isIdle: (): boolean => true, hasPendingMessages: (): boolean => false};

test('skips registration outside the TUI', t => {
  const {emit, registerTool} = setup(t);

  emit('session_start', {}, {mode: 'print'});

  assert.equal(registerTool.mock.callCount(), 0);
});

test('registers a sequential reload tool in the TUI', t => {
  const {emit, registerTool} = setup(t);

  emit('session_start', {}, {mode: 'tui'});
  const tool = registerTool.mock.calls[0]?.arguments[0];

  assert.equal(tool.name, 'reload');
  assert.equal(tool.executionMode, 'sequential');
});

test('rejects an aborted reload', t => {
  const {emit, registerTool} = setup(t);

  emit('session_start', {}, {mode: 'tui'});
  const tool = registerTool.mock.calls[0]?.arguments[0];

  assert.throws(() => tool.execute('', {}, AbortSignal.abort()), {name: 'AbortError'});
});

test('queues one hidden command before the continuation', async t => {
  const {emit, registerTool, registerCommand, messages} = setup(t);

  emit('session_start', {}, {mode: 'tui'});
  const tool = registerTool.mock.calls[0]?.arguments[0];

  const result = await tool.execute('', {}, t.signal);

  assert.ok(result.terminate);
  assert.equal(registerCommand.mock.callCount(), 0);

  emit('agent_settled', {}, idle);

  emit('agent_settled', {}, idle);

  assert.deepEqual(messages, [
    ['/reload-runtime', {expandPromptTemplates: true}],
    [
      {
        customType: 'pi-tool-reload:continue',
        content: 'Resume the task and verify changes.',
        display: false,
      },
      {triggerTurn: true},
    ],
  ]);
});

test('waits for the runtime restart before returning from the command', async t => {
  const {emit, registerTool, registerCommand} = setup(t);

  emit('session_start', {}, {mode: 'tui'});
  const tool = registerTool.mock.calls[0]?.arguments[0];
  await tool.execute('', {}, t.signal);
  emit('agent_settled', {}, idle);
  const [name, command] = registerCommand.mock.calls[0]?.arguments ?? [];

  assert.equal(name, 'reload-runtime');

  const pending = Promise.withResolvers<string>();
  const order: string[] = [];

  const restart = t.mock.fn(async () => {
    const step = await pending.promise;
    order.push(step);
  });

  await command.handler('', {isIdle: () => false, reload: restart});

  assert.equal(restart.mock.callCount(), 0);

  const execute = async (): Promise<void> => {
    await command.handler('', {...idle, reload: restart});
    order.push('handler');
  };

  const finished = execute();

  assert.equal(restart.mock.callCount(), 1);

  pending.resolve('reload');

  await finished;

  assert.deepEqual(order, ['reload', 'handler']);
});

for (const reason of ['abort', 'busy', 'pending', 'new']) {
  test(`abandons a reload request on ${reason}`, async t => {
    const {emit, registerTool, registerCommand, messages} = setup(t);

    emit('session_start', {}, {mode: 'tui'});
    const tool = registerTool.mock.calls[0]?.arguments[0];

    await tool.execute('', {});

    if (reason === 'new') {
      emit('turn_start');
    }

    emit(
      'agent_settled',
      {aborted: reason === 'abort'},
      {isIdle: () => reason !== 'busy', hasPendingMessages: () => reason === 'pending'},
    );

    emit('agent_settled', {}, idle);

    assert.deepEqual(messages, []);
    assert.equal(registerCommand.mock.callCount(), 0);
  });
}

test('ignores unrelated messages', t => {
  const {emit} = setup(t);

  const start = 'before_agent_start';

  assert.equal(emit(start, {messageType: 'user'}), undefined);
  assert.equal(emit(start, {messageType: 'custom', message: {customType: 'other'}}), undefined);
});

test('confirms only the first continuation after reload', t => {
  const {emit} = setup(t);
  const start = 'before_agent_start';
  emit('session_start', {reason: 'reload'}, {mode: 'tui'});
  const continuation = {messageType: 'custom', message: {customType: 'pi-tool-reload:continue'}};

  assert.match(emit(start, continuation)?.message.content ?? '', /detected/u);

  const unconfirmed = {
    message: {
      customType: 'pi-tool-reload:status',
      display: false,
      content: 'Reload not confirmed. Do not retry automatically.',
    },
  };

  assert.deepEqual(emit(start, continuation), unconfirmed);
});

test('does not confirm a continuation on startup', t => {
  const {emit} = setup(t);
  const start = 'before_agent_start';
  const continuation = {messageType: 'custom', message: {customType: 'pi-tool-reload:continue'}};

  const unconfirmed = {
    message: {
      customType: 'pi-tool-reload:status',
      display: false,
      content: 'Reload not confirmed. Do not retry automatically.',
    },
  };

  emit('session_start', {reason: 'startup'}, {mode: 'tui'});

  assert.deepEqual(emit(start, continuation), unconfirmed);
});

test('expires confirmation on a user message', t => {
  const {emit} = setup(t);
  const start = 'before_agent_start';
  const continuation = {messageType: 'custom', message: {customType: 'pi-tool-reload:continue'}};

  const unconfirmed = {
    message: {
      customType: 'pi-tool-reload:status',
      display: false,
      content: 'Reload not confirmed. Do not retry automatically.',
    },
  };

  emit('session_start', {reason: 'reload'}, {mode: 'tui'});

  assert.equal(emit(start, {messageType: 'user'}), undefined);
  assert.deepEqual(emit(start, continuation), unconfirmed);
});

test('delegates calls for other tools', t => {
  const {registerToolRenderer} = setup(t);
  const renderer = registerToolRenderer.mock.calls[0]?.arguments[0];

  assert.equal(
    renderer('other', () => 42),
    42,
  );
});

for (const isError of [false, true]) {
  test(`shows only the ${isError ? 'error' : 'call'} card`, t => {
    const {registerToolRenderer} = setup(t);
    const renderer = registerToolRenderer.mock.calls[0]?.arguments[0];
    const view = renderer('reload');
    const theme = {fg: color, bg: color};

    const ctx = {isError, outputPad: 1};
    const call = view.renderCall({}, theme, ctx).render(60);

    const result = view
      .renderResult({content: [{type: 'image'}, {type: 'text', text: 'failed'}]}, {}, theme, ctx)
      .render(60);

    assert.deepEqual(isError ? call : result, []);
    assert.match((isError ? result : call).join(''), isError ? /failed/u : /reload/u);
  });
}
