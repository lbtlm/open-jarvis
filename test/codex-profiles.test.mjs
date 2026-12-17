import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseToml } from 'smol-toml';
import { defaultModels, recommendedModels, supportedEfforts } from '../src/profiles.mjs';
import { resolveModels, renderRole } from '../src/platforms/codex.mjs';
import { audit, doctor, install, recommend, rollback } from '../src/installer.mjs';

const fresh = {
  controller: { model: 'gpt-6.2-astra', effort: 'high' },
  luna: { model: 'gpt-6-luna', effort: 'medium' },
  simple: { model: 'gpt-6.2-sol', effort: 'high' },
  terra: { model: 'gpt-6.2-sol', effort: 'medium' },
  sol: { model: 'gpt-6.3-astra', effort: 'high' },
  reviewer: { model: 'gpt-6.2-sol', effort: 'high' },
};

test('fresh Codex profiles and packaged templates use the approved GPT-6, GPT-6.2 and GPT-6.3 settings', () => {
  assert.deepEqual(defaultModels, fresh);
  for (const model of ['gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.3-astra']) {
    assert.deepEqual(supportedEfforts(model), ['low', 'medium', 'high', 'xhigh', 'max', 'ultra']);
    for (const effort of ['none', 'minimal']) assert.throws(() => resolveModels({ simple: { model, effort } }), /does not support Codex effort/);
  }
  for (const model of ['gpt-6-luna', 'gpt-6.1-sol', 'gpt-6-astra', 'gpt-6.1-terra', 'gpt-6.3-astra']) assert.ok(recommendedModels.includes(model));
  for (const key of Object.keys(fresh).filter(key => key !== 'controller')) {
    const source = readFileSync(new URL(`../payload/agents/jarvis_${key}.toml`, import.meta.url));
    const template = parseToml(source.toString());
    assert.equal(template.model, fresh[key].model);
    assert.equal(template.model_reasoning_effort, fresh[key].effort);
    if (key === 'reviewer') assert.equal(template.sandbox_mode, 'read-only');
    const chosen = resolveModels({ [key]: { model: 'vendor/user-choice', effort: 'max', fast: true } });
    const rendered = parseToml(renderRole(source, key, chosen).toString());
    assert.equal(rendered.model, 'vendor/user-choice');
    assert.equal(rendered.model_reasoning_effort, 'max');
    assert.equal(rendered.service_tier, 'fast');
  }
});

test('Fresh defaults never migrate saved old models, efforts or speed and explicit upgrades roll back', t => {
  const root = mkdtempSync(join(process.cwd(), '.codex-profiles-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, 'home');
  const saved = {
    controller: { model: 'gpt-6-astra', effort: 'ultra', fast: true },
    luna: { model: 'gpt-6-luna', effort: 'max', fast: false },
    simple: { model: 'gpt-6.1-terra', effort: 'xhigh' },
    terra: { model: 'gpt-6.1-sol', effort: 'medium', fast: false },
    sol: { model: 'gpt-6-sol', effort: 'max', fast: true },
    reviewer: { model: 'vendor/legacy-review', effort: 'minimal' },
  };
  install({ home, models: saved });
  const paths = ['config.toml', ...Object.keys(saved).filter(key => key !== 'controller').map(key => `agents/jarvis_${key}.toml`)];
  const before = paths.map(path => readFileSync(join(home, path)));
  assert.deepEqual(recommend({ home }).models, saved);
  assert.equal(audit({ home }).filesChanged, 0);
  assert.equal(install({ home }).status, 'already-installed');
  assert.deepEqual(paths.map(path => readFileSync(join(home, path))), before);
  const changed = install({ home, models: { simple: { model: 'gpt-6.2-sol', effort: 'high' } } });
  assert.deepEqual(recommend({ home }).models, { ...saved, simple: fresh.simple });
  assert.equal(doctor({ home }).ok, true);
  rollback({ home, manifest: changed.manifest });
  assert.deepEqual(recommend({ home }).models, saved);
  assert.deepEqual(paths.map(path => readFileSync(join(home, path))), before);
});
