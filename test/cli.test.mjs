import test from 'node:test';
import assert from 'node:assert/strict';
import { realpathSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parse } from 'smol-toml';
import { install as installApi, recommend } from '../src/installer.mjs';

const cli = fileURLToPath(new URL('../bin/open-jarvis.mjs', import.meta.url));
function fixture(t) {
  const path = mkdtempSync(join(realpathSync(tmpdir()), 'open-jarvis-cli-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
function run(home, ...args) {
  const homeIndex = args.lastIndexOf('--home');
  const targetHome = homeIndex < 0 ? home : args[homeIndex + 1];
  return spawnSync(process.execPath, [cli, ...args], {
    env: { ...process.env, CODEX_HOME: home, JARVIS_HOME: join(targetHome, 'jarvis') }, encoding: 'utf8', timeout: 20000,
  });
}
function json(result) {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}

test('CLI fixture homes keep independent assets despite an inherited personal library', t => {
  const root = fixture(t), unrelated = join(root, 'personal-library');
  mkdirSync(unrelated);
  writeFileSync(join(unrelated, 'preferences.md'), 'Preserve this unrelated personal library.');
  const original = process.env.JARVIS_HOME;
  try {
    process.env.JARVIS_HOME = unrelated;
    const first = join(root, 'first'), second = join(root, 'second'), untouched = join(root, 'unused-env-home');
    json(run(first, 'install', '--yes', '--starter', 'writing', '--json'));
    json(run(untouched, 'install', '--home', second, '--yes', '--starter', 'sales', '--json'));
    assert.deepEqual(readdirSync(join(first, 'jarvis/employees')), ['writing-assistant.md']);
    assert.deepEqual(readdirSync(join(second, 'jarvis/employees')), ['sales-assistant.md']);
    assert.equal(existsSync(untouched), false);
    assert.deepEqual(readdirSync(unrelated), ['preferences.md']);
    assert.equal(readFileSync(join(unrelated, 'preferences.md'), 'utf8'), 'Preserve this unrelated personal library.');
  } finally {
    if (original === undefined) delete process.env.JARVIS_HOME;
    else process.env.JARVIS_HOME = original;
  }
});

test('plan-only effort overrides distinguish installed settings and leave configuration untouched', t => {
  const home = fixture(t);
  installApi({ home });
  json(run(home, 'employees', '--init', '--yes', '--json'));
  const paths = [join(home, 'config.toml'), join(home, 'agents/jarvis_luna.toml')];
  const before = paths.map(path => readFileSync(path));
  const args = ['plan', '--employee', 'office-assistant', '--difficulty', 'micro'];
  const inherited = json(run(home, ...args, '--json'));
  assert.equal(inherited.requested.effort, 'medium');
  assert.deepEqual(inherited.requested, inherited.installed);
  const plan = json(run(home, ...args, '--effort', 'high', '--json'));
  assert.equal(plan.employee.id, inherited.employee.id);
  assert.equal(plan.installed.effort, 'medium');
  assert.equal(plan.requested.effort, 'high');
  assert.equal(plan.compatibilityBindingRequired, true);
  assert.equal(plan.runtimeVerified, false);
  assert.equal(plan.dispatched, false);
  const markdown = run(home, ...args, '--effort', 'high', '--format', 'markdown');
  assert.equal(markdown.status, 0, markdown.stderr);
  assert.match(markdown.stdout, /Installed effort: medium/);
  assert.match(markdown.stdout, /Requested effort: high/);
  assert.match(markdown.stdout, /compatible explicit binding/);
  for (const effort of ['', 'invalid', 'none', 'minimal']) {
    const rejected = run(home, ...args, `--effort=${effort}`, '--json');
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, /does not support Codex effort/);
  }
  for (const command of ['audit', 'install', 'doctor', 'employees', 'export', 'import', 'rollback']) {
    const rejected = run(home, command, '--effort', 'low', '--json', ...(command === 'rollback' ? ['--manifest', 'unused'] : []));
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, new RegExp(`--effort is not valid for ${command}`));
  }
  assert.deepEqual(paths.map(path => readFileSync(path)), before);
});

test('explicit legacy receipts preserve CLI and wizard preferences with partial overrides', t => {
  const root = fixture(t), home = join(root, 'home');
  const models = {
    luna: { model: 'gpt-5.6-luna', effort: 'low', fast: true },
    terra: { model: 'gpt-5.6-terra', effort: 'high', fast: false },
  };
  const installed = installApi({ home, models });
  const saved = join(root, 'saved-receipt');
  renameSync(dirname(installed.manifest), saved);
  const manifest = join(saved, 'manifest.json');
  const before = readFileSync(join(home, 'agents/jarvis_luna.toml'));
  const options = { home, previousManifests: [manifest] };
  const prefill = recommend(options).models;
  for (const role of Object.keys(models)) assert.deepEqual(prefill[role], models[role]);
  const preview = json(run(home, 'audit', '--previous-manifest', manifest, '--json'));
  assert.equal(preview.filesChanged, 0);
  for (const role of Object.keys(models)) assert.deepEqual(preview.models[role], models[role]);
  assert.equal(json(run(home, 'install', '--yes', '--previous-manifest', manifest, '--json')).status, 'already-installed');
  assert.deepEqual(readFileSync(join(home, 'agents/jarvis_luna.toml')), before);
  const overrides = join(root, 'overrides.json');
  writeFileSync(overrides, JSON.stringify({ luna: { effort: 'medium' } }));
  const upgrade = json(run(home, 'install', '--yes', '--previous-manifest', manifest, '--models', overrides, '--json'));
  assert.equal(upgrade.status, 'installed');
  const choices = recommend({ home }).models;
  assert.deepEqual(choices.luna, { ...models.luna, effort: 'medium' });
  assert.deepEqual(choices.terra, models.terra);
  assert.equal(json(run(home, 'doctor', '--json')).ok, true);
  assert.equal(json(run(home, 'rollback', '--manifest', upgrade.manifest, '--json')).status, 'rolled-back');
  assert.deepEqual(readFileSync(join(home, 'agents/jarvis_luna.toml')), before);
});

test('provider-qualified installed model preferences survive portable CLI activation', t => {
  const root = fixture(t), source = join(root, 'source'), target = join(root, 'target');
  const selection = { model: 'example/luna-private', effort: 'low', fast: true };
  installApi({ home: source, models: { luna: selection } });
  const bundle = join(root, 'team.gz');
  assert.equal(json(run(source, 'export', '--out', bundle, '--json')).status, 'exported');
  assert.equal(json(run(target, 'import', '--from', bundle, '--yes', '--json')).status, 'imported');
  assert.equal(json(run(target, 'install', '--models', join(target, 'jarvis/models.json'), '--yes', '--json')).status, 'installed');
  assert.deepEqual(recommend({ home: target }).models.luna, selection);
  assert.equal(json(run(target, 'doctor', '--json')).ok, true);
});

test('help, version and invalid arguments never install', t => {
  const home = join(fixture(t), 'absent');
  assert.match(run(home).stdout, /Usage: open-jarvis/);
  assert.match(run(home, '--help').stdout, /Open Jarvis/);
  assert.match(run(home, '--help').stdout, /rollback/);
  assert.equal(run(home, '--version').stdout.trim(), JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  assert.equal(run(home, 'install', '--typo').status, 1);
  assert.equal(run(home, 'rollback', '--json').status, 1);
  assert.equal(run(home, 'install', 'extra').status, 1);
  assert.equal(existsSync(home), false);
});

test('public package metadata and executable use Open Jarvis', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
  assert.equal(pkg.name, 'open-jarvis');
  assert.deepEqual(pkg.bin, { 'open-jarvis': 'bin/open-jarvis.mjs' });
  assert.equal(pkg.repository.url, 'git+https://github.com/lbtlm/open-jarvis.git');
  assert.equal(lock.name, pkg.name);
  assert.equal(lock.packages[''].name, pkg.name);
  assert.deepEqual(lock.packages[''].bin, pkg.bin);
});

test('supplied smoke tarballs reject mismatched metadata before installation', t => {
  const root = fixture(t);
  const packageRoot = join(root, 'package');
  mkdirSync(packageRoot);
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const tarball = join(root, 'fixture.tgz');
  const smoke = fileURLToPath(new URL('../scripts/smoke-package.mjs', import.meta.url));
  const invoke = () => spawnSync(process.execPath, [smoke], {
    env: { ...process.env, OPEN_JARVIS_TARBALL: tarball }, encoding: 'utf8', timeout: 20000,
  });
  const pack = () => {
    const result = spawnSync('tar', ['-czf', tarball, '-C', root, 'package'], { encoding: 'utf8', timeout: 10000 });
    assert.equal(result.status, 0, result.stderr);
  };
  writeFileSync(join(packageRoot, 'package.json'), JSON.stringify({ ...pkg, name: 'wrong-package' }));
  pack();
  const wrongName = invoke();
  assert.equal(wrongName.status, 1);
  assert.match(wrongName.stderr, /wrong-package/);
  writeFileSync(join(packageRoot, 'package.json'), JSON.stringify({ ...pkg, version: '999.0.0' }));
  pack();
  const wrongVersion = invoke();
  assert.equal(wrongVersion.status, 1);
  assert.match(wrongVersion.stderr, /999\.0\.0/);
});

test('CODEX_HOME install, idempotence and rollback preserve original user settings', t => {
  const home = fixture(t);
  const original = '# user settings\nmodel_reasoning_effort = "ultra"\napproval_policy = "on-request"\n';
  writeFileSync(join(home, 'config.toml'), original);
  const preview = json(run(home, 'audit', '--json'));
  assert.ok(preview.status);
  assert.equal(preview.models.controller.effort, 'ultra');
  assert.equal(Object.hasOwn(preview.models.controller, 'fast'), false);
  assert.equal(readFileSync(join(home, 'config.toml'), 'utf8'), original);
  assert.equal(existsSync(join(home, 'jarvis-state')), false);
  const result = json(run(home, 'install', '--yes', '--json'));
  assert.equal(result.status, 'installed');
  assert.ok(result.manifest);
  assert.equal(JSON.parse(readFileSync(result.manifest, 'utf8')).package, 'codex-jarvis');
  assert.equal(readdirSync(join(home, 'jarvis', 'employees')).length, 4);
  const config = parse(readFileSync(join(home, 'config.toml'), 'utf8'));
  assert.equal(config.model, 'gpt-6.2-astra');
  assert.equal(config.model_reasoning_effort, 'ultra');
  assert.equal(config.approval_policy, 'on-request');
  assert.equal(config.agents.default_subagent_model, 'gpt-6.2-sol');
  assert.equal(config.agents.default_subagent_reasoning_effort, 'medium');
  assert.equal(json(run(home, 'install', '--yes', '--json')).status, 'already-installed');
  assert.equal(json(run(home, 'doctor', '--json')).ok, true);
  json(run(home, 'rollback', '--manifest', result.manifest, '--json'));
  assert.equal(readFileSync(join(home, 'config.toml'), 'utf8'), original);
  assert.equal(existsSync(join(home, 'agents', 'jarvis_terra.toml')), false);
});

test('starter CLI validation rejects errors before any install writes', t => {
  const home = join(fixture(t), 'absent');
  for (const args of [
    ['install', '--yes', '--starter', 'unknown'], ['install', '--yes', '--starter', 'development'], ['install', '--yes', '--starter', 'video'], ['audit', '--starter', 'none'],
    ['employees', '--starter', 'writing'], ['plan', '--starter', 'none'],
  ]) {
    assert.equal(run(home, ...args, '--json').status, 1);
    assert.equal(existsSync(home), false);
  }
});

test('install and employees init select starters and rollback retains user-owned cards', t => {
  const home = fixture(t);
  const result = json(run(home, 'install', '--yes', '--starter', 'writing', '--json'));
  const root = join(home, 'jarvis', 'employees');
  assert.deepEqual(readdirSync(root), ['writing-assistant.md']);
  json(run(home, 'rollback', '--manifest', result.manifest, '--json'));
  assert.equal(existsSync(join(root, 'writing-assistant.md')), true);
  json(run(home, 'employees', '--init', '--starter', 'office', '--yes', '--json'));
  assert.deepEqual(readdirSync(root).sort(), ['office-assistant.md', 'writing-assistant.md']);
  const compatibility = json(run(home, 'employees', '--init', '--json'));
  assert.equal(compatibility.starter, 'basic');
  assert.equal(compatibility.candidates.length, 2);
  const noneHome = join(fixture(t), 'absent');
  json(run(noneHome, 'employees', '--init', '--starter', 'none', '--yes', '--json'));
  assert.equal(existsSync(noneHome), false);
});

test('interactive starter prefill applies only after final confirmation', t => {
  const home = join(fixture(t), 'accepted');
  const result = spawnSync(process.execPath, [cli, 'install', '--interactive', '--starter', 'sales', '--home', home, '--assets-home', join(home, 'jarvis')], {
    input: '\n'.repeat(20) + 'yes\n', encoding: 'utf8', timeout: 20000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readdirSync(join(home, 'jarvis', 'employees')), ['sales-assistant.md']);
  const cancelled = join(fixture(t), 'cancelled');
  const cancel = spawnSync(process.execPath, [cli, 'install', '--interactive', '--starter', 'writing', '--home', cancelled, '--assets-home', join(cancelled, 'jarvis')], {
    input: '\n'.repeat(21), encoding: 'utf8', timeout: 20000,
  });
  assert.equal(cancel.status, 0, cancel.stderr);
  assert.equal(existsSync(cancelled), false);
});

test('invalid employee destination fails preflight before configuration changes', t => {
  const home = fixture(t);
  mkdirSync(join(home, 'jarvis'));
  writeFileSync(join(home, 'jarvis', 'employees'), 'User file');
  assert.equal(run(home, 'install', '--yes', '--starter', 'basic', '--json').status, 1);
  assert.equal(existsSync(join(home, 'config.toml')), false);
  assert.equal(existsSync(join(home, 'jarvis-state')), false);
});

test('post-install seed failure reports partial status and the successful installation manifest', t => {
  const root = fixture(t);
  const home = join(root, 'home');
  const hook = join(root, 'seed-failure.cjs');
  writeFileSync(hook, `const fs = require('node:fs');
const original = fs.writeFileSync;
fs.writeFileSync = function(path, ...args) {
  if (String(path).endsWith('office-assistant.md')) throw new Error('Synthetic seed failure');
  return original.call(this, path, ...args);
};
require('node:module').syncBuiltinESMExports();
`);
  const result = spawnSync(process.execPath, ['--require', hook, cli, 'install', '--yes', '--starter', 'basic', '--home', home, '--assets-home', join(home, 'jarvis'), '--json'], {
    encoding: 'utf8', timeout: 20000,
  });
  assert.equal(result.status, 1, result.stderr);
  const partial = JSON.parse(result.stdout);
  assert.equal(partial.status, 'partial');
  assert.equal(partial.installation.status, 'installed');
  assert.equal(existsSync(partial.manifest), true);
  assert.equal(existsSync(join(home, 'config.toml')), true);
  assert.deepEqual(readdirSync(join(home, 'jarvis', 'employees')), []);
  const repeat = spawnSync(process.execPath, ['--require', hook, cli, 'install', '--yes', '--starter', 'basic', '--home', home, '--assets-home', join(home, 'jarvis'), '--json'], {
    encoding: 'utf8', timeout: 20000,
  });
  assert.equal(repeat.status, 1, repeat.stderr);
  const repeatedPartial = JSON.parse(repeat.stdout);
  assert.equal(repeatedPartial.installation.status, 'already-installed');
  assert.equal(repeatedPartial.manifest, null);
  assert.match(repeatedPartial.message, /no new installation backup/);
});

test('CLI plan allows temporary local skills and blocks unavailable ones without changing cards', t => {
  const home = fixture(t);
  json(run(home, 'install', '--yes', '--starter', 'writing', '--json'));
  const card = join(home, 'jarvis', 'employees', 'writing-assistant.md');
  const before = readFileSync(card);
  const skill = join(home, 'skills', 'task-local-skill');
  mkdirSync(skill, { recursive: true });
  writeFileSync(join(skill, 'SKILL.md'), '# Explicit task skill');
  const plan = json(run(home, 'plan', '--employee', 'writing-assistant', '--difficulty', 'standard', '--skill', 'task-local-skill', '--json'));
  assert.equal(plan.selectedSkills[0].source, 'task-override');
  assert.equal(plan.selectedSkills[0].loaded, false);
  assert.equal(plan.dispatched, false);
  assert.equal(plan.runtimeVerified, false);
  const result = run(home, 'plan', '--employee', 'writing-assistant', '--difficulty', 'standard', '--skill', 'not-installed', '--json');
  assert.equal(result.status, 1);
  assert.equal(JSON.parse(result.stdout).status, 'blocked');
  assert.deepEqual(readFileSync(card), before);
});

test('CLI preserves inherited role Fast settings from an existing v2 installation', t => {
  const home = fixture(t);
  const installed = installApi({ home, models: { controller: { fast: false } } });
  const manifest = JSON.parse(readFileSync(installed.manifest, 'utf8'));
  assert.equal(manifest.settings.models.controller.fast, false);
  for (const key of ['luna', 'terra', 'sol', 'reviewer']) {
    assert.equal(Object.hasOwn(manifest.settings.models[key], 'fast'), false);
  }
  const rolePath = join(home, 'agents', 'jarvis_luna.toml');
  const roleBefore = readFileSync(rolePath);
  assert.equal(parse(roleBefore.toString('utf8')).service_tier, undefined);

  const preview = json(run(home, 'audit', '--json'));
  assert.equal(preview.filesChanged, 0);
  assert.equal(preview.models.controller.fast, false);
  for (const key of ['luna', 'terra', 'sol', 'reviewer']) {
    assert.equal(Object.hasOwn(preview.models[key], 'fast'), false);
  }
  assert.equal(json(run(home, 'install', '--yes', '--json')).status, 'already-installed');
  assert.deepEqual(readFileSync(rolePath), roleBefore);
});

test('explicit home wins over environment; custom models and High remain independently configurable', t => {
  const outer = fixture(t);
  const home = join(outer, 'selected');
  const untouched = join(outer, 'not-selected');
  const mappings = join(outer, 'models.json');
  writeFileSync(mappings, JSON.stringify({ luna: { model: 'example-small', effort: 'low' } }));
  json(run(untouched, 'install', '--yes', '--home', home, '--models', mappings, '--controller-effort', 'high', '--json'));
  assert.equal(existsSync(untouched), false);
  const role = parse(readFileSync(join(home, 'agents', 'jarvis_luna.toml'), 'utf8'));
  assert.equal(role.model, 'example-small');
  assert.equal(role.model_reasoning_effort, 'low');
  assert.equal(json(run(untouched, 'doctor', '--home', home, '--json')).ok, true);
  assert.equal(run(home, 'install', '--yes', '--controller-effort', 'magic', '--json').status, 1);
});

test('malformed config or JSON errors do not print source content', t => {
  const home = fixture(t);
  const secret = 'SYNTHETIC_PRIVATE_VALUE_DO_NOT_PRINT';
  writeFileSync(join(home, 'config.toml'), `private_token = "${secret}\n`);
  const badToml = run(home, 'audit', '--json');
  assert.equal(badToml.status, 1);
  assert.ok(!`${badToml.stdout}${badToml.stderr}`.includes(secret));
  const file = join(home, 'bad.json');
  writeFileSync(file, `{ "luna": ${secret} }`);
  const badJson = run(home, 'install', '--yes', '--models', file, '--json');
  assert.equal(badJson.status, 1);
  assert.ok(!`${badJson.stdout}${badJson.stderr}`.includes(secret));
  assert.equal(existsSync(join(home, 'jarvis-state')), false);
});

test('doctor reports missing or modified installation as unhealthy without repairing it', t => {
  const home = fixture(t);
  assert.equal(run(home, 'doctor', '--json').status, 1);
  json(run(home, 'install', '--yes', '--json'));
  const role = join(home, 'agents', 'jarvis_terra.toml');
  writeFileSync(role, '# deliberately removed role\n');
  assert.equal(run(home, 'doctor', '--json').status, 1);
  assert.equal(readFileSync(role, 'utf8'), '# deliberately removed role\n');
});

test('noninteractive installs require an explicit choice; Fast flag renders a real preference', t => {
  const home = join(fixture(t), 'home');
  assert.equal(run(home, 'install', '--json').status, 1);
  assert.equal(existsSync(home), false);
  const fresh = json(run(home, 'audit', '--json'));
  assert.ok(Object.values(fresh.models).every(role => role.fast === false));
  assert.equal(existsSync(home), false);
  json(run(home, 'install', '--yes', '--fast', 'on', '--json'));
  let config = parse(readFileSync(join(home, 'config.toml'), 'utf8'));
  assert.equal(config.service_tier, 'fast');
  assert.equal(config.features.fast_mode, true);
  json(run(home, 'install', '--yes', '--fast', 'off', '--json'));
  config = parse(readFileSync(join(home, 'config.toml'), 'utf8'));
  assert.equal(config.service_tier, 'default');
});

test('wizard choices reach controller and role TOML; cancellation and EOF do not write', t => {
  const root = fixture(t);
  const home = join(root, 'accepted');
  const answers = [
    'custom-controller', 'ultra', 'y',
    '1', 'low', 'n',
    '2', 'low', 'n',
    '', '', 'n',
    '', '', 'y',
    '', '', 'n',
    '', '', 'y',
  ].join('\n') + '\n';
  const result = spawnSync(process.execPath, [cli, 'install', '--interactive', '--home', home, '--assets-home', join(home, 'jarvis')], {
    input: answers, encoding: 'utf8', timeout: 20000,
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const config = parse(readFileSync(join(home, 'config.toml'), 'utf8'));
  assert.equal(config.model, 'custom-controller');
  assert.equal(config.model_reasoning_effort, 'ultra');
  assert.equal(config.service_tier, 'fast');
  const luna = parse(readFileSync(join(home, 'agents', 'jarvis_luna.toml'), 'utf8'));
  const sol = parse(readFileSync(join(home, 'agents', 'jarvis_sol.toml'), 'utf8'));
  assert.equal(luna.model_reasoning_effort, 'low');
  assert.equal(luna.service_tier, 'default');
  assert.equal(sol.service_tier, 'fast');
  assert.equal(sol.features.fast_mode, true);
  const cancelled = join(root, 'cancelled');
  const cancel = spawnSync(process.execPath, [cli, 'install', '--interactive', '--home', cancelled, '--assets-home', join(cancelled, 'jarvis')], {
    input: '\n'.repeat(21), encoding: 'utf8', timeout: 20000,
  });
  assert.equal(cancel.status, 0, cancel.stderr);
  assert.equal(existsSync(cancelled), false);
  const eof = spawnSync(process.execPath, [cli, 'install', '--interactive', '--home', cancelled, '--assets-home', join(cancelled, 'jarvis')], {
    input: '', encoding: 'utf8', timeout: 20000,
  });
  assert.equal(eof.status, 1);
  assert.equal(existsSync(cancelled), false);
});


test('default installation seeds basic cards on each platform and preserves existing cards', t => {
  const root = fixture(t);
  for (const platform of ['codex', 'workbuddy', 'claude-code', 'cursor']) {
    const home = join(root, platform), assets = join(home, 'jarvis'), cards = join(assets, 'employees');
    const args = ['install', '--platform', platform, '--home', home, '--assets-home', assets, '--yes', '--json'];
    const first = json(run(home, ...args));
    assert.equal(first.employees.created.length, 4);
    const office = join(cards, 'office-assistant.md'), legacy = join(cards, 'atlas-backend.md');
    writeFileSync(office, 'personal revision'); writeFileSync(legacy, 'legacy employee');
    rmSync(join(cards, 'sales-assistant.md'));
    const repeat = json(run(home, ...args));
    assert.equal(repeat.employees.created.length, 1);
    assert.equal(readFileSync(office, 'utf8'), 'personal revision');
    assert.equal(readFileSync(legacy, 'utf8'), 'legacy employee');
    assert.equal(readdirSync(cards).length, 5);
    const noneHome = join(root, platform + '-none');
    json(run(noneHome, 'install', '--platform', platform, '--home', noneHome, '--assets-home', join(noneHome, 'jarvis'), '--starter', 'none', '--yes', '--json'));
    assert.equal(existsSync(join(noneHome, 'jarvis', 'employees')), false);
  }
});

test('interactive install defaults to basic', t => {
  const home = join(fixture(t), 'wizard');
  const result = spawnSync(process.execPath, [cli, 'install', '--interactive', '--home', home, '--assets-home', join(home, 'jarvis')], {
    input: '\n'.repeat(20) + 'yes\n', encoding: 'utf8', timeout: 20000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Starter: basic/);
  assert.equal(readdirSync(join(home, 'jarvis', 'employees')).length, 4);
});

 test('direct install API defaults to basic and respects explicit none', t => {
  const root = fixture(t), home = join(root, 'api'), assetsHome = join(home, 'jarvis');
  assert.equal(installApi({ home, assetsHome }).employees.created.length, 4);
  const card = join(assetsHome, 'employees/office-assistant.md');
  writeFileSync(card, 'personal API card');
  assert.equal(installApi({ home, assetsHome }).employees.created.length, 0);
  assert.equal(readFileSync(card, 'utf8'), 'personal API card');
  const none = join(root, 'none');
  assert.equal(installApi({ home: none, assetsHome: join(none, 'jarvis'), starter: 'none' }).employees.created.length, 0);
  assert.equal(existsSync(join(none, 'jarvis/employees')), false);
});
