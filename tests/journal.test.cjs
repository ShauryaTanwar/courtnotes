const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { JournalStore, STORAGE_KEY } = require('../src/lib/journal-store.ts');
const { validateDraft, parseJournal, sortSessions, sessionDraft, FOCUSES } = require('../src/lib/journal-model.ts');

const now = new Date('2026-11-20T18:00:00.000Z');
const values = { practiceDate: '2026-11-19', durationMinutes: 60, focus: 'Serving', rating: 4, notes: 'Keep the toss consistent.' };
const record = { ...values, id: 'original', createdAt: now.toISOString(), updatedAt: now.toISOString() };
const draft = { practiceDate: '2026-11-19', duration: '60', focus: 'Serving', rating: 4, notes: '' };
const encode = (sessions) => JSON.stringify({ version: 1, sessions });
function fixture(raw = null) {
  let disk = raw;
  let sequence = 0;
  let readFailure = false;
  let writeFailure = false;
  let writeGate = null;
  let writes = 0;
  const storage = {
    async getItem(key) { assert.equal(key, STORAGE_KEY); if (readFailure) throw Error('Read failed'); return disk; },
    async setItem(key, value) {
      assert.equal(key, STORAGE_KEY); writes++;
      if (writeGate) await writeGate;
      if (writeFailure) throw Error('Write failed');
      disk = value;
    },
  };
  return {
    store: new JournalStore(storage, () => `new-${++sequence}`, () => now),
    storage,
    get disk() { return disk; }, get writes() { return writes; },
    set readFailure(value) { readFailure = value; }, set writeFailure(value) { writeFailure = value; },
    set writeGate(value) { writeGate = value; },
  };
}

test('new journal is empty; writes are blocked before and during hydration', async () => {
  let finishRead;
  let writes = 0;
  const store = new JournalStore({
    getItem: () => new Promise((resolve) => { finishRead = resolve; }),
    setItem: async () => { writes++; },
  }, () => 'id', () => now);
  await assert.rejects(store.save(values));
  const loading = store.load();
  assert.equal(store.getSnapshot().status, 'loading');
  assert.equal(store.load(), loading);
  await assert.rejects(store.save(values));
  finishRead(null);
  await loading;
  assert.equal(store.getSnapshot().status, 'ready');
  assert.deepEqual(store.getSnapshot().sessions, []);
  assert.equal(writes, 0);
});

test('new drafts use local today and no preselected values; edits prefill every field', () => {
  const empty = sessionDraft();
  assert.match(empty.practiceDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual({ ...empty, practiceDate: '' }, { practiceDate: '', duration: '', focus: null, rating: null, notes: '' });
  assert.deepEqual(sessionDraft(record), { ...draft, notes: values.notes });
});

test('required fields, duration boundaries, and numeric formats are validated', () => {
  const empty = validateDraft({ ...draft, duration: '', focus: null, rating: null }, '2026-11-20');
  assert.deepEqual(Object.keys(empty.errors), ['duration', 'focus', 'rating']);
  for (const duration of ['0', '-1', '1.5', 'hello', '1441', '1e2', '+1', 'Infinity']) {
    assert.equal(validateDraft({ ...draft, duration }, '2026-11-20').valid, false, duration);
  }
  for (const duration of ['1', '1440']) assert.equal(validateDraft({ ...draft, duration }, '2026-11-20').valid, true);
});

test('dates reject impossible, malformed, and future dates and accept leap days', () => {
  for (const practiceDate of ['2026-02-29', '2026-04-31', '0000-01-01', '2026-13-01', '2026-00-00', '11/20/2026', '2026-11-21']) {
    assert.equal(validateDraft({ ...draft, practiceDate }, '2026-11-20').valid, false, practiceDate);
  }
  for (const practiceDate of ['2024-02-29', '2026-11-20']) assert.equal(validateDraft({ ...draft, practiceDate }, '2026-11-20').valid, true);
});

test('every focus and integer rating works; notes trim and enforce 1000 characters', () => {
  for (const focus of FOCUSES) for (const rating of [1, 2, 3, 4, 5]) assert.equal(validateDraft({ ...draft, focus, rating }, '2026-11-20').valid, true);
  for (const rating of [0, 6, 1.5, null, '4']) assert.equal(validateDraft({ ...draft, rating }, '2026-11-20').valid, false);
  assert.equal(validateDraft({ ...draft, focus: 'Other' }, '2026-11-20').valid, false);
  assert.equal(validateDraft({ ...draft, notes: '  a useful note  ' }, '2026-11-20').values.notes, 'a useful note');
  assert.equal(validateDraft({ ...draft, notes: ' \n ' }, '2026-11-20').values.notes, '');
  assert.equal(validateDraft({ ...draft, notes: 'x'.repeat(1000) }, '2026-11-20').valid, true);
  assert.equal(validateDraft({ ...draft, notes: 'x'.repeat(1001) }, '2026-11-20').valid, false);
});

test('invalid or unsupported stored data is never overwritten; failed load can retry', async () => {
  const invalid = ['broken JSON', 'null', '[]', '', JSON.stringify({ version: 2, sessions: [] }), encode([record, record])];
  for (const change of [
    { practiceDate: '2026-02-30' }, { durationMinutes: 0 }, { rating: '4' }, { rating: 6 },
    { focus: 'Other' }, { notes: 'x'.repeat(1001) }, { id: '' }, { createdAt: 'yesterday' },
    { updatedAt: '2026-02-30T18:00:00.000Z' }, { updatedAt: null },
  ]) invalid.push(encode([{ ...record, ...change }]));
  for (const raw of invalid) {
    const f = fixture(raw);
    await f.store.load();
    assert.equal(f.store.getSnapshot().status, 'error');
    await assert.rejects(f.store.save(values));
    await assert.rejects(f.store.remove('original'));
    assert.equal(f.disk, raw);
    assert.equal(f.writes, 0);
  }
  const f = fixture(encode([record]));
  f.readFailure = true;
  await f.store.load();
  assert.equal(f.store.getSnapshot().status, 'error');
  f.readFailure = false;
  await f.store.load();
  assert.equal(f.store.getSnapshot().status, 'ready');
  assert.deepEqual(f.store.getSnapshot().sessions, [record]);
});

test('previously valid future calendar dates hydrate; submission enforces local today', async () => {
  const future = { ...record, practiceDate: '2026-11-21' };
  const f = fixture(encode([future]));
  await f.store.load();
  assert.equal(f.store.getSnapshot().status, 'ready');
  assert.deepEqual(f.store.getSnapshot().sessions, [future]);
  await assert.rejects(f.store.save({ ...values, practiceDate: future.practiceDate }, record.id));
  assert.equal(f.writes, 0);
});

test('create, edit, and delete survive independent store reloads', async () => {
  const f = fixture();
  await f.store.load();
  await f.store.save({ ...values, notes: '  Keep the toss consistent.  ' });
  const first = f.store.getSnapshot().sessions[0];
  assert.equal(first.notes, values.notes);
  assert.equal(f.store.getSnapshot().notice, 'Session saved');
  const restart = new JournalStore(f.storage, () => 'next-id', () => new Date('2026-11-20T19:00:00.000Z'));
  await restart.load();
  assert.deepEqual(restart.getSnapshot().sessions, [first]);
  await restart.save({ ...values, durationMinutes: 75, rating: 5 }, first.id);
  const edited = restart.getSnapshot().sessions[0];
  assert.equal(restart.getSnapshot().sessions.length, 1);
  assert.equal(edited.id, first.id);
  assert.equal(edited.createdAt, first.createdAt);
  assert.notEqual(edited.updatedAt, first.updatedAt);
  assert.equal(edited.durationMinutes, 75);
  assert.equal(edited.rating, 5);
  const restartAgain = new JournalStore(f.storage, () => 'another-id', () => now);
  await restartAgain.load();
  assert.deepEqual(restartAgain.getSnapshot().sessions, [edited]);
  await restartAgain.remove(edited.id);
  assert.equal(restartAgain.getSnapshot().notice, 'Session deleted');
  assert.deepEqual(parseJournal(f.disk).sessions, []);
  const emptyRestart = new JournalStore(f.storage, () => 'unused', () => now);
  await emptyRestart.load();
  assert.deepEqual(emptyRestart.getSnapshot().sessions, []);
});

test('failed creation, editing, and deletion preserve disk and visible data and allow retry', async () => {
  const f = fixture(encode([record]));
  await f.store.load();
  const previous = f.disk;
  f.writeFailure = true;
  for (const mutate of [() => f.store.save(values), () => f.store.save({ ...values, durationMinutes: 75 }, record.id), () => f.store.remove(record.id)]) {
    await assert.rejects(mutate());
    assert.equal(f.disk, previous);
    assert.deepEqual(f.store.getSnapshot().sessions, [record]);
    assert.equal(f.store.getSnapshot().notice, null);
    assert.equal(f.store.getSnapshot().pending, false);
  }
  f.writeFailure = false;
  await f.store.save(values);
  assert.equal(f.store.getSnapshot().sessions.length, 2);
  await f.store.remove(record.id);
  assert.equal(f.store.getSnapshot().sessions.length, 1);
});

test('pending writes publish nothing early and reject rapid save/delete calls', async () => {
  const f = fixture(encode([record]));
  await f.store.load();
  let release;
  f.writeGate = new Promise((resolve) => { release = resolve; });
  const writing = f.store.save(values);
  assert.equal(f.store.getSnapshot().pending, true);
  assert.deepEqual(f.store.getSnapshot().sessions, [record]);
  assert.equal(f.store.getSnapshot().notice, null);
  await assert.rejects(f.store.save(values));
  await assert.rejects(f.store.remove(record.id));
  assert.equal(f.writes, 1);
  release(); await writing;
  assert.equal(f.store.getSnapshot().sessions.length, 2);
  let releaseDelete;
  f.writeGate = new Promise((resolve) => { releaseDelete = resolve; });
  const deleting = f.store.remove(record.id);
  await assert.rejects(f.store.remove(record.id));
  await assert.rejects(f.store.save(values));
  assert.equal(f.store.getSnapshot().sessions.length, 2);
  releaseDelete(); await deleting;
  assert.equal(f.writes, 2);
  assert.equal(f.store.getSnapshot().sessions.length, 1);
});

test('invalid mutation and missing IDs never write; sorting handles date, creation, and ID ties', async () => {
  const f = fixture(encode([record]));
  await f.store.load();
  await assert.rejects(f.store.save({ ...values, durationMinutes: 0 }));
  await assert.rejects(f.store.save(values, 'missing'));
  await assert.rejects(f.store.remove('missing'));
  assert.equal(f.writes, 0);
  const items = [
    { ...record, id: 'a' }, { ...record, id: 'b' },
    { ...record, id: 'older', createdAt: '2026-11-19T18:00:00.000Z' },
    { ...record, id: 'newer-date', practiceDate: '2026-11-20', createdAt: '2026-11-18T18:00:00.000Z' },
  ];
  assert.deepEqual(sortSessions(items).map((item) => item.id), ['newer-date', 'b', 'a', 'older']);
  assert.equal(items[0].id, 'a');
});

test('twenty sessions and a full-length note persist and re-sort after date edits', async () => {
  const f = fixture(); await f.store.load();
  for (let day = 1; day <= 20; day++) await f.store.save({ ...values, practiceDate: `2026-11-${String(day).padStart(2, '0')}`, notes: 'x'.repeat(1000) });
  const oldest = f.store.getSnapshot().sessions[19];
  await f.store.save({ ...values, practiceDate: '2026-11-20', notes: oldest.notes }, oldest.id);
  const restored = parseJournal(f.disk);
  assert.equal(restored.sessions.length, 20);
  assert.equal(restored.sessions.find((item) => item.id === oldest.id).notes.length, 1000);
  assert.ok(restored.sessions.slice(0, 2).some((item) => item.id === oldest.id));
});

test('calendar dates keep their day west and east of UTC, including local-today defaults', () => {
  const modelPath = path.resolve(__dirname, '../src/lib/journal-model.ts');
  for (const zone of ['America/Los_Angeles', 'Pacific/Honolulu', 'Pacific/Kiritimati']) {
    const script = `const m = require(${JSON.stringify(modelPath)}); const d = m.calendarDateToLocal('2026-11-20'); console.log(JSON.stringify([d.getFullYear(), d.getMonth()+1, d.getDate(), m.localCalendarDate(d), m.formatPracticeDate('2026-11-20')]));`;
    const output = execFileSync(process.execPath, ['--require', path.resolve(__dirname, '../scripts/register-typescript.cjs'), '-e', script], { env: { ...process.env, TZ: zone }, encoding: 'utf8' });
    const result = JSON.parse(output);
    assert.deepEqual(result.slice(0, 4), [2026, 11, 20, '2026-11-20'], zone);
    assert.match(result[4], /20/);
  }
});
