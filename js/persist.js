/*
 * 입력값 저장(이 기기) + 공유 링크
 *   - 저장: localStorage. 막힌 환경(사생활 보호 모드 등)에서는 저장 없이 동작.
 *   - 공유: 주소 # 뒤에 입력값을 붙인 링크. 받은 사람이 열면 같은 입력으로 계산.
 *   - 읽어 온 값은 허용한 칸·형식만 받아들임 (그 외는 버림).
 */
(function (root) {
  const KEY = 'epc.inputs.v1';

  // 저장·공유하는 입력칸 id
  const SELECTS = ['seriesSelect', 'projectorSelect', 'lensSelect', 'screenRatio', 'unitSelect', 'mountSelect'];
  const NUMBERS = ['inchInput', 'distInput', 'customWidth', 'customHeight', 'screenBottomInput', 'ceilingInput',
    'roomWidth', 'roomDepth', 'screenFromLeft', 'matchDistInput', 'planLensY', 'planLensX', 'planDist',
    'blendCols', 'blendRows', 'blendOverlap', 'lumenInput', 'gainInput', 'ambientInput'];
  const TEXTS = ['modelSearch'];
  const MODES = ['INCH', 'CUSTOM', 'DIST'];

  const NUM_RE = /^-?\d{0,7}(\.\d{0,4})?$/;
  const SELECT_RE = /^[A-Za-z0-9:_\-.]{1,40}$/;

  /** 허용한 칸·형식만 남김 */
  function clean(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const out = { fields: {} };
    if (MODES.includes(obj.mode)) out.mode = obj.mode;
    if (obj.ratioTouched === true || obj.ratioTouched === '1') out.ratioTouched = true;
    const f = obj.fields || {};
    SELECTS.forEach((id) => { if (typeof f[id] === 'string' && SELECT_RE.test(f[id])) out.fields[id] = f[id]; });
    NUMBERS.forEach((id) => { if (typeof f[id] === 'string' && NUM_RE.test(f[id])) out.fields[id] = f[id]; });
    TEXTS.forEach((id) => { if (typeof f[id] === 'string' && f[id].length <= 30) out.fields[id] = f[id]; });
    return out;
  }

  /** 입력값 → 링크용 문자열 (빈 칸은 뺌) */
  function encode(snap) {
    const s = clean(snap);
    const q = new URLSearchParams();
    if (s.mode) q.set('mode', s.mode);
    if (s.ratioTouched) q.set('ratioTouched', '1');
    Object.keys(s.fields).forEach((id) => { if (s.fields[id] !== '') q.set(id, s.fields[id]); });
    return q.toString();
  }

  /** 링크 # 뒤 문자열 → 입력값. 내용이 없으면 null */
  function decode(hash) {
    const str = String(hash || '').replace(/^#/, '');
    if (!str) return null;
    const q = new URLSearchParams(str);
    const fields = {};
    [...SELECTS, ...NUMBERS, ...TEXTS].forEach((id) => { if (q.has(id)) fields[id] = q.get(id); });
    const s = clean({ mode: q.get('mode'), ratioTouched: q.get('ratioTouched'), fields });
    return s && (s.mode || Object.keys(s.fields).length) ? s : null;
  }

  function save(snap) {
    try { root.localStorage.setItem(KEY, JSON.stringify(clean(snap))); } catch (e) { /* 저장 불가 환경 */ }
  }

  function load() {
    try { return clean(JSON.parse(root.localStorage.getItem(KEY) || 'null')); } catch (e) { return null; }
  }

  const api = { SELECTS, NUMBERS, TEXTS, clean, encode, decode, save, load };
  root.EPC = root.EPC || {};
  root.EPC.persist = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
