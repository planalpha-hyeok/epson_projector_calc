/*
 * 사양서 지원 화면 크기 범위
 */
const test = require('node:test');
const assert = require('node:assert');
const LENS_CLASSES = require('../js/data/lenses.js');
const { PROJECTORS } = require('../js/data/projectors.js');
const sr = require('../js/data/screen_range.js');

const P = (id) => PROJECTORS.find((p) => p.id === id);
const L = (p, id) => LENS_CLASSES[p.lensClass].lenses.find((l) => l.id === id);

test('범위 자료의 본체·렌즈 id가 실제 데이터에 있음', () => {
  Object.keys(sr.BY_MODEL).forEach((id) => {
    assert.ok(P(id), `${id} 없음`);
    assert.strictEqual(P(id).type, 'FIXED', `${id} 고정형 아님`);
  });
  sr.BY_LENS.forEach((g) => g.bodies.forEach((id) => {
    const p = P(id);
    assert.ok(p && p.type !== 'FIXED', `${id} 교체형 본체 없음`);
    Object.keys(g.lenses).forEach((lid) => assert.ok(L(p, lid), `${id} / ${lid} 렌즈 없음`));
  }));
  Object.values(sr.BY_MODEL).forEach((r) => assert.ok(r.min < r.max && r.src));
});

test('사양서 값 대조', () => {
  assert.deepStrictEqual([sr.rangeFor(P('EB-L895U')).min, sr.rangeFor(P('EB-L895U')).max], [50, 500]);
  assert.deepStrictEqual([sr.rangeFor(P('EB-L630SU')).min, sr.rangeFor(P('EB-L630SU')).max], [50, 200]);
  assert.deepStrictEqual([sr.rangeFor(P('EB-805F')).min, sr.rangeFor(P('EB-805F')).max], [65, 130]);
  assert.deepStrictEqual([sr.rangeFor(P('EB-735Fi')).min, sr.rangeFor(P('EB-735Fi')).max], [65, 100]);
  const pu = P('EB-PU2220B');
  assert.strictEqual(sr.rangeFor(pu, L(pu, 'ELPLX02')).min, 100);
  assert.strictEqual(sr.rangeFor(pu, L(pu, 'ELPLM15')).min, 60);
  const g = P('EB-G7900U');
  assert.strictEqual(sr.rangeFor(g, L(g, 'ELPLX01')).min, 92);
});

test('경고: 범위 밖만, 자료 없는 기종은 검사 안 함', () => {
  const p = P('EB-L630SU');
  assert.strictEqual(sr.check(p, null, 150), null);
  assert.strictEqual(sr.check(p, null, 200.3), null, '반올림 여유');
  assert.match(sr.check(p, null, 250), /50~200인치/);
  assert.match(sr.check(p, null, 40), /현재 40인치/);
  assert.strictEqual(sr.check(P('EB-2250U'), null, 1000), null);
  const q = P('EB-PU2010B');
  assert.strictEqual(sr.check(q, L(q, 'ELPLM15'), 20), null, '확인 안 된 본체');
});
