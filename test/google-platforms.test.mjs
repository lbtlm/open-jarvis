import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { install, audit, doctor, rollback } from '../src/installer.mjs';
import { seedEmployees, planTask } from '../src/team.mjs';
import { platformAdapter, nativeModels } from '../src/platforms/index.mjs';
import { resolveAssetsHome } from '../src/asset-root.mjs';
import { renderPlanMarkdown } from '../src/experience.mjs';

function fixture(t) {
  const root = mkdtempSync(join(process.cwd(), '.google-platform-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const assetsHome = join(root, 'assets');
  seedEmployees({ assetsHome, apply: true });
  writeFileSync(join(assetsHome, 'employees', 'reviewer.md'), `---\n${JSON.stringify({ name: 'Review specialist', profession: 'Reviewer', keywords: [], skills: [], reviewer: true })}\n---\nRead-only reviewer.\n`);
  return { root, assetsHome };
}

test('Google clients install independent bindings and distinct skills without editing legacy plugins', t => {
  const { root, assetsHome } = fixture(t), userHome = join(root, 'user');
  const ag = { home: join(userHome, '.gemini/config'), platform: 'antigravity', assetsHome };
  const gemini = { home: join(userHome, '.gemini'), platform: 'gemini-cli', assetsHome };
  const plugin = join(ag.home, 'plugins', 'sam-dev-kit', 'rules');
  mkdirSync(plugin, { recursive: true });
  writeFileSync(join(plugin, 'AGENTS.md'), 'Existing user plugin rule');
  for (const options of [ag, gemini]) {
    const adapter = platformAdapter(options.platform);
    const receipt = install(options);
    assert.equal(doctor(options).ok, true);
    assert.equal(install(options).status, 'already-installed');
    const skill = join(options.home, adapter.skillPath('skills/jarvis-orchestrator/SKILL.md'));
    assert.match(readFileSync(skill, 'utf8'), new RegExp(`name: ${adapter.skillName}`));
    assert.equal(existsSync(join(options.home, 'skills/jarvis-orchestrator')), false);
    const entry = readFileSync(join(options.home, adapter.instructions), 'utf8');
    assert.match(entry, new RegExp(`applies only inside ${options.platform}`));
    assert.ok(entry.includes(JSON.stringify(skill)));
    assert.equal(readFileSync(join(plugin, 'AGENTS.md'), 'utf8'), 'Existing user plugin rule');
    const plan = planTask({ ...options, employee: 'general-assistant', difficulty: 'standard', skills: ['jarvis-orchestrator'] });
    assert.equal(plan.status, 'proposed');
    assert.equal(plan.selectedSkills[0].path, skill);
    assert.equal(resolveAssetsHome({ home: join(userHome, '.claude'), platform: 'claude-code', userHome, env: {} }), assetsHome);
    if (options === gemini) {
      rollback({ ...options, manifest: receipt.manifest });
      assert.equal(doctor(ag).ok, true);
      assert.equal(existsSync(join(options.home, 'jarvis-platform.json')), false);
    }
  }
});

test('Antigravity plans native tiers, all workspace modes, builtin and custom types, with restricted reviewer definitions', t => {
  const { root, assetsHome } = fixture(t), options = { home: join(root, 'ag'), platform: 'antigravity', assetsHome };
  install(options);
  const base = { ...options, employee: 'general-assistant', prompt: 'Read src/example.mjs and report findings without edits.' };
  for (const [difficulty, model] of [['micro', 'flash_lite'], ['light', 'flash_lite'], ['standard', 'flash'], ['investigation', 'pro'], ['complex', 'pro']]) {
    const result = planTask({ ...base, difficulty });
    assert.equal(result.requested.model, model);
    assert.equal(result.installed.model, 'inherit');
    assert.equal(result.nativeDispatch.call.arguments.Subagents[0].Model, model);
    assert.equal(result.nativeDispatch.define.arguments.EnableSubagentTools, false);
    assert.ok(result.nativeDispatch.define.arguments.SystemPrompt.includes(result.employee.path));
    assert.equal(result.nativeDispatch.dispatched, false);
  }
  for (const workspace of ['inherit', 'branch', 'share']) for (const typeName of ['self', 'research', 'browser']) {
    const result = planTask({ ...base, difficulty: 'standard', workspace, typeName, model: 'inherit' });
    assert.equal(result.nativeDispatch.call.arguments.Subagents[0].Workspace, workspace);
    assert.equal(result.nativeDispatch.call.arguments.Subagents[0].TypeName, typeName);
    assert.equal(result.nativeDispatch.define, undefined);
    assert.ok(result.nativeDispatch.call.arguments.Subagents[0].Prompt.includes(result.employee.path));
    assert.equal(result.requested.model, 'inherit');
  }
  const review = planTask({ ...base, employee: 'reviewer', difficulty: 'light', typeName: 'custom-review' });
  assert.equal(review.role, 'jarvis-reviewer');
  assert.equal(review.nativeDispatch.define.arguments.Name, 'custom-review');
  for (const field of ['EnableWriteTools', 'EnableMCPTools', 'EnableSubagentTools']) assert.equal(review.nativeDispatch.define.arguments[field], false);
  assert.throws(() => planTask({ ...base, employee: 'reviewer', difficulty: 'complex', typeName: 'self' }), /Reviewer requires a custom definition/);
  assert.throws(() => planTask({ ...base, difficulty: 'standard', workspace: 'auto' }), /Workspace/);
  assert.throws(() => planTask({ ...base, difficulty: 'standard', model: 'gpt-6.2-sol' }), /dynamic Model/);
  assert.throws(() => audit({ ...options, models: { luna: { model: 'flash_lite' } } }), /static agent model/);
  const incomplete = planTask({ ...options, employee: 'general-assistant', difficulty: 'light' });
  assert.equal(incomplete.nativeDispatch.ready, false);
  assert.deepEqual(incomplete.nativeDispatch.requiredInput, ['prompt']);
});

test('Gemini native calls preserve model IDs, reject portable effort/Fast, and restrict reviewer tools', t => {
  const { root, assetsHome } = fixture(t), options = { home: join(root, 'gemini'), platform: 'gemini-cli', assetsHome };
  install({ ...options, models: { simple: { model: 'gemini-user-selected' } } });
  const base = { ...options, employee: 'general-assistant', difficulty: 'standard', prompt: 'Inspect the assigned file.' };
  const planned = planTask(base);
  assert.equal(planned.requested.model, 'gemini-user-selected');
  assert.equal(planned.nativeDispatch.call.tool, 'invoke_agent');
  assert.equal(planned.nativeDispatch.call.arguments.agent_name, 'jarvis-simple');
  assert.equal(planned.nativeDispatch.legacyCall.tool, 'jarvis-simple');
  for (const task of [planned.nativeDispatch.call.arguments.prompt, planned.nativeDispatch.legacyCall.arguments.query]) {
    assert.ok(task.includes(planned.employee.path));
    assert.match(task, /Read this card and follow only the controller's authorized scope/);
    assert.ok(task.endsWith(base.prompt));
  }
  assert.equal(planned.nativeDispatch.legacyCall.arguments.query, planned.nativeDispatch.call.arguments.prompt);
  const other = planTask({ ...base, employee: 'office-assistant' });
  assert.ok(other.nativeDispatch.call.arguments.prompt.includes(other.employee.path));
  assert.equal(other.nativeDispatch.call.arguments.prompt.includes(planned.employee.path), false);
  const reviewer = readFileSync(join(options.home, 'agents/jarvis-reviewer.md'), 'utf8');
  assert.match(reviewer, /tools: \["read_file","grep_search","glob","list_directory"\]/);
  assert.doesNotMatch(reviewer, /permissionMode|readonly:|run_shell_command|mcp_\*/);
  for (const platform of ['antigravity', 'gemini-cli']) {
    assert.throws(() => nativeModels(platformAdapter(platform), { sol: { model: 'pro', effort: 'high' } }), /Unsupported .* effort/);
    assert.throws(() => nativeModels(platformAdapter(platform), { sol: { model: 'pro', fast: true } }), /Fast cannot/);
  }
  assert.throws(() => planTask({ ...base, workspace: 'branch' }), /no Antigravity/);
  assert.throws(() => planTask({ ...base, model: 'other' }), /installation/);
});

test('CLI exposes native dispatch contracts without making model requests', t => {
  const { root, assetsHome } = fixture(t), home = join(root, 'ag');
  install({ home, platform: 'antigravity', assetsHome });
  const result = spawnSync(process.execPath, ['bin/open-jarvis.mjs', 'plan', '--platform', 'antigravity', '--home', home, '--assets-home', assetsHome, '--employee', 'general-assistant', '--difficulty', 'light', '--model', 'flash_lite', '--workspace', 'share', '--type-name', 'research', '--prompt', 'Read the assigned file and report.', '--json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const planned = JSON.parse(result.stdout);
  assert.equal(planned.nativeDispatch.call.tool, 'invoke_subagent');
  assert.equal(planned.nativeDispatch.call.arguments.Subagents[0].Workspace, 'share');
  assert.equal(planned.nativeDispatch.runtimeVerified, false);
  const markdown = renderPlanMarkdown(planned);
  const contract = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(markdown)[1]);
  assert.deepEqual(contract, planned.nativeDispatch);
  assert.match(markdown, /Dispatched: false/);
});
