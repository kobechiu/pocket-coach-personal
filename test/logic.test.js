const test = require('node:test');
const assert = require('node:assert');
const Logic = require('../logic.js');

const press = { id: 'chestpress', unit: 'kg', eq: ['machine'], inc: 2.5, st: 25, comp: true };
const barbellBench = { id: 'bench', unit: 'kg', eq: ['barbell', 'bench'], inc: 2.5, st: 30, comp: true };
const pushup = { id: 'pushup', unit: 'bw', eq: [], inc: 0, st: 0, comp: true };
const defaultRx = { sets: 3, lo: 8, hi: 12, rest: 90 };

test('上次每組都做到目標次數上限 -> 建議加一個加重單位 (25 -> 27.5 kg)', () => {
  const last = {
    t: Date.now(),
    sets: [
      { w: 25, r: 12, f: 'ok' },
      { w: 25, r: 12, f: 'ok' },
      { w: 25, r: 12, f: 'ok' },
    ],
  };
  const res = Logic.suggest(press, defaultRx, 'mid', last, 65);
  assert.strictEqual(res.w, 27.5);
  assert.strictEqual(res.cls, 'up');
});

test('上次多數組回報「太重」 -> 建議減重量', () => {
  const last = {
    t: Date.now(),
    sets: [
      { w: 30, r: 8, f: 'heavy' },
      { w: 30, r: 7, f: 'heavy' },
      { w: 30, r: 8, f: 'ok' },
    ],
  };
  const res = Logic.suggest(press, defaultRx, 'mid', last, 65);
  assert.strictEqual(res.w, 27.5);
  assert.strictEqual(res.cls, 'down');
});

test('減重量時不會低於最小重量（槓鈴動作不低於 20 kg）', () => {
  const last = {
    t: Date.now(),
    sets: [
      { w: 20, r: 6, f: 'heavy' },
      { w: 20, r: 5, f: 'heavy' },
    ],
  };
  const res = Logic.suggest(barbellBench, defaultRx, 'mid', last, 65);
  assert.strictEqual(res.w, 20);
  assert.strictEqual(res.cls, 'down');
});

test('第一次做的動作：「低／中／高」三種程度的起始重量由小到大', () => {
  const low = Logic.suggest(press, defaultRx, 'low', null, 65);
  const mid = Logic.suggest(press, defaultRx, 'mid', null, 65);
  const high = Logic.suggest(press, defaultRx, 'high', null, 65);
  assert.ok(low.w < mid.w && mid.w < high.w, `預期 ${low.w} < ${mid.w} < ${high.w}`);
});

test('徒手動作（unit: bw）不會建議重量，只建議次數', () => {
  const first = Logic.suggest(pushup, defaultRx, 'mid', null, 65);
  assert.strictEqual(first.w, 0);
  assert.strictEqual(first.reps, 8);

  const next = Logic.suggest(pushup, defaultRx, 'mid', {
    t: Date.now(),
    sets: [{ w: 0, r: 10, f: 'ok' }, { w: 0, r: 10, f: 'ok' }],
  }, 65);
  assert.strictEqual(next.w, 0);
  assert.strictEqual(next.reps, 11);
});

test('recoveryStatus：10 小時 -> fresh、60 小時 -> mid、80 小時 -> ready', () => {
  assert.strictEqual(Logic.recoveryStatus(10), 'fresh');
  assert.strictEqual(Logic.recoveryStatus(60), 'mid');
  assert.strictEqual(Logic.recoveryStatus(80), 'ready');
});

test('rx：目標「肌力」的多關節動作，次數比「增肌」少', () => {
  const strRx = Logic.rx(press, { goal: 'str', exp: 'gt6' });
  const muscleRx = Logic.rx(press, { goal: 'muscle', exp: 'gt6' });
  assert.ok(strRx.hi < muscleRx.hi, `預期肌力上限 ${strRx.hi} < 增肌上限 ${muscleRx.hi}`);
});

test('台大磅數機器：起始重量對齊 12.5 磅一格，文字顯示磅', () => {
  const lbPress = { ...press, inc: 12.5 / Logic.LB, lb: true };
  const res = Logic.suggest(lbPress, defaultRx, 'mid', null, 65);
  const lb = Math.round(res.w * Logic.LB * 2) / 2;
  assert.strictEqual(lb % 12.5, 0);
  assert.ok(res.txt.includes(`${lb} 磅`));
  assert.ok(!res.txt.includes('kg'));
});

test('台大磅數機器：上次用公斤記的重量會對齊到最接近的 12.5 磅', () => {
  const lbPress = { ...press, inc: 12.5 / Logic.LB, lb: true };
  const last = { t: Date.now(), sets: [{ w: 25, r: 10, f: 'ok' }, { w: 25, r: 10, f: 'ok' }] };
  const res = Logic.suggest(lbPress, defaultRx, 'mid', last, 65);
  assert.strictEqual(Math.round(res.w * Logic.LB * 2) / 2, 50);   // 25 kg ≈ 55 磅 → 50 磅
  assert.ok(res.txt.includes('50 磅'));
});
