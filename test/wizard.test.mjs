import test from 'node:test';
import assert from 'node:assert/strict';
import { collectChoices } from '../src/wizard.mjs';

test('GPT-6 choices separate model and effort, reject Luna Ultra, and retain legacy options', async () => {
  const answers = [
    '1', 'medium', '',
    '1', 'medium', '',
    '2', 'low', '',
    '2', 'medium', '',
    '2', 'high', '',
    'gpt-5.6-sol', 'high', '',
    '', '', 'yes',
  ];
  const result = await collectChoices({ initial: {},
    ask: async () => { assert.ok(answers.length); return answers.shift(); }, write: () => {} });
  assert.equal(result.confirmed, true);
  assert.deepEqual(result.models.luna, {model:'gpt-6-luna', effort:'medium', fast:false});
  assert.deepEqual(result.models.terra, {model:'gpt-6.1-sol', effort:'medium', fast:false});
  assert.deepEqual(result.models.sol, {model:'gpt-6.1-sol', effort:'high', fast:false});
  assert.equal(result.models.reviewer.model, 'gpt-5.6-sol');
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

test('Codex wizard offers GPT-6.1 Terra and validates its effort before accepting it', async () => {
  const answers = [
    '', '', '',
    '', '', '',
    '4', 'none', 'xhigh', '',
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
  assert.match(output, /gpt-6\.1-terra/);
  assert.equal(result.confirmed, true);
  assert.equal(answers.length, 0);
});

test('empty final confirmation declines installation', async () => {
  const answers = Array(21).fill('');
  const result = await collectChoices({ initial: {}, ask: async () => answers.shift(), write: () => {} });
  assert.equal(result.confirmed, false);
  assert.equal(result.starter, 'basic');
  assert.deepEqual(result.models.simple, { model: 'gpt-6.1-terra', effort: 'high', fast: false });
  assert.deepEqual(result.models.terra, { model: 'gpt-6.1-sol', effort: 'medium', fast: false });
});

test('starter prefill can be changed and invalid answers are retried before confirmation', async () => {
  const answers = [...Array(18).fill(''), 'unknown', 'office', '', 'yes'];
  const result = await collectChoices({ initial: {}, initialStarter: 'writing',
    ask: async () => { assert.ok(answers.length); return answers.shift(); }, write: () => {} });
  assert.equal(result.starter, 'office');
  assert.equal(result.confirmed, true);
  assert.equal(answers.length, 0);
});
