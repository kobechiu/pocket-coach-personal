(function (root) {
  const LV = { low: '低', mid: '中', high: '高' };
  const LVM = { low: 0.6, mid: 1, high: 1.4 };

  const fmtW = w => Number.isInteger(+w) ? String(+w) : String(+(+w).toFixed(2));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const LB = 2.20462;                       // 1 公斤＝2.20462 磅
  // 重量文字：內部一律用公斤，e.lb 為 true 的機器（台大的磅數配重）顯示成磅
  const wTxt = (e, w) => e.lb ? `${Math.round(w * LB * 2) / 2} 磅` : `${fmtW(w)} kg`;

  function minW(e) {
    return e.eq.includes('barbell') ? 20 : (e.inc || 2.5);
  }

  function startW(e, lvl, bodyWeight) {
    const bw = +(bodyWeight || 0);
    const sc = bw ? clamp(bw / 65, 0.8, 1.25) : 1;
    const step = e.inc || 2.5;
    let w = Math.round(e.st * LVM[lvl] * sc / step) * step;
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

  function suggest(e, r, lvl, last, bodyWeight) {
    const u = e.unit === 'sec' ? '秒' : '下';
    const bw = e.unit === 'bw' || e.unit === 'sec';
    if (!last) {
      if (bw) return { w: 0, reps: r.lo, cls: '', first: true, txt: `第一次做：先做 ${r.lo} ${u}，動作穩定最重要。` };
      const w = startW(e, lvl, bodyWeight);
      return { w, reps: r.lo, cls: '', first: true, txt: `第一次做：依「${LV[lvl]}」程度，建議從 ${wTxt(e, w)} 開始。每組做完告訴我們感覺，會自動調整。` };
    }
    const top = Math.max(...last.sets.map(s => s.r));
    const w0 = Math.max(...last.sets.map(s => s.w || 0));
    const w = e.inc ? +(Math.round(w0 / e.inc) * e.inc).toFixed(3) : w0;   // 對齊到最接近的加重單位（磅數機器是 12.5 磅一格；換地點後的舊紀錄也會對齊）
    const fs = last.sets.map(s => s.f).filter(Boolean);
    const light = fs.filter(f => f === 'light').length;
    const heavy = fs.filter(f => f === 'heavy').length;
    const allTop = last.sets.length >= 2 && last.sets.every(s => s.r >= r.hi);

    if (bw) {
      if (heavy > fs.length / 2) return { w: 0, reps: Math.max(r.lo - 2, 3), cls: 'down', txt: `上次覺得太吃力，這次先做 ${Math.max(r.lo - 2, 3)} ${u}。` };
      return { w: 0, reps: Math.min(top + 1, r.hi + 5), cls: allTop || light ? 'up' : '', txt: `上次最多 ${top} ${u}，這次試著多 1 ${u}。` };
    }
    if (fs.length && heavy > fs.length / 2) {
      const nw = +Math.max(minW(e), w - e.inc).toFixed(2);
      return { w: nw, reps: r.lo, cls: 'down', txt: `上次多數組覺得太重，這次降到 ${wTxt(e, nw)}，先把動作做穩。` };
    }
    if (allTop || (fs.length && light > fs.length / 2)) {
      const nw = +(w + e.inc).toFixed(2);
      return { w: nw, reps: r.lo, cls: 'up', txt: `上次${allTop ? `每組都做到 ${r.hi} 下` : '多數組覺得太輕'}，加到 ${wTxt(e, nw)}。` };
    }
    return { w, reps: Math.min(r.hi, top), cls: '', txt: `維持 ${wTxt(e, w)}，每組試著比上次多做 1 下（上次最多 ${top} 下）。` };
  }

  function recoveryStatus(hoursAgo) {
    return hoursAgo < 48 ? 'fresh' : hoursAgo < 72 ? 'mid' : 'ready';
  }

  const Logic = { rx, minW, startW, suggest, recoveryStatus, wTxt, LB };
  if (typeof module !== 'undefined') module.exports = Logic; // 給 Node.js 測試用
  else root.Logic = Logic;                                   // 給瀏覽器用
})(this);