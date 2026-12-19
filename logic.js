(function (root) {
  const LV = { low: '吃力', mid: '普通', high: '輕鬆' };   // 吃力 → 起始重量輕一點
  const LVM = { low: 0.6, mid: 1, high: 1.4 };

  const fmtW = w => Number.isInteger(+w) ? String(+w) : String(+(+w).toFixed(2));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const LB = 2.20462;                       // 1 公斤＝2.20462 磅
  // 重量文字：內部一律用公斤，使用者把某個動作改用磅（e.lb 為 true）時顯示成磅
  const wTxt = (e, w) => e.lb ? `${Math.round(w * LB * 2) / 2} 磅` : `${fmtW(w)} kg`;

  function minW(e) {
    if (e.stack) return e.stack[0];
    return e.eq.includes('barbell') ? 20 : (e.inc || 2.5);
  }

  // 對齊到機器上真的有的重量：有配重片數字表 e.stack（公斤，由小到大）就取最接近的一格，否則對齊加重單位 e.inc
  function snapW(e, w) {
    if (e.stack) return e.stack.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a);
    return e.inc ? +(Math.round(w / e.inc) * e.inc).toFixed(3) : w;
  }

  // 往上（d=1）或往下（d=-1）一格
  function stepW(e, w, d) {
    if (e.stack) {
      const i = e.stack.indexOf(snapW(e, w));
      return e.stack[clamp(i + d, 0, e.stack.length - 1)];
    }
    return +Math.max(minW(e), w + d * e.inc).toFixed(2);
  }

  // 性別係數 [上半身, 下半身]：Miller 等人 1993 發現女性上半身力量約為男性 52%、下半身約 66%。
  // 動作的中等起始重量 e.st 以男性為準；不想回答或沒填用男女中間值（比較保守）。
  const UPPER = ['chest', 'back', 'shoulders', 'biceps', 'triceps'];
  const SEXM = { m: [1, 1], f: [0.55, 0.7], na: [0.78, 0.85] };
  // 年齡係數：50 歲以後肌力每年約降 1.5–5%（Keller & Engelhardt 2014 整理），取保守的每年 1.5%。
  const AGEM = { a18: 1, a30: 1, a50: 0.9, a65: 0.75 };

  function whoM(e, who) {
    const p = who || {};
    const s = SEXM[p.sex] || SEXM.na;
    return s[UPPER.includes(e.m) ? 0 : 1] * (AGEM[p.age] || 1);
  }

  function startW(e, lvl, bodyWeight, who) {
    const bw = +(bodyWeight || 0);
    const sc = bw ? clamp(bw / 65, 0.8, 1.25) : 1;
    const raw = e.st * LVM[lvl] * sc * whoM(e, who);
    if (e.stack) return snapW(e, raw);
    const step = e.inc || 2.5;
    const w = Math.round(raw / step) * step;
    return +Math.max(minW(e), w).toFixed(2);
  }

  function rx(e, profile) {
    const p = profile || {};
    const g = p.goal;
    if (e.unit === 'sec') return { sets: 3, lo: 20, hi: 40, rest: 60 };
    if (g === 'str') {
      if (p.exp === 'none') return e.comp ? { sets: 3, lo: 6, hi: 8, rest: 120 } : { sets: 3, lo: 8, hi: 12, rest: 75 };
      return e.comp ? { sets: 4, lo: 4, hi: 6, rest: 180 } : { sets: 3, lo: 8, hi: 12, rest: 90 };
    }
    if (g === 'fat') return e.comp ? { sets: 3, lo: 12, hi: 15, rest: 60 } : { sets: 3, lo: 15, hi: 20, rest: 45 };
    if (g === 'health') return e.comp ? { sets: 3, lo: 10, hi: 12, rest: 75 } : { sets: 2, lo: 12, hi: 15, rest: 60 };
    return e.comp ? { sets: 3, lo: 8, hi: 12, rest: 90 } : { sets: 3, lo: 10, hi: 15, rest: 60 };
  }

  function suggest(e, r, lvl, last, bodyWeight, who) {
    const u = e.unit === 'sec' ? '秒' : '下';
    const bw = e.unit === 'bw' || e.unit === 'sec';
    if (!last) {
      if (bw) return { w: 0, reps: r.lo, cls: '', first: true, txt: `第一次做：先做 ${r.lo} ${u}，動作穩定最重要。` };
      const w = startW(e, lvl, bodyWeight, who);
      const p = who || {};
      const by = [p.sex === 'm' || p.sex === 'f' ? '性別' : '', AGEM[p.age] ? '年齡' : ''].filter(Boolean).join('、');
      return { w, reps: r.lo, cls: '', first: true, txt: `第一次做：依你覺得「${LV[lvl]}」${by ? '和你的' + by : ''}估算，建議從 ${wTxt(e, w)} 開始。每組做完告訴我們感覺，會自動調整。` };
    }
    const top = Math.max(...last.sets.map(s => s.r));
    const w0 = Math.max(...last.sets.map(s => s.w || 0));
    const w = snapW(e, w0);   // 對齊到機器上真的有的重量（換地點、換機器後的舊紀錄也會對齊）
    const fs = last.sets.map(s => s.f).filter(Boolean);
    const light = fs.filter(f => f === 'light').length;
    const heavy = fs.filter(f => f === 'heavy').length;
    const allTop = last.sets.length >= 2 && last.sets.every(s => s.r >= r.hi);

    if (bw) {
      if (heavy > fs.length / 2) return { w: 0, reps: Math.max(r.lo - 2, 3), cls: 'down', txt: `上次覺得太吃力，這次先做 ${Math.max(r.lo - 2, 3)} ${u}。` };
      return { w: 0, reps: Math.min(top + 1, r.hi + 5), cls: allTop || light ? 'up' : '', txt: `上次最多 ${top} ${u}，這次試著多 1 ${u}。` };
    }
    if (fs.length && heavy > fs.length / 2) {
      const nw = stepW(e, w, -1);
      return { w: nw, reps: r.lo, cls: 'down', txt: `上次多數組覺得太重，這次降到 ${wTxt(e, nw)}，先把動作做穩。` };
    }
    if (allTop || (fs.length && light > fs.length / 2)) {
      const nw = stepW(e, w, 1);
      return { w: nw, reps: r.lo, cls: 'up', txt: `上次${allTop ? `每組都做到 ${r.hi} 下` : '多數組覺得太輕'}，加到 ${wTxt(e, nw)}。` };
    }
    return { w, reps: Math.min(r.hi, top), cls: '', txt: `維持 ${wTxt(e, w)}，每組試著比上次多做 1 下（上次最多 ${top} 下）。` };
  }

  function recoveryStatus(hoursAgo) {
    return hoursAgo < 48 ? 'fresh' : hoursAgo < 72 ? 'mid' : 'ready';
  }

  const Logic = { rx, minW, snapW, stepW, startW, whoM, suggest, recoveryStatus, wTxt, LB };
  if (typeof module !== 'undefined') module.exports = Logic; // 給 Node.js 測試用
  else root.Logic = Logic;                                   // 給瀏覽器用
})(this);