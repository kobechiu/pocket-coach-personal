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

test('改用磅的機器：起始重量對齊 12.5 磅一格，文字顯示磅', () => {
  const lbPress = { ...press, inc: 12.5 / Logic.LB, lb: true };
  const res = Logic.suggest(lbPress, defaultRx, 'mid', null, 65);
  const lb = Math.round(res.w * Logic.LB * 2) / 2;
  assert.strictEqual(lb % 12.5, 0);
  assert.ok(res.txt.includes(`${lb} 磅`));
  assert.ok(!res.txt.includes('kg'));
});

test('改用磅的機器：上次用公斤記的重量會對齊到最接近的 12.5 磅', () => {
  const lbPress = { ...press, inc: 12.5 / Logic.LB, lb: true };
  const last = { t: Date.now(), sets: [{ w: 25, r: 10, f: 'ok' }, { w: 25, r: 10, f: 'ok' }] };
  const res = Logic.suggest(lbPress, defaultRx, 'mid', last, 65);
  assert.strictEqual(Math.round(res.w * Logic.LB * 2) / 2, 50);   // 25 kg ≈ 55 磅 → 50 磅
  assert.ok(res.txt.includes('50 磅'));
});

const legPress = { id: 'legpress', m: 'quads', unit: 'kg', eq: ['legpress'], inc: 5, st: 60, comp: true };
const chestPress = { ...press, m: 'chest', st: 40 };

test('性別：女性的起始重量比男性輕，不想回答介於兩者之間', () => {
  const m = Logic.startW(chestPress, 'mid', 0, { sex: 'm' });
  const na = Logic.startW(chestPress, 'mid', 0, { sex: 'na' });
  const f = Logic.startW(chestPress, 'mid', 0, { sex: 'f' });
  assert.ok(f < na && na < m, `預期 ${f} < ${na} < ${m}`);
});

test('性別：女性上半身打的折扣比下半身多（約 55% 與 70%）', () => {
  assert.strictEqual(Logic.whoM(chestPress, { sex: 'f' }), 0.55);
  assert.strictEqual(Logic.whoM(legPress, { sex: 'f' }), 0.7);
});

test('年齡：50 歲以上起始重量比較保守，65 歲以上更輕', () => {
  const young = Logic.startW(legPress, 'mid', 0, { sex: 'm', age: 'a18' });
  const a50 = Logic.startW(legPress, 'mid', 0, { sex: 'm', age: 'a50' });
  const a65 = Logic.startW(legPress, 'mid', 0, { sex: 'm', age: 'a65' });
  assert.ok(a65 < a50 && a50 < young, `預期 ${a65} < ${a50} < ${young}`);
});

test('沒填性別和年齡（舊資料）時當作「不想回答」，不會出錯', () => {
  assert.strictEqual(Logic.startW(chestPress, 'mid', 0), Logic.startW(chestPress, 'mid', 0, { sex: 'na' }));
});

test('打折後也不會低於最小重量（槓鈴不低於 20 kg）', () => {
  const w = Logic.startW({ ...barbellBench, m: 'chest' }, 'low', 0, { sex: 'f', age: 'a65' });
  assert.strictEqual(w, 20);
});

// 台大機器的配重片數字（公斤），例如肩推機：上面五片每格 5，下面每格 7
const stackPress = { ...press, m: 'shoulders', st: 15, stack: [5, 10, 15, 20, 25, 32, 39, 46, 53, 60, 67, 74, 81, 88, 95] };

test('配重片：建議的重量一定是機器上有的數字', () => {
  const last = { t: Date.now(), sets: [{ w: 28, r: 10, f: 'ok' }, { w: 28, r: 10, f: 'ok' }] };
  const res = Logic.suggest(stackPress, defaultRx, 'mid', last, 65);
  assert.ok(stackPress.stack.includes(res.w), `${res.w} 不在配重片上`);
  assert.strictEqual(res.w, 25);   // 28 最接近 25
});

test('配重片：加重是跳到下一片（25 → 32），減重是上一片', () => {
  const easy = { t: Date.now(), sets: [{ w: 25, r: 15, f: 'light' }, { w: 25, r: 15, f: 'light' }] };
  const hard = { t: Date.now(), sets: [{ w: 25, r: 8, f: 'heavy' }, { w: 25, r: 8, f: 'heavy' }] };
  assert.strictEqual(Logic.suggest(stackPress, defaultRx, 'mid', easy, 65).w, 32);
  assert.strictEqual(Logic.suggest(stackPress, defaultRx, 'mid', hard, 65).w, 20);
});

test('配重片：最輕和最重的一格不會再往外跳', () => {
  assert.strictEqual(Logic.stepW(stackPress, 5, -1), 5);
  assert.strictEqual(Logic.stepW(stackPress, 95, 1), 95);
});

test('配重片：第一次的起始重量也對齊到機器上的數字', () => {
  const w = Logic.startW(stackPress, 'mid', 0, { sex: 'f' });
  assert.ok(stackPress.stack.includes(w), `${w} 不在配重片上`);
});
