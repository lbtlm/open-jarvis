import test from 'node:test';
import assert from 'node:assert/strict';
import { collectChoices } from '../src/wizard.mjs';

test('GPT-6 choices separate model and effort, reject Luna Ultra, and allow explicit model IDs', async () => {
  const answers = [
    '1', 'medium', '',
    '3', 'ultra', 'medium', '',
    '1', 'low', '',
    '1', 'medium', '',
    '4', 'high', '',
    'private/reviewer', 'high', '',
    '', '', 'yes',
  ];
  const result = await collectChoices({ initial: {},
    ask: async () => { assert.ok(answers.length); return answers.shift(); }, write: () => {} });
  assert.equal(result.confirmed, true);
  assert.deepEqual(result.models.luna, {model:'gpt-6-luna', effort:'medium', fast:false});
  assert.deepEqual(result.models.terra, {model:'gpt-6.2-sol', effort:'medium', fast:false});
  assert.deepEqual(result.models.sol, {model:'gpt-6.3-astra', effort:'high', fast:false});
  assert.equal(result.models.reviewer.model, 'private/reviewer');
  assert.equal(answers.length, 0);
});

test('recommendations are editable, existing preferences persist, and invalid answers are retried', async () => {
  const answers = [
    '', '', '',
    '99', 'custom-small', 'wrong', 'low', 'maybe', 'n',
    '', '', '',
    '', '', '',
    '', '', '',
    '', '', '',
    '', '', 'yes',
  ];
  let output = '';
  const result = await collectChoices({
    initial: { controller: { model: 'existing-controller', effort: 'max', fast: true } },
    ask: async () => { assert.ok(answers.length); return answers.shift(); },
    write: text => { output += text; },
  });
  assert.equal(result.confirmed, true);
  assert.deepEqual(result.models.controller, { model: 'existing-controller', effort: 'max', fast: true });
  assert.deepEqual(result.models.luna, { model: 'custom-small', effort: 'low', fast: false });
  assert.equal(result.models.terra.fast, false);
  assert.match(output, /Choose 1–4/);
  assert.equal(answers.length, 0);
});

test('Codex wizard accepts an explicit legacy model without listing it as a recommendation', async () => {
  const answers = [
    '', '', '',
    '', '', '',
    'gpt-6.1-terra', 'none', 'xhigh', '',
    '', '', '',
    '', '', '',
    '', '', '',
    '', '', 'yes',
  ];
  let output = '';
  const result = await collectChoices({ initial: {},
    ask: async () => { assert.ok(answers.length); return answers.shift(); },
    write: text => { output += text; } });
  assert.deepEqual(result.models.simple, { model: 'gpt-6.1-terra', effort: 'xhigh', fast: false });
  assert.doesNotMatch(output, /^\s+\d+\. gpt-6\.1-terra$/m);
  assert.equal(result.confirmed, true);
  assert.equal(answers.length, 0);
});

test('empty final confirmation declines installation', async () => {
  const answers = Array(21).fill('');
  const result = await collectChoices({ initial: {}, ask: async () => answers.shift(), write: () => {} });
  assert.equal(result.confirmed, false);
  assert.equal(result.starter, 'basic');
  assert.deepEqual(result.models.luna, { model: 'gpt-6-luna', effort: 'medium', fast: false });
  assert.deepEqual(result.models.sol, { model: 'gpt-6.3-astra', effort: 'high', fast: false });
  assert.deepEqual(result.models.simple, { model: 'gpt-6.2-sol', effort: 'high', fast: false });
  assert.deepEqual(result.models.terra, { model: 'gpt-6.2-sol', effort: 'medium', fast: false });
});

test('starter prefill can be changed and invalid answers are retried before confirmation', async () => {
  const answers = [...Array(18).fill(''), 'unknown', 'office', '', 'yes'];
  const result = await collectChoices({ initial: {}, initialStarter: 'writing',
    ask: async () => { assert.ok(answers.length); return answers.shift(); }, write: () => {} });
  assert.equal(result.starter, 'office');
  assert.equal(result.confirmed, true);
  assert.equal(answers.length, 0);
});

test('Codex wizard keeps every existing model, effort and Fast choice on empty answers', async () => {
  const initial = {
    controller: { model: 'gpt-6-astra', effort: 'ultra', fast: true },
    luna: { model: 'gpt-6-luna', effort: 'max', fast: false },
    simple: { model: 'gpt-6.1-terra', effort: 'high', fast: true },
    terra: { model: 'gpt-6.1-sol', effort: 'medium', fast: false },
    sol: { model: 'gpt-6-sol', effort: 'xhigh', fast: true },
    reviewer: { model: 'private/reviewer', effort: 'minimal', fast: false },
  };
  const answers = [...Array(20).fill(''), 'yes'];
  const result = await collectChoices({ initial, ask: async () => { assert.ok(answers.length); return answers.shift(); }, write: () => {} });
  assert.deepEqual(result.models, initial);
  assert.equal(result.confirmed, true);
  assert.equal(answers.length, 0);
});

test('Google native wizards accept explicit models without inventing effort or Fast settings', async () => {
  for (const [platform, model] of [['antigravity', 'pro'], ['gemini-cli', 'gemini-2.5-pro']]) {
    const questions = [];
    const answers = [...(platform === 'antigravity' ? ['flash_lite'] : []), model, '', '', '', '', '', '', 'yes'];
    const result = await collectChoices({ initial: {}, platform,
      ask: async question => { questions.push(question); assert.ok(answers.length); return answers.shift(); }, write: () => {} });
    assert.deepEqual(result.models.controller, { model: 'inherit' });
    assert.deepEqual(result.models.luna, { model });
    assert.deepEqual(result.models.simple, { model: 'inherit' });
    assert.equal(questions.some(question => /Effort|Fast mode/.test(question)), false);
    assert.equal(result.confirmed, true);
    assert.equal(answers.length, 0);
  }
});
