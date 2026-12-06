/*
 * 고정 렌즈 기종: 엡손 사양서 공식/투사거리 표 대조
 */
const test = require('node:test');
const assert = require('node:assert');
require('../js/units.js');
const calc = require('../js/calc.js');
const install = require('../js/install.js');
const { PROJECTORS } = require('../js/data/projectors.js');

const P = (id) => PROJECTORS.find((p) => p.id === id);
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: 계산 ${a.toFixed(3)} / 기준 ${b}`);
function dist(id, inch, ratio) {
  const p = P(id);
  return calc.calculate(calc.screenFromDiagonal(inch, calc.parseAspect(ratio)), p.nativeAspect, p.lens);
}

test('L735U 계열: 사양서 투사거리 표 (cm)', () => {
  // [본체, 인치, 비율, 최소, 최대]  출처: EB-L735U series v1.04 / EB-L770U 사양서 표
  [['EB-L735U', 100, '16:10', 292, 474], ['EB-L630U', 500, '16:10', 1476, 2384], ['EB-L520U', 120, '16:10', 351, 569],
   ['EB-L770U', 120, '4:3', 398, 645], ['EB-L570U', 300, '4:3', 1001, 1618],
   // EB-L890E series Rev01 p.19~20
   ['EB-L895U', 100, '16:10', 292, 474], ['EB-L890U', 300, '16:10', 884, 1429], ['EB-L790U', 100, '4:3', 331, 537],
   ['EB-L690U', 300, '4:3', 1001, 1618], ['EB-L895U', 100, '16:9', 301, 487], ['EB-L895U', 300, '16:9', 909, 1469],
   ['EB-L635SU', 100, '16:9', 178, 240], ['EB-L630SU', 120, '16:9', 214, 289]].forEach(([id, i, r, mn, mx]) => {
    const d = dist(id, i, r);
    near(d.distWide * 100, mn, 1.5, `${id} ${i}" ${r} WIDE`);
    near(d.distTele * 100, mx, 1.5, `${id} ${i}" ${r} TELE`);
  });
});

test('L735U 계열 렌즈 중심~스크린 하단: 사양서 표와 일치', () => {
  // 시프트 기종 16:9 49": 사양서 ② -64 ~ 3 (스크린 하단 - 렌즈 중심)
  const p = P('EB-L735U');
  const s = calc.screenFromDiagonal(49, 16 / 9);
  const r = calc.calculate(s, p.nativeAspect, p.lens);
  const o = install.lensToScreenBottom(s.h, r.panel.h, p.lens.shift.v);
  near(-o.max / 10, -64, 1, '하한'); near(-o.min / 10, 3, 1, '상한');
  // L520U (시프트 없음) 16:10 500": 사양서 ② -24
  const q = P('EB-L520U');
  const s2 = calc.screenFromDiagonal(500, 1.6);
  const o2 = install.lensToScreenBottom(s2.h, s2.h, q.lens.shift.v);
  near(-o2.min / 10, -24, 0.6, 'L520U 고정 오프셋');
});

test('L260F / L210W: 사양서 공식과 비율별 공식 재현', () => {
  // L260F 16:10 공식: 3.169 x - 2.8612 (16:9 패널, 세로 맞춤)
  near(dist('EB-L260F', 100, '16:10').distWide * 100, 3.169 * 100 - 2.8612, 0.3, 'L260F 16:10');
  // L210W 4:3 공식: 3.4388 x - 2.6928 / 5.52794 x - 2.9478
  near(dist('EB-L210W', 100, '4:3').distWide * 100, 3.4388 * 100 - 2.6928, 0.3, 'L210W 4:3 WIDE');
  near(dist('EB-L210W', 100, '4:3').distTele * 100, 5.52794 * 100 - 2.9478, 0.3, 'L210W 4:3 TELE');
});

test('초단초점: 사양서 a 공식 비율별 재현, b 값', () => {
  // 805F 16:10: a = 6.8452 x - 20.027 (mm), 4:3: 7.7493 x - 20.027
  near(dist('EB-805F', 100, '16:10').distWide * 1000, 6.8452 * 100 - 20.027, 2, '805F 16:10');
  near(dist('EB-805F', 80, '4:3').distTele * 1000, 10.4616 * 80 - 20.027, 2, '805F 4:3 TELE');
  // 770F 16:10: a = 6.8181 x - 53.0074
  near(dist('EB-770F', 100, '16:10').distWide * 1000, 6.8181 * 100 - 53.0074, 2, '770F 16:10');
  // 735Fi 16:10 TELE: a = 8.7691 x - 17.605
  near(dist('EB-735Fi', 90, '16:10').distTele * 1000, 8.7691 * 90 - 17.605, 2, '735Fi 16:10');
  // 725W 16:9: a = 6.3518 x - 16.422 (16:10 패널, 가로 맞춤)
  near(dist('EB-725W', 100, '16:9').distWide * 1000, 6.3518 * 100 - 16.422, 2, '725W 16:9');
  // 810E 16:10: 0.4047 x - 2.13581 (cm)
  near(dist('EB-810E', 100, '16:10').distWide * 100, 0.4047 * 100 - 2.13581, 0.3, '810E 16:10');
  // b 값: 805F 16:6 화면 중앙 WIDE b = 3.9715 x, 16:10 TELE b = 4.7222 x
  const p = P('EB-805F');
  const s = calc.screenFromDiagonal(100, 16 / 6);
  const r = calc.calculate(s, p.nativeAspect, p.lens);
  near(install.ustOffsets(p.lens.ust, r.panel.diagInch, r.panel.h, s.h).wide.b, 3.9715 * 100, 1, '805F 16:6 b');
  const s2 = calc.screenFromDiagonal(100, 1.6);
  const r2 = calc.calculate(s2, p.nativeAspect, p.lens);
  const o2 = install.ustOffsets(p.lens.ust, r2.panel.diagInch, r2.panel.h, s2.h);
  near(o2.tele.b, 4.7222 * 100, 1, '805F 16:10 TELE b');
  near(o2.tele.c, 18.1842 * 100, 1, '805F 16:10 TELE c');
});

test('고정 렌즈: 공식 확인 기종은 출처가 있고, 자료 없는 기종은 계산 수치가 없음', () => {
  const fixed = PROJECTORS.filter((p) => p.type === 'FIXED');
  fixed.filter((p) => p.verified).forEach((p) => assert.ok(p.source && /엡손 (사양서|사용설명서|한국 제품 페이지)/.test(p.source), p.id));
  const noData = fixed.filter((p) => !p.verified);
  assert.strictEqual(fixed.length - noData.length, 60);
  // 공식 자료가 없는 기종은 광학 수치를 갖지 않음
  noData.forEach((p) => assert.ok(p.noData && p.lens === null, p.id));
  assert.ok(noData.some((p) => p.id === 'EB-L695U') && noData.some((p) => p.id === 'EB-E01'));
  ['EB-972', 'EB-X500KG', 'EB-X550KG', 'EB-994F', 'EB-U50'].forEach((id) => assert.ok(P(id) && P(id).noData, id));
});

test('밝기·무게: 사양서 값 또는 "자료 없음"', () => {
  PROJECTORS.forEach((p) => {
    assert.ok(p.lm === '자료 없음' || /^\d{1,3}(,\d{3})* lm$/.test(p.lm), `${p.id} 밝기 ${p.lm}`);
    assert.ok(p.wt === '자료 없음' || /^약 \d+(\.\d)? kg( \(.+\))?$/.test(p.wt), `${p.id} 무게 ${p.wt}`);
    if (p.noData) assert.ok(p.lm === '자료 없음' && p.wt === '자료 없음', p.id);
  });
  // 사양서 대조 값 (원본과 달랐던 것)
  assert.strictEqual(P('EB-PQ2220B').wt, '약 29.2 kg (렌즈 제외)');
  assert.strictEqual(P('EB-PU2116W').wt, '약 24.3 kg (렌즈 제외)');
  assert.strictEqual(P('EB-L530U').wt, '약 8.2 kg');
  assert.strictEqual(P('EB-810E').wt, '약 12.5 kg');
  assert.strictEqual(P('EB-L25000U').lm, '25,000 lm');
  assert.strictEqual(P('EB-L12000Q').wt, '약 51.3 kg (렌즈 제외)');
});

test('EB-1960: 사용설명서 p.130 투사거리 표와 렌즈 중심~스크린 하단', () => {
  // [인치, 비율, 최소, 최대, 렌즈 중심~스크린 하단]
  [[30, '4:3', 83, 136, -5], [100, '4:3', 283, 460, -16], [300, '4:3', 854, 1386, -48],
   [50, '16:9', 153, 249, 2], [100, '16:9', 308, 502, 3], [275, '16:9', 853, 1384, 10]].forEach(([i, r, mn, mx, b]) => {
    const d = dist('EB-1960', i, r);
    near(d.distWide * 100, mn, 1.5, `EB-1960 ${i}" ${r} WIDE`);
    near(d.distTele * 100, mx, 1.5, `EB-1960 ${i}" ${r} TELE`);
    // 화면 하단 = 영상 중심 - 화면 높이/2, 영상 중심 = 렌즈 + 39.5% × 패널 높이
    const base = (0.395 * d.panel.h - d.screen.h / 2) / 10;
    near(base, b, 1.5, `EB-1960 ${i}" ${r} 하단`);
  });
});

test('EB-X31: 사용설명서 p.149~150 투사거리 표와 렌즈 중심~스크린 하단', () => {
  [[30, '4:3', 89, 107, -5], [100, '4:3', 302, 363, -17], [300, '4:3', 912, 1095, -51],
   [28, '16:9', 90, 109, 1], [100, '16:9', 329, 396, 2], [275, '16:9', 910, 1093, 6]].forEach(([i, r, mn, mx, b]) => {
    const d = dist('EB-X31', i, r);
    near(d.distWide * 100, mn, 1.5, `EB-X31 ${i}" ${r} WIDE`);
    near(d.distTele * 100, mx, 1.5, `EB-X31 ${i}" ${r} TELE`);
    near((0.389 * d.panel.h - d.screen.h / 2) / 10, b, 1.5, `EB-X31 ${i}" ${r} 하단`);
  });
});

test('미국판 매뉴얼 투사거리 표 / L255F 계열 사양서 공식', () => {
  // [본체, 인치, 비율, 최소, 최대, 렌즈 중심~스크린 하단(cm)]  출처: 각 기종 User's Guide Projection Distance 표
  [['EB-2265U', 50, '16:10', 146, 243, -6], ['EB-2250U', 150, '16:10', 446, 738, -18], ['EB-2165W', 100, '16:10', 296, 491, -12],
   ['EB-2155W', 150, '16:10', 451, 733, -5], ['EB-982W', 280, '16:10', 845, 1371, -9], ['EB-982W', 29, '16:10', 85, 140, -1],
   ['EB-2065', 100, '4:3', 283, 460, -16], ['EB-2042', 150, '4:3', 426, 692, -24],
   ['EB-992F', 30, '16:9', 87, 142, 0], ['EB-992F', 300, '16:9', 888, 1441, 1],
   ['EB-L610U', 500, '16:10', 1476, 2384, null], ['EB-L400U', 100, '16:10', 292, 474, -5],
   ['EB-L200W', 282, '16:10', 851, 1381, -9]].forEach(([id, i, r, mn, mx, b]) => {
    const d = dist(id, i, r);
    near(d.distWide * 100, mn, 1.5, `${id} ${i}" ${r} WIDE`);
    near(d.distTele * 100, mx, 1.5, `${id} ${i}" ${r} TELE`);
    if (b !== null) {
      const s = P(id).lens.shift.v[0] / 100;
      near((s * d.panel.h - d.screen.h / 2) / 10, b, 1.5, `${id} ${i}" ${r} 하단`);
    }
  });
  // L255F 사양서: 비율별 공식 (16:9 패널, 16:10·4:3 은 세로 맞춤)
  [['16:9', 2.9281, -3.418, 4.7337, -3.3404], ['16:10', 3.16543, -3.418, 5.11739, -3.3404],
   ['4:3', 3.58352, -3.418, 5.79328, -3.3404]].forEach(([r, aw, bw, at, bt]) => {
    const d = dist('EB-L250F', 120, r);
    near(d.distWide * 100, aw * 120 + bw, 0.5, `L250F ${r} WIDE`);
    near(d.distTele * 100, at * 120 + bt, 0.5, `L250F ${r} TELE`);
  });
});

test('한국 판매 기종 추가분: 사양서·매뉴얼 표 / 공식', () => {
  // [본체, 인치, 비율, 최소, 최대]  출처: L890 사양서 SE·SU 표, cpd-65860 표, PowerLite W55+ 표
  [['EB-L795SE', 400, '16:10', 695, 1189], ['EB-L790SU', 400, '16:10', 695, 1189], ['EB-L695SE', 500, '16:10', 558, 784],
   ['EB-FH08', 100, '16:9', 268, 322], ['EB-E12', 100, '4:3', 294, 590], ['EB-W55', 100, '16:10', 281, 338],
   ['EB-X52', 100, '4:3', 302, 363], ['EB-L895E', 300, '16:10', 884, 1429], ['EB-L270F', 100, '16:9', 290, 468]]
    .forEach(([id, i, r, mn, mx]) => {
      const d = dist(id, i, r);
      near(d.distWide * 100, mn, 1.5, `${id} ${i}" ${r} WIDE`);
      near(d.distTele * 100, mx, 1.5, `${id} ${i}" ${r} TELE`);
    });
  // L210SF 사양서 공식 (16:9): 거리 1.0443x-3.7059 / 1.40981x-3.7059, 렌즈 중심~스크린 하단 0.12976x / 0.39309x
  const d = dist('EB-L210SF', 100, '16:9');
  near(d.distWide * 100, 100.72, 0.1, 'L210SF WIDE');
  near(d.distTele * 100, 137.27, 0.1, 'L210SF TELE');
  const v = P('EB-L210SF').lens.shift.v;
  near((v[0] / 100 - 0.5) * d.panel.h / 10, 12.976, 0.2, 'L210SF WIDE 하단');
  near((v[1] / 100 - 0.5) * d.panel.h / 10, 39.309, 0.2, 'L210SF TELE 하단');
  // 제품 페이지 두 점 공식: W56S 50"·300" WIDE 64·394 cm, 1486G 65"·100" WIDE 39.2·61.3 cm
  near(dist('EB-W56S', 50, '16:10').distWide * 100, 64, 0.5, 'W56S 50"');
  near(dist('EB-W56S', 222, '16:10').distTele * 100, 394, 0.5, 'W56S 222" TELE');
  near(dist('EB-1486G', 100, '16:9').distWide * 100, 61.3, 0.5, '1486G 100"');
  near(dist('EB-L720U', 500, '16:10').distWide * 100, 1476, 1, 'L720U 500"');
  ['EB-W56S', 'EB-1486G', 'EB-L720U'].forEach((id) => assert.strictEqual(P(id).lens.shift, null, id));
});
