import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import {
  BAR_CARDS,
  DEFAULT_BAR_HIDDEN,
  CONTEXT_CHIP_MODES,
  PreferencesStore,
  validateBarOrder,
  validateBarHidden,
  validateContextChipMode,
} from '../../../compat/preferences.mjs';

const require = createRequire(import.meta.url);
const createDashboardI18n = require('../../../compat/i18n.cjs');

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'pulse-bar-prefs-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, 'preferences.json');
  return { file, store: new PreferencesStore({ file }) };
}

test('PreferencesStore omits bar preferences by default and persists valid barOrder, barHidden, and contextChipMode', async t => {
  const { file, store } = await fixture(t);
  const initial = await store.get();
  assert.equal(Object.hasOwn(initial, 'barOrder'), false);
  assert.equal(Object.hasOwn(initial, 'barHidden'), false);
  assert.equal(Object.hasOwn(initial, 'contextChipMode'), false);

  await store.set({
    barOrder: ['context', 'quota', 'speed', 'cache', 'compaction'],
    barHidden: ['cache'],
    contextChipMode: 'label',
  });
  const reloaded = await new PreferencesStore({ file }).get();
  assert.deepEqual(reloaded.barOrder, ['context', 'quota', 'speed', 'cache', 'compaction']);
  assert.deepEqual(reloaded.barHidden, ['cache']);
  assert.equal(reloaded.contextChipMode, 'label');

  // Unrelated updates preserve bar preferences
  await store.set({ language: 'zh-CN' });
  const afterLang = await new PreferencesStore({ file }).get();
  assert.equal(afterLang.language, 'zh-CN');
  assert.deepEqual(afterLang.barOrder, ['context', 'quota', 'speed', 'cache', 'compaction']);
  assert.deepEqual(afterLang.barHidden, ['cache']);
  assert.equal(afterLang.contextChipMode, 'label');

  // Disk stays readable by releases that only know the four original chips
  await store.set({ barOrder: ['context', 'compaction', 'quota', 'speed', 'cache'], barHidden: ['cache'] });
  const disk = JSON.parse(await readFile(file, 'utf8'));
  assert.deepEqual(disk.barOrder, ['context', 'quota', 'speed', 'cache']);
  assert.deepEqual(disk.barHidden, ['cache']);
  assert.deepEqual(disk.barCompaction, { at: 1, shown: true });
  const roundTrip = await new PreferencesStore({ file }).get();
  assert.deepEqual(roundTrip.barOrder, ['context', 'compaction', 'quota', 'speed', 'cache']);
  assert.deepEqual(roundTrip.barHidden, ['cache']);

  // Legacy 4-chip barOrder migrates cleanly on read while keeping compaction opt-in hidden
  await writeFile(file, JSON.stringify({
    schema: 1,
    language: 'zh-CN',
    barOrder: ['context', 'quota', 'speed', 'cache'],
    barHidden: ['cache'],
    revision: 5,
  }));
  const migrated = await new PreferencesStore({ file }).get();
  assert.deepEqual(migrated.barOrder, ['context', 'quota', 'speed', 'cache', 'compaction']);
  assert.deepEqual(migrated.barHidden, ['cache', 'compaction']);

  // Reject invalid barOrder (wrong length, duplicate, unknown key)
  for (const badOrder of [
    ['speed', 'cache'],
    ['speed', 'speed', 'quota', 'context', 'compaction'],
    ['speed', 'cache', 'quota', 'context', 'unknown'],
    'speed,cache,quota,context,compaction',
  ]) {
    assert.throws(() => validateBarOrder(badOrder));
    await assert.rejects(store.set({ barOrder: badOrder }));
  }

  // Reject invalid barHidden (including hiding all 5 chips)
  for (const badHidden of [
    ['speed', 'cache', 'quota', 'context', 'compaction'],
    ['speed', 'speed'],
    ['unknown'],
    'cache',
  ]) {
    assert.throws(() => validateBarHidden(badHidden));
    await assert.rejects(store.set({ barHidden: badHidden }));
  }

  // Reject invalid contextChipMode
  for (const badMode of ['steps', '', null, 123]) {
    assert.throws(() => validateContextChipMode(badMode));
    await assert.rejects(store.set({ contextChipMode: badMode }));
  }

  // Corrupt stored values degrade gracefully without breaking store.get()
  await writeFile(file, JSON.stringify({
    schema: 1,
    language: 'en',
    barOrder: ['speed'],
    barHidden: ['speed', 'cache', 'quota', 'context', 'compaction'],
    contextChipMode: 'bogus',
    revision: 9,
  }));
  const recovered = await store.get();
  assert.equal(recovered.language, 'en');
  assert.equal(Object.hasOwn(recovered, 'barOrder'), false);
  assert.equal(Object.hasOwn(recovered, 'barHidden'), false);
  assert.equal(Object.hasOwn(recovered, 'contextChipMode'), false);
  assert.deepEqual(BAR_CARDS, ['speed', 'cache', 'quota', 'context', 'compaction']);
  assert.deepEqual(DEFAULT_BAR_HIDDEN, ['compaction']);
  assert.deepEqual(CONTEXT_CHIP_MODES, ['rounds', 'label', 'compact']);
});

test('runtime bridges allow barOrder, barHidden, and contextChipMode', async () => {
  for (const rel of ['../../../compat/ipc-host.cjs', '../../../compat/runtime-ui.mjs']) {
    const src = await readFile(new URL(rel, import.meta.url), 'utf8');
    for (const key of ['barOrder', 'barHidden', 'contextChipMode']) {
      assert.ok(src.includes(`'${key}'`), `${rel} should whitelist ${key}`);
    }
  }
});

test('i18n exposes trilingual bar customization copy and connectBarPreferences handles sync, guard, and reset', async () => {
  const keys = [
    'barCustomize', 'barCustomizeTitle', 'barReset', 'barContextChipMode',
    'barContextModeRounds', 'barContextModeLabel', 'barContextModeCompact',
    'barOrderLabel', 'barKeepOneHint', 'barSaveFailed', 'barMoveUp', 'barMoveDown',
    'barChipSpeed', 'barChipCache', 'barChipQuota', 'barChipContext', 'barChipCompaction',
    'compactionCardNone', 'compactionOpenContext', 'barFooterMigrated',
  ];
  for (const locale of ['en', 'zh-CN', 'zh-TW']) {
    const i18n = createDashboardI18n(locale);
    for (const k of keys) {
      assert.notEqual(i18n.t(k), k, `${locale} missing translation for ${k}`);
      assert.ok(i18n.t(k).length > 0);
    }
  }

  let rev = 10;
  let shouldFail = false;
  let cached = null;
  let changes = 0;
  const ctrl = createDashboardI18n('zh-CN').connectBarPreferences({
    initial: null,
    cache: v => { cached = v; },
    write: async input => {
      await new Promise(r => setTimeout(r, 2));
      if (shouldFail) throw new Error('write failed');
      return { language: 'zh-CN', ...input, revision: ++rev };
    },
    changed: () => { changes++; },
  });

  assert.deepEqual(ctrl.order, ['speed', 'cache', 'quota', 'context', 'compaction']);
  assert.deepEqual(ctrl.hidden, ['compaction']);
  assert.equal(ctrl.contextChipMode, 'rounds');

  // Guard: refusing to hide all 5 chips
  await ctrl.update({ barHidden: ['speed', 'cache', 'quota', 'context', 'compaction'] });
  assert.deepEqual(ctrl.hidden, ['compaction']);

  // Valid update (including enabling compaction chip)
  await ctrl.update({ barOrder: ['context', 'compaction', 'speed', 'cache', 'quota'], barHidden: ['quota'], contextChipMode: 'label' });
  assert.equal(ctrl.error, false);
  assert.deepEqual(cached, { order: ['context', 'compaction', 'speed', 'cache', 'quota'], hidden: ['quota'], contextChipMode: 'label' });
  assert.ok(changes >= 1);

  // Stale revision cannot overwrite newer local state
  ctrl.sync({ barOrder: ['speed', 'cache', 'quota', 'context', 'compaction'], barHidden: ['compaction'], contextChipMode: 'compact', revision: 1 });
  assert.equal(ctrl.contextChipMode, 'label');

  // Write failure retains optimistic state with error flag
  shouldFail = true;
  await ctrl.update({ contextChipMode: 'compact' });
  assert.equal(ctrl.contextChipMode, 'compact');
  assert.equal(ctrl.error, true);

  // Reset succeeds once writes recover
  shouldFail = false;
  await ctrl.reset();
  assert.equal(ctrl.error, false);
  assert.deepEqual(ctrl.order, ['speed', 'cache', 'quota', 'context', 'compaction']);
  assert.deepEqual(ctrl.hidden, ['compaction']);
  assert.equal(ctrl.contextChipMode, 'rounds');
  ctrl.dispose();
});

test('inline widget disposes every preference controller, scopes compact state per instance, and resets all modal toggles', async () => {
  const widgetSrc = await readFile(new URL('../../../compat/inline-widget.cjs', import.meta.url), 'utf8');
  const hostSettingsSrc = await readFile(new URL('../../../compat/host-settings.cjs', import.meta.url), 'utf8');

  // Every top-level language.connect* controller must be disposed in window.__agPulseDispose
  const disposeStart = widgetSrc.indexOf('window.__agPulseDispose=');
  assert.ok(disposeStart > 0, 'window.__agPulseDispose should exist');
  const disposeBlock = widgetSrc.slice(disposeStart);
  const controllers = [...widgetSrc.matchAll(/\bconst\s+(\w+)\s*=\s*language\.connect\w+\(/g)].map(m => m[1]);
  assert.ok(controllers.length >= 25, `expected >= 25 preference controllers, found ${controllers.length}`);
  for (const name of controllers) {
    assert.ok(
      disposeBlock.includes(`${name}.dispose()`),
      `window.__agPulseDispose should dispose preference controller "${name}"`
    );
  }

  // Per-composer compaction & steps drawer state must live inside createStripInstance() and clean up timers on dispose
  const factoryStart = widgetSrc.indexOf('function createStripInstance()');
  assert.ok(factoryStart > 0);
  const moduleScope = widgetSrc.slice(0, factoryStart);
  for (const stateVar of ['stepsDrawerOpen', 'pendingCompact', 'compactPollTimer', 'compactDispatching']) {
    assert.equal(
      new RegExp(`\\blet\\b[^;\\n]*\\b${stateVar}\\b`).test(moduleScope),
      false,
      `${stateVar} must be scoped inside createStripInstance(), not module-global`
    );
  }
  const instDisposeStart = widgetSrc.indexOf('function dispose(){', factoryStart);
  assert.ok(instDisposeStart > factoryStart);
  const instDisposeBlock = widgetSrc.slice(instDisposeStart, widgetSrc.indexOf('function ensureLeftQuotaMount', instDisposeStart));
  assert.ok(instDisposeBlock.includes('clearTimeout(compactPollTimer)'), 'instance dispose() must clear compactPollTimer');

  // Inline settings Reset must reset every feature toggle shown in the modal
  const resetStart = widgetSrc.indexOf("$('bar-customize-reset')?.addEventListener('click'");
  assert.ok(resetStart > 0);
  const resetBlock = widgetSrc.slice(resetStart, widgetSrc.indexOf('});', resetStart));
  for (const ctrlName of ['turnFooter', 'estimatedCost', 'quotaFetch', 'liveSessions', 'quotaForecast']) {
    assert.ok(resetBlock.includes(`${ctrlName}.choose(true)`), `inline settings Reset should reset ${ctrlName}`);
  }

  // Host settings resetAll() should also reset accountsTab
  const hostResetStart = hostSettingsSrc.indexOf('function resetAll()');
  assert.ok(hostResetStart > 0);
  const hostResetBlock = hostSettingsSrc.slice(hostResetStart, hostSettingsSrc.indexOf('\n  }', hostResetStart));
  assert.ok(hostResetBlock.includes('accountsTab?.choose?.(true)'), 'host-settings resetAll() should reset accountsTab');
});
