/*
 * 입력값 저장·공유 링크: 형식 검사
 */
const test = require('node:test');
const assert = require('node:assert');
const persist = require('../js/persist.js');

test('공유 링크: 입력값을 넣고 다시 읽으면 같은 값', () => {
  const snap = { mode: 'DIST', ratioTouched: true,
    fields: { projectorSelect: 'EB-L895U', screenRatio: '16:9', unitSelect: 'mm', distInput: '5200', modelSearch: 'L89', inchInput: '' } };
  const s = persist.decode('#' + persist.encode(snap));
  assert.strictEqual(s.mode, 'DIST');
  assert.strictEqual(s.ratioTouched, true);
  assert.deepStrictEqual(s.fields, { projectorSelect: 'EB-L895U', screenRatio: '16:9', unitSelect: 'mm', distInput: '5200', modelSearch: 'L89' });
});

test('공유 링크: 허용하지 않은 칸·형식은 버림', () => {
  const s = persist.decode('#mode=HACK&inchInput=1e9&projectorSelect=<script>&foo=1&gainInput=1.2');
  assert.strictEqual(s.mode, undefined);
  assert.deepStrictEqual(s.fields, { gainInput: '1.2' });
  assert.strictEqual(persist.decode(''), null);
  assert.strictEqual(persist.decode('#foo=1'), null);
});
