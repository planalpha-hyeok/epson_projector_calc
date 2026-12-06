/*
 * 사양서 지원 화면 크기 범위 (인치, 패널 비율 기준 대각선)
 *
 * - 고정 렌즈: 사양서 "Screen size / Image size" 항목
 * - 교체형: 사양서 렌즈별 투사거리 표에 실린 최소·최대 화면 크기
 * - 사양서로 확인한 본체만 넣었다. 목록에 없는 본체·렌즈는 검사하지 않는다.
 */
(function (root) {
  const r = (min, max, src, note) => ({ min, max, src, note: note || '' });

  // ---- 고정 렌즈 본체 ----
  const S_L735 = '엡손 사양서 EB-L735U/L730U/L635SU/L630SU/L630U/L530U/L520U series v1.04 / 엡손 미국 사양 페이지';
  const S_L630U = '엡손 호주 EB-L630U 제품 사양 페이지 (Screen size 50" - 500")';
  const S_L770 = '엡손 사양서 EB-L775U/L770U/L570U';
  const S_L890 = '엡손 사양서 EB-L890E/L895E/L890U/L895U/L790U/L690U Rev01';
  const S_L260 = '엡손 사양서 EB-L265F/L260F/L210W Rev01';
  const S_805 = '엡손 PowerLite 800F/805F User\'s Guide (General Projector Specifications)';
  const S_770 = '엡손 BrightLink 760Wi/770Fi User\'s Guide (General Projector Specifications)';
  const S_735 = '엡손 사양서 EB-755F/750F/735F/735Fi/725Wi/725W Rev1.1';
  const S_810 = '엡손 사양서 EB-815E/810E Rev02';
  const S_1485 = '엡손 EB-1485Fi 사양서';
  const S_1960 = '엡손 사용설명서 EB-1960/1950/1940W/1930 User\'s Guide Rev.A';
  const S_X31 = '엡손 사용설명서 EB-S31/X31 계열 User\'s Guide';
  const S_2265 = '엡손 사용설명서 PowerLite 975W/2040~2265U User\'s Guide (Image size)';
  const S_2042 = '엡손 사용설명서 PowerLite 2042/2142W/2247U User\'s Guide (Image size)';
  const S_992 = '엡손 사용설명서 PowerLite E20/X49/W49/982W/992F User\'s Guide (Image size)';
  const S_L615 = '엡손 사용설명서 PowerLite L400U/L510U/L610U User\'s Guide (Image size)';
  const S_L255 = '엡손 사양서 EB-L255F/L250F/L200F/L200W/L200X Rev.1.1 (Screen size)';
  const S_L890S = S_L890 + ' (SE·SU 투사거리 표 범위)';
  const S_L210S = '엡손 사양서 EB-L210SF/L210SW Rev1.0 (Screen size)';
  const S_L270 = '엡손 사용설명서 PowerLite L210W/L260F/L265F/L270F User\'s Guide (Image size)';
  const S_65860 = '엡손 사용설명서 EB-992F/FH08/X52/E12 계열 User\'s Guide (cpd-65860, 투사거리 표 범위)';
  const S_W55 = '엡손 사용설명서 PowerLite W55+ 계열 User\'s Guide (Image size)';
  const S_KR = (m) => `엡손 한국 제품 페이지 ${m} 사양`;
  const N_MB62 = (lo, hi) => `벽걸이 금구 ELPMB62 사용 시 ${lo}~${hi}인치`;

  const BY_MODEL = {
    'EB-L895U': r(50, 500, S_L890), 'EB-L890U': r(50, 500, S_L890),
    'EB-L790U': r(50, 500, S_L890), 'EB-L690U': r(50, 500, S_L890),
    'EB-L770U': r(50, 500, S_L770), 'EB-L570U': r(50, 500, S_L770),
    'EB-L735U': r(50, 500, S_L735), 'EB-L730U': r(50, 500, S_L735),
    'EB-L530U': r(50, 500, S_L735), 'EB-L520U': r(50, 500, S_L735),
    'EB-L630U': r(50, 500, S_L630U),
    'EB-L635SU': r(50, 200, S_L735), 'EB-L630SU': r(50, 200, S_L735),
    'EB-L260F': r(31, 310, S_L260), 'EB-L210W': r(30, 300, S_L260),
    'EB-810E': r(80, 160, S_810),
    'EB-805F': r(65, 130, S_805), 'EB-800F': r(65, 130, S_805),
    'EB-770F': r(60, 150, S_770, N_MB62(70.8, 143.6)), 'EB-770Fi': r(60, 150, S_770, N_MB62(70.8, 143.6)),
    'EB-760W': r(60, 150, S_770, N_MB62(68.3, 138.5)),
    'EB-755F': r(65, 120, S_735), 'EB-750F': r(65, 120, S_735),
    'EB-735Fi': r(65, 100, S_735), 'EB-725W': r(65, 120, S_735),
    'EB-1485Fi': r(65, 100, S_1485),
    'EB-1960': r(30, 300, S_1960), 'EB-X31': r(30, 300, S_X31),
    'EB-2265U': r(50, 300, S_2265), 'EB-2255U': r(50, 300, S_2265), 'EB-2250U': r(50, 300, S_2265),
    'EB-2165W': r(30, 300, S_2265), 'EB-2065': r(30, 300, S_2265), 'EB-2055': r(30, 300, S_2265),
    'EB-2155W': r(29, 280, S_2265), 'EB-2042': r(30, 300, S_2042),
    'EB-992F': r(30, 300, S_992), 'EB-982W': r(29, 280, S_992),
    'EB-L610U': r(50, 500, S_L615), 'EB-L510U': r(50, 500, S_L615), 'EB-L400U': r(50, 500, S_L615),
    'EB-L255F': r(40, 500, S_L255), 'EB-L250F': r(40, 500, S_L255), 'EB-L200F': r(40, 500, S_L255),
    'EB-L200W': r(29, 282, S_L255),
    'EB-L895E': r(50, 500, S_L890), 'EB-L775U': r(50, 500, S_L770),
    'EB-L795SE': r(60, 400, S_L890S), 'EB-L790SU': r(60, 400, S_L890S), 'EB-L695SE': r(80, 500, S_L890S),
    'EB-L210SF': r(55, 125, S_L210S), 'EB-L210SW': r(53, 120, S_L210S), 'EB-L270F': r(31, 310, S_L270),
    'EB-FH08': r(34, 337, S_65860), 'EB-X52': r(30, 300, S_65860),
    'EB-E12': r(15, 350, S_65860, 'WIDE 30~350인치, TELE 15~175인치'),
    'EB-W55': r(33, 320, S_W55),
    'EB-W56S': r(37, 300, S_KR('EB-W56S'), 'WIDE 50~300인치, TELE 37~222인치'),
    'EB-1486G': r(48, 100, S_KR('EB-1486G'), 'WIDE 65~100인치, TELE 48~74인치'),
    'EB-L720U': r(50, 500, S_KR('EB-L720U'))
  };

  // ---- 교체형: 본체 그룹별 렌즈 범위 (def = 목록에 없는 렌즈) ----
  const BY_LENS = [
    {
      bodies: ['EB-PU2220B', 'EB-PU2216B', 'EB-PU2213B', 'EB-PU2120W', 'EB-PU2116W', 'EB-PU2113W',
        'EB-L1755U', 'EB-L1750U', 'EB-L1505UH', 'EB-L1500UH'],
      src: '엡손 사양서 EB-PU2220B series Rev.03 / EB-L1755U series 투사거리 표',
      lenses: { ELPLX02: [100, 1000], ELPLX02S: [100, 1000], ELPLU03S: [80, 1000], ELPLM08: [80, 1000] },
      def: [60, 1000]
    },
    {
      bodies: ['EB-PQ2220B', 'EB-PQ2216B', 'EB-PQ2213B'],
      src: '엡손 사양서 EB-PQ2220B series 투사거리 표',
      lenses: { ELPLX02: [100, 1000], ELPLU03S: [80, 1000], ELPLM08: [80, 1000] },
      def: [60, 1000]
    },
    {
      bodies: ['EB-L30000U'],
      src: '엡손 사양서 EB-L30000U 투사거리 표',
      lenses: { ELPLX03: [120, 1000] },
      def: [100, 1000]
    },
    {
      bodies: ['EB-L1075U', 'EB-L1070U', 'EB-L1050U', 'EB-G7905U', 'EB-G7900U', 'EB-G7500U', 'EB-G7400U'],
      src: '엡손 사양서 EB-L1075U/L1070U series, EB-G7905U/G7900U series 투사거리 표',
      lenses: { ELPLX01: [92, 1000], ELPLU03S: [80, 1000], ELPLU04: [46, 1000], ELPLR04: [46, 1000] },
      def: [50, 1000]
    }
  ];

  /**
   * 본체·렌즈의 지원 화면 크기. 자료 없으면 null
   * @returns {{min:number,max:number,src:string,note:string}|null}
   */
  function rangeFor(p, lens) {
    if (!p) return null;
    if (p.type === 'FIXED') return BY_MODEL[p.id] || null;
    if (!lens) return null;
    const g = BY_LENS.find((x) => x.bodies.includes(p.id));
    if (!g) return null;
    const v = g.lenses[lens.id] || g.def;
    return r(v[0], v[1], g.src);
  }

  /** 범위 밖이면 경고 문구, 아니면 null (panelInch: 패널 비율 기준 대각선) */
  function check(p, lens, panelInch) {
    const rg = rangeFor(p, lens);
    if (!rg || !(panelInch > 0)) return null;
    const EPS = 0.5; // 반올림 여유
    if (panelInch >= rg.min - EPS && panelInch <= rg.max + EPS) return null;
    const now = Math.round(panelInch * 10) / 10;
    const note = rg.note ? ` (${rg.note})` : '';
    return `[화면 크기] 사양서 지원 범위(${rg.min}~${rg.max}인치, 패널 비율 기준)를 벗어납니다. 현재 ${now}인치${note}. 출처: ${rg.src}`;
  }

  const api = { BY_MODEL, BY_LENS, rangeFor, check };
  root.EPC = root.EPC || {};
  root.EPC.screenRange = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
