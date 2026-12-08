import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { audit, install, doctor, rollback } from '../src/installer.mjs';

function fixture(t) {
  const root = mkdtempSync(join(process.cwd(), '.installer-rebind-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { root, home: join(root, 'home'), assetsHome: join(root, 'original-assets') };
}

test('asset rebind preserves external instruction bytes only with a receipt-owned intact old binding and recognized block', t => {
  const options = fixture(t);
  install(options);
  const entry = join(options.home, 'AGENTS.md');
  const before = `User preface\r\n\r\n${readFileSync(entry, 'utf8')}\r\n<!-- skill-dock card -->\r\nSam's current card\r\n`;
  writeFileSync(entry, before);
  const next = { ...options, assetsHome: join(options.root, 'new-assets') };
  assert.ok(audit(next).files.some(file => file.path === 'AGENTS.md' && file.willChange));
  const receipt = install(next);
  const after = readFileSync(entry, 'utf8');
  assert.equal(after, before.replace(JSON.stringify(options.assetsHome), JSON.stringify(next.assetsHome)));
  assert.equal(doctor(next).ok, true);
  assert.equal(install(next).status, 'already-installed');
  rollback({ ...next, manifest: receipt.manifest });
  assert.equal(readFileSync(entry, 'utf8'), before);
  assert.equal(JSON.parse(readFileSync(join(options.home, 'jarvis-platform.json'))).assetsHome, options.assetsHome);
});

test('asset rebind rejects modified Jarvis blocks and modified or unowned old bindings', t => {
  for (const mutation of ['block', 'binding', 'unowned-binding']) {
    const options = fixture(t), installed = install(options);
    const entry = join(options.home, 'AGENTS.md');
    let text = readFileSync(entry, 'utf8');
    if (mutation === 'block') text = text.replace('## Jarvis 通用协作', '## Unrecognized Jarvis contract');
    writeFileSync(entry, `${text}\r\nCurrent external card\r\n`);
    if (mutation === 'binding') writeFileSync(join(options.home, 'jarvis-platform.json'), '{}');
    if (mutation === 'unowned-binding') {
      const manifest = JSON.parse(readFileSync(installed.manifest));
      manifest.ownedFiles = manifest.ownedFiles.filter(file => file.path !== 'jarvis-platform.json');
      writeFileSync(installed.manifest, JSON.stringify(manifest));
    }
    const before = readFileSync(entry);
    assert.throws(() => audit({ ...options, assetsHome: join(options.root, 'new-assets') }), /Modified aggregate file needs manual merge/);
    assert.deepEqual(readFileSync(entry), before);
  }
});
