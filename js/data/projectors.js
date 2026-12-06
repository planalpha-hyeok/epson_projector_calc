/*
 * 프로젝터 본체 데이터
 *
 * 교체형(INTERCHANGEABLE): lensClass 로 js/data/lenses.js 의 패널 등급을 지정.
 *   - 모든 교체형 본체는 엡손 공식 사양서/매뉴얼로 렌즈 공식을 확인함 (lenses.js source 참고).
 * 고정형(FIXED): 내장 렌즈 거리 공식/시프트를 직접 기록 (fv, 엡손 사양서로 확인).
 *   - 공식 사양서를 찾지 못한 기종은 광학 수치 없이 등록하고 계산하지 않음 (fx, noData: true).
 *
 * 밝기(Normal 모드)·무게: 각 기종 엡손 사양서 값. 사양서가 없는 기종은 '자료 없음'.
 *   무게 괄호 안은 사양서의 측정 조건 (렌즈 제외 등).
 */
(function (root) {
  const SERIES = [
    { id: 'ALL', label: '전체 시리즈' },
    { id: 'PQ_4K', label: '4K 고광량 레이저 (EB-PQ2000 / PQ2200)' },
    { id: 'PU_HIGH', label: '고광량 레이저 (EB-PU2010 / PU2100 / PU2200)' },
    { id: 'PU_STD', label: '중대형 렌즈교체형 레이저 (EB-PU1000 / EB-L1000)' },
    { id: 'FLAGSHIP', label: '초고광속 (EB-L20000U / L25000U / L30000U / L12000Q)' },
    { id: 'G_SERIES', label: '설치형 G 시리즈 (EB-G7000)' },
    { id: 'FIXED_LASER', label: '회의실/강의실 레이저 고정형 (EB-L895U / L700 / L600 / L500 / L400)' },
    { id: 'SMALL_LASER', label: '소형 레이저 (EB-L260F / L210W / L200)' },
    { id: 'UST', label: '초단초점 (EB-810E / 800F / 770F / 735Fi / 1485Fi)' },
    { id: 'FIXED_LAMP', label: '램프형 (EB-1960, EB-X31, EB-2250U 등)' }
  ];

  const NOTE_FIXED = '공식 사양서를 찾지 못해 투사거리·시프트를 계산하지 않습니다. 해당 기종 매뉴얼을 확인하세요.';


  // 교체형 본체 생성
  const ic = (id, series, lm, res, aspect, wt, lensClass, note) => ({
    id, model: id, series, lm, res, nativeAspect: aspect, wt,
    type: 'INTERCHANGEABLE', lensClass, verified: true, note: note || ''
  });

  /*
   * 공식 사양서로 확인한 고정 렌즈 기종
   *   o.wide / o.tele: [a, b]  거리(cm) = a × 화면 크기(인치, 패널 비율 기준) + b
   *   o.shift: 수직/수평 시프트 범위(%). 시프트가 없는 기종은 [x, x] 로 고정 위치를 나타냄
   *   o.ust: 초단초점 사양서의 b, c (mm) = k × 인치 + c0  (WIDE, TELE 각각)
   */
  const fv = (id, model, series, lm, res, aspect, wt, o) => {
    const [w, h] = aspect.split(':').map(Number);
    const widthPerInch = 2.54 * w / Math.sqrt(w * w + h * h); // cm
    const tr = (a) => Math.round(a / widthPerInch * 100) / 100;
    return {
      id, model, series, lm, res, nativeAspect: aspect, wt, type: 'FIXED',
      lens: {
        id: 'BUILTIN', name: '내장 렌즈',
        // 초단초점의 a 는 렌즈가 아닌 사양서 그림 기준점까지의 거리라서 투사비로 환산하지 않음
        trText: series === 'UST' ? '' : o.wide[0] === o.tele[0] ? `${tr(o.wide[0])}` : `${tr(o.wide[0])} - ${tr(o.tele[0])}`,
        wide: { a: o.wide[0], b: o.wide[1] }, tele: { a: o.tele[0], b: o.tele[1] },
        shift: o.shift || null, shiftNote: o.shiftNote || '', zoomNote: o.zoomNote || '', ust: o.ust || null
      },
      verified: true, source: o.source, note: o.note || ''
    };
  };

  // ---- 공식 사양서 값 ----
  const SRC_L735 = '엡손 사양서 EB-L735U/L730U/L635SU/L630SU/L630U/L530U/L520U series v1.04';
  const SRC_L770 = '엡손 사양서 EB-L775U/L770U/L570U';
  const SRC_L890 = '엡손 사양서 EB-L890E/L895E/L890U/L895U/L790U/L690U Rev01';
  const SRC_L260 = '엡손 사양서 EB-L265F/L260F/L210W Rev01';
  const SRC_805 = '엡손 사양서 EB-805F/800F Rev02, EB-1485Fi (공식 동일)';
  const SRC_770 = '엡손 사양서 EB-775F/770Fi/770F/760Wi/760W Rev01';
  const SRC_735 = '엡손 사양서 EB-755F/750F/735F/735Fi/725Wi/725W Rev1.1';
  const SRC_810 = '엡손 사양서 EB-815E/810E Rev02';
  const SRC_1960 = '엡손 사용설명서 EB-1960/1950/1940W/1930 User\'s Guide Rev.A (투사거리 p.130), 밝기는 엡손 호주 제품 페이지';
  const DIGITAL = 'WIDE~TELE 범위는 디지털 줌(영상 축소)입니다. TELE 쪽으로 갈수록 화질이 떨어집니다.';
  const UST_NOTE = '초단초점은 렌즈 시프트가 없습니다. 거리 a 와 높이 b, c 는 사양서 그림의 기준점 기준입니다.';
  const STD = { wide: [2.95848, -3.5728], tele: [4.7743, -3.5078] };
  const O_L735 = Object.assign({}, STD, { shift: { v: [-50, 50], h: [-20, 20] }, source: SRC_L735 });
  const O_SU = { wide: [1.76148, -3.00768], tele: [2.378, -4.06037], shift: { v: [-50, 50], h: [-20, 20] },
    zoomNote: DIGITAL, source: SRC_L735 };
  const O_L520 = Object.assign({}, STD, { shift: { v: [46.4, 46.4], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 매뉴얼 표(500" 에서 렌즈 중심이 스크린 하단보다 24 cm 위)에서 환산한 고정값', source: SRC_L735 });
  // L895U 계열: 사양서 공식 2.96 x - 3.57 / 4.77 x - 3.51 (16:10), 시프트 상하 ±50% · 좌우 ±20%
  // L890 사양서 공식(2.96x-3.57 / 4.77x-3.51)은 STD 를 반올림한 값. 사양서 투사거리 표는 STD 로 계산해야 일치 (300" 1429 cm)
  // EB-1960: 사용설명서에 공식(a, b)이 없어 p.130 4:3 투사거리 표 10행을 직선 근사 (표와 차이 최대 0.6 cm)
  //   수직 위치: 표의 렌즈 중심~스크린 하단 값(100" -16 cm 등)에서 환산한 고정값 39.5%
  const O_1960 = { wide: [2.8552, -2.6514], tele: [4.63, -2.7843], shift: { v: [39.5, 39.5], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사용설명서 표의 렌즈 중심~스크린 하단 값에서 환산한 고정값',
    zoomNote: '거리 공식은 사용설명서 투사거리 표를 직선 근사한 값 (표와 차이 1 cm 이내)', source: SRC_1960 };
  // EB-X31: 사용설명서(EB-S31/X31/X36/W32/U32 등 공용) p.149~150 XGA 4:3 표 10행을 직선 근사 (표와 차이 최대 0.5 cm)
  //   수직 위치: 표의 렌즈 중심~스크린 하단 값(100" -17 cm 등)에서 환산한 고정값 38.9%
  const SRC_X31 = '엡손 사용설명서 EB-S31/X31/X36/W32/U32/S130/X130/W130/U130 User\'s Guide (투사거리 p.149~150), 밝기·키스톤은 엡손 호주 제품 사양 페이지';
  const O_X31 = { wide: [3.048, -2.7518], tele: [3.6597, -2.9284], shift: { v: [38.9, 38.9], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사용설명서 표의 렌즈 중심~스크린 하단 값에서 환산한 고정값',
    zoomNote: '광학 줌 1.2배. 거리 공식은 사용설명서 투사거리 표를 직선 근사한 값 (표와 차이 1 cm 이내)', source: SRC_X31 };
  const O_L890 = Object.assign({}, STD, { shift: { v: [-50, 50], h: [-20, 20] }, source: SRC_L890 });
  const O_L770 = Object.assign({}, STD, { shift: { v: [-50, 50], h: null },
    shiftNote: '수직 범위는 매뉴얼 투사거리 표(렌즈 중심~스크린 하단)에서 환산. 수평 시프트 수치는 사양서에서 확인하지 못함', source: SRC_L770 });
  const O_L260F = { wide: [2.9314, -2.8612], tele: [4.712, -2.9508], shift: { v: [49.7, 49.7], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사양서의 렌즈 중심~스크린 하단 공식(-0.0039×인치)에서 환산한 고정값', source: SRC_L260 };
  const O_L210W = { wide: [3.0376, -2.6928], tele: [4.883, -2.9478], shift: { v: [47.6, 47.6], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사양서의 렌즈 중심~스크린 하단 공식(-0.03197×인치)에서 환산한 고정값', source: SRC_L260 };
  const ust = (bw, bt, cw, ct, c0) => ({ b: [[bw, c0], [bt, c0]], c: [[cw, c0], [ct, c0]] });
  const O_805 = { wide: [0.6332, -2.0027], tele: [0.85482, -2.0027], zoomNote: DIGITAL, shiftNote: UST_NOTE,
    ust: ust(1.6214, 4.3682, 14.0741, 16.8208, 0), source: SRC_805 };
  const O_770 = { wide: [0.63069, -5.30074], tele: [0.85143, -5.30074], zoomNote: DIGITAL, shiftNote: UST_NOTE,
    ust: ust(2.9767, 6.1978, 15.4294, 18.6505, -62.67), source: SRC_770 };
  const O_760 = { wide: [0.65352, -5.24359], tele: [0.88225, -5.24359], zoomNote: DIGITAL, shiftNote: UST_NOTE,
    ust: ust(2.8051, 6.1428, 16.2671, 19.6048, -62.67), source: SRC_770 };
  const O_755 = { wide: [0.60086, -1.7605], tele: [0.81116, -1.7605], zoomNote: DIGITAL, shiftNote: UST_NOTE,
    ust: ust(3.1082, 6.3753, 15.5609, 18.8279, -62.67), source: SRC_735 };
  const O_725 = { wide: [0.618, -1.6422], tele: [0.8343, -1.6422], zoomNote: DIGITAL, shiftNote: UST_NOTE,
    ust: ust(2.8051, 6.1428, 16.2671, 19.6048, -62.67), source: SRC_735 };
  const O_810 = { wide: [0.37435, -2.13581], tele: [0.50538, -2.13581], shiftNote: '초단초점. 높이 관련 공식은 사양서에서 확인하지 못함', source: SRC_810 };

  // ---- 엡손 미국 매뉴얼(PowerLite 동일 기종) 투사거리 표 / 엡손 유럽 사양서 ----
  //   표만 있는 기종은 표의 패널 비율 행을 직선 근사. 수직 위치는 표의 렌즈 중심~스크린 하단 값에서 환산
  const FIX_NOTE = '렌즈 시프트 없음. 수직 위치는 매뉴얼 표의 렌즈 중심~스크린 하단 값에서 환산한 고정값';
  const FIT_NOTE = (n) => `거리 공식은 매뉴얼 투사거리 표(${n}행)를 직선 근사한 값 (표와 차이 1 cm 이내)`;
  const SRC_2265 = '엡손 사용설명서 PowerLite 975W/2040/2055/2065/2140W/2155W/2165W/2245U/2250U/2255U/2265U User\'s Guide (Projection Distance, 사양) — 미국판 동일 기종';
  const SRC_2042 = '엡손 사용설명서 PowerLite 2042/2142W/2247U User\'s Guide (Projection Distance, 사양) — 미국판 동일 기종';
  const SRC_992 = '엡손 사용설명서 PowerLite E20/X49/W49/118/119W/982W/992F/1288 User\'s Guide (Projection Distance, 사양) — 미국판 동일 기종';
  const SRC_L615 = '엡손 사용설명서 PowerLite L400U/L500W/L510U/L610/L610U/L610W/L615U User\'s Guide (Projection Distance, 사양) — 미국판 동일 기종';
  const SRC_L255 = '엡손 사양서 EB-L255F/L250F/L200F/L200W/L200X Rev.1.1 (Projection Distance Formula)';
  // 2165W/2250U/2255U/2265U: 표 4행 (50·80·100·150")
  const O_2265 = { wide: [3.0, -4.0], tele: [4.9491, -4.1604], shift: { v: [41.0, 41.0], h: [0, 0] },
    shiftNote: FIX_NOTE, zoomNote: FIT_NOTE(4), source: SRC_2265 };
  // 982W / 2155W: 두 매뉴얼의 표 값이 같음. 982W 표 8행으로 근사 (982W 표의 35"·100" 행은 오기로 보여 제외)
  const O_982 = { wide: [3.028, -2.866], tele: [4.9059, -2.5441], shift: { v: [47.5, 47.5], h: [0, 0] },
    shiftNote: FIX_NOTE, zoomNote: FIT_NOTE(8), source: SRC_992 };
  const O_2155 = Object.assign({}, O_982, { source: SRC_2265 + ' / 표 값이 같은 982W 표로 근사' });
  // 2042 / 2055 / 2065: 표 값이 EB-1960 표와 같아 EB-1960 공식(10행 근사) 사용
  //   2042 매뉴얼 표 제목은 16:10 으로 적혀 있으나 값은 2065 의 4:3 표와 같음 (XGA 기종)
  const O_2065 = Object.assign({}, O_1960, { source: SRC_2265 + ' / 표 값이 EB-1960 과 같음' });
  const O_2042 = Object.assign({}, O_1960, { source: SRC_2042 + ' / 표 값이 EB-1960 과 같음' });
  const O_992 = { wide: [2.968, -2.2644], tele: [4.8107, -2.6462], shift: { v: [50.0, 50.0], h: [0, 0] },
    shiftNote: FIX_NOTE, zoomNote: FIT_NOTE(10), source: SRC_992 };
  // L400U / L510U / L610U: 표 값이 L630U 계열(STD)과 같음
  const O_L610 = Object.assign({}, STD, { shift: { v: [-50, 50], h: [-20, 20] }, source: SRC_L615 + ' / 표 값이 STD 공식과 같음' });
  const O_L400 = Object.assign({}, STD, { shift: { v: [46.4, 46.4], h: [0, 0] }, shiftNote: FIX_NOTE,
    source: SRC_L615 + ' / 표 값이 STD 공식과 같음' });
  // L255F/L250F/L200F (16:9), L200W (16:10): 사양서 공식. 수직 위치는 렌즈 중심~스크린 하단 공식에서 환산
  const O_L255 = { wide: [2.9281, -3.418], tele: [4.7337, -3.3404], shift: { v: [49.5, 49.5], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사양서의 렌즈 중심~스크린 하단 공식(-0.00649×인치)에서 환산한 고정값', source: SRC_L255 };
  const O_L200W = { wide: [3.0264, -2.76], tele: [4.90715, -2.7897], shift: { v: [47.6, 47.6], h: [0, 0] },
    shiftNote: '렌즈 시프트 없음. 수직 위치는 사양서의 렌즈 중심~스크린 하단 공식(-0.03197×인치)에서 환산한 고정값', source: SRC_L255 };

  // ---- 엡손 한국 판매 목록 대조 후 추가 기종 ----
  // L895E: L890 사양서 (L895U 와 같은 공식)
  // L795SE / L790SU / L695SE: L890 사양서의 SE·SU 투사거리 표를 직선 근사, 시프트는 사양서 값
  const O_L795S = { wide: [1.74498, -2.8162], tele: [2.98272, -4.4044], shift: { v: [-50, 50], h: [-20, 20] },
    zoomNote: '거리 공식은 사양서 투사거리 표를 직선 근사한 값 (표와 차이 1 cm 이내)', source: SRC_L890 + ' (SE·SU 투사거리 표)' };
  const O_L695SE = { wide: [1.12417, -3.7539], tele: [1.57431, -3.0331], shift: { v: [-50, 50], h: [-20, 20] },
    zoomNote: '거리 공식은 사양서 투사거리 표를 직선 근사한 값 (표와 차이 1 cm 이내)', source: SRC_L890 + ' (SE 투사거리 표)' };
  // L210SF (16:9) / L210SW (16:10): 유럽 사양서 공식. 렌즈 시프트 없음, 디지털 줌에 따라 수직 위치가 바뀜
  //   수직 위치: 사양서의 렌즈 중심~스크린 하단 공식(WIDE/TELE)에서 환산
  const SRC_L210S = '엡손 사양서 EB-L210SF/L210SW Rev1.0 (Projection Distance Formula, 유럽판)';
  const S_NOTE_L210S = (w, t) => `렌즈 시프트 없음. 수직 위치는 사양서의 렌즈 중심~스크린 하단 공식에서 환산 (WIDE ${w}%, TELE ${t}%). 디지털 줌 위치에 따라 이 범위 안의 한 값으로 고정됨`;
  const O_L210SF = { wide: [1.0443, -3.7059], tele: [1.40981, -3.7059], shift: { v: [60.4, 81.6], h: [0, 0] },
    shiftNote: S_NOTE_L210S(60.4, 81.6), zoomNote: DIGITAL, source: SRC_L210S };
  const O_L210SW = { wide: [1.0837, -3.6624], tele: [1.463, -3.6624], shift: { v: [61.8, 83.4], h: [0, 0] },
    shiftNote: S_NOTE_L210S(61.8, 83.4), zoomNote: DIGITAL, source: SRC_L210S };
  // L270F: 미국 매뉴얼 표 값이 L260F 와 같음
  const O_L270F = Object.assign({}, O_L260F, {
    source: '엡손 사용설명서 PowerLite L210W/L260F/L265F/L270F User\'s Guide (Projection Distance) — 미국판, 표 값이 L260F 와 같음' });
  // FH08 / E12 / X52: 엡손 사용설명서 cpd-65860 투사거리 표
  const SRC_65860 = '엡손 사용설명서 EB-992F/FH08/X52/E12 계열 User\'s Guide (cpd-65860, Projection Distance)';
  const O_FH08 = { wide: [2.71108, -2.8116], tele: [3.25219, -2.9096], shift: { v: [42.9, 42.9], h: [0, 0] },
    shiftNote: FIX_NOTE, zoomNote: '광학 줌 1.2배. ' + FIT_NOTE('16:9'), source: SRC_65860 };
  const O_E12 = { wide: [2.95953, -1.8751], tele: [5.91875, -1.875], shift: { v: [39.0, 39.0], h: [0, 0] },
    shiftNote: FIX_NOTE,
    zoomNote: '디지털 줌 1.0~2.0배 (TELE 쪽은 영상 축소). 매뉴얼 표의 TELE 값은 175" 까지만 있음. 거리 공식은 매뉴얼 표(4:3)를 직선 근사한 값',
    source: SRC_65860 };
  const O_X52 = Object.assign({}, O_X31, { source: SRC_65860 + ' / 표 값이 EB-X31 과 같음' });
  // W55: 미국 매뉴얼(PowerLite W55+) 16:10 표 10행 직선 근사
  const O_W55 = { wide: [2.84327, -2.7607], tele: [3.41144, -2.6421], shift: { v: [41.1, 41.1], h: [0, 0] },
    shiftNote: FIX_NOTE, zoomNote: '광학 줌 1.2배. ' + FIT_NOTE(10),
    source: '엡손 사용설명서 PowerLite W55+ 계열 User\'s Guide (Projection Distance) — 미국판 동일 기종' };
  // 아래 3기종은 매뉴얼 표를 구하지 못해 엡손 한국 제품 페이지의 최소·최대 화면/거리 두 점으로만 공식을 만듦.
  //   수직 위치 자료가 없어 설치 높이는 계산하지 않음 (shift 없음)
  const O_W56S = { wide: [1.32, -2.0], tele: [1.78378, -2.0], zoomNote: DIGITAL + ' 공식은 제품 페이지의 최소·최대 두 점으로 만든 값',
    shiftNote: '수직 위치(렌즈 중심~스크린 하단) 자료 없음',
    source: '엡손 한국 제품 페이지 EB-W56S 사양 (화면 크기 50"~300" / 37"~222", 거리 64~394 cm)' };
  const O_1486G = { wide: O_805.wide, tele: O_805.tele, zoomNote: DIGITAL,
    shiftNote: '초단초점. 높이(b, c) 자료 없음. 거리 a 의 기준점은 제품 페이지에 표시되지 않음',
    source: '엡손 한국 제품 페이지 EB-1486G 사양 (WIDE 65"~100" / TELE 48"~74", 거리 39.2~61.3 cm) — 값이 EB-805F/1485Fi 공식과 0.2 cm 이내로 일치' };
  const O_L720U = Object.assign({}, STD, {
    zoomNote: 'TELE 공식은 같은 계열(L730U 등) STD 공식을 적용. 제품 페이지에는 WIDE 거리만 있음',
    shiftNote: '렌즈 시프트 없음(제품 페이지). 수직 위치 자료 없음',
    source: '엡손 한국 제품 페이지 EB-L720U 사양 (50"~500", WIDE 1.44~14.76 m) — WIDE 값이 STD 공식과 일치' });

  // 고정형 본체 - 공식 사양서를 찾지 못한 기종. 광학 수치를 넣지 않고 계산하지 않는다 (noData).
  const fx = (id, model, series, lm, res, aspect, wt) => ({
    id, model, series, lm, res, nativeAspect: aspect, wt, type: 'FIXED',
    lens: null, noData: true, verified: false, note: NOTE_FIXED
  });

  const PROJECTORS = [
    // 4K 고광량 레이저 - 1.04" LCD
    ic('EB-PQ2220B', 'PQ_4K', '20,000 lm', '4K (3840x2160)', '16:9', '약 29.2 kg (렌즈 제외)', 'UHD_104'),
    ic('EB-PQ2216B', 'PQ_4K', '16,000 lm', '4K (3840x2160)', '16:9', '약 29.2 kg (렌즈 제외)', 'UHD_104'),
    ic('EB-PQ2213B', 'PQ_4K', '13,000 lm', '4K (3840x2160)', '16:9', '약 28.8 kg (렌즈 제외)', 'UHD_104'),
    ic('EB-PQ2010B', 'PQ_4K', '10,000 lm', '4K (3840x2160)', '16:9', '약 18.8 kg (렌즈 제외)', 'UHD_104'),
    ic('EB-PQ2008B', 'PQ_4K', '8,000 lm', '4K (3840x2160)', '16:9', '약 18.6 kg (렌즈 제외)', 'UHD_104'),

    // 고광량 레이저 - 1.03" LCD
    ic('EB-PU2220B', 'PU_HIGH', '20,000 lm', 'WUXGA (4KE)', '16:10', '약 24.4 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2216B', 'PU_HIGH', '16,000 lm', 'WUXGA (4KE)', '16:10', '약 24.2 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2213B', 'PU_HIGH', '13,000 lm', 'WUXGA (4KE)', '16:10', '약 23.7 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2120W', 'PU_HIGH', '20,000 lm', 'WUXGA (4KE)', '16:10', '약 24.4 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2116W', 'PU_HIGH', '16,000 lm', 'WUXGA (4KE)', '16:10', '약 24.3 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2113W', 'PU_HIGH', '13,000 lm', 'WUXGA (4KE)', '16:10', '약 23.8 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-PU2010B', 'PU_HIGH', '10,000 lm', 'WUXGA (4KE)', '16:10', '약 16.8 kg', 'WUXGA_103'),

    // 중대형 교체형 - PU1000 / L1000
    ic('EB-PU1008W', 'PU_STD', '8,500 lm', 'WUXGA (4KE)', '16:10', '약 16.3 kg', 'WUXGA_076'),
    ic('EB-PU1008B', 'PU_STD', '8,500 lm', 'WUXGA (4KE)', '16:10', '약 16.3 kg', 'WUXGA_076'),
    ic('EB-PU1007W', 'PU_STD', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 16.3 kg', 'WUXGA_076'),
    ic('EB-PU1007B', 'PU_STD', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 16.3 kg', 'WUXGA_076'),
    ic('EB-PU1006W', 'PU_STD', '6,000 lm', 'WUXGA (4KE)', '16:10', '약 15.4 kg', 'WUXGA_076'),
    ic('EB-L1755U', 'PU_STD', '15,000 lm', 'WUXGA (4KE)', '16:10', '약 22 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-L1750U', 'PU_STD', '15,000 lm', 'WUXGA (4KE)', '16:10', '약 22 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-L1505UH', 'PU_STD', '12,000 lm', 'WUXGA (4KE)', '16:10', '약 22 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-L1500UH', 'PU_STD', '12,000 lm', 'WUXGA (4KE)', '16:10', '약 22 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-L1405U', 'PU_STD', '8,000 lm', 'WUXGA (4KE)', '16:10', '약 19.5 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1300U', 'PU_STD', '8,000 lm', 'WUXGA (4KE)', '16:10', '약 19.5 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1200U', 'PU_STD', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 19.4 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1100U', 'PU_STD', '6,000 lm', 'WUXGA (4KE)', '16:10', '약 19.0 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1070U', 'PU_STD', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 15.6 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1075U', 'PU_STD', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 15.6 kg (렌즈 제외)', 'WUXGA_076'),
    ic('EB-L1050U', 'PU_STD', '5,500 lm', 'WUXGA (4KE)', '16:10', '약 15.6 kg (렌즈 제외)', 'WUXGA_076'),

    // 초고광속
    ic('EB-L30000U', 'FLAGSHIP', '30,000 lm', 'WUXGA (4KE)', '16:10', '약 63.8 kg (핸들 제외)', 'L25K'),
    ic('EB-L25000U', 'FLAGSHIP', '25,000 lm', 'WUXGA (4KE)', '16:10', '약 65.6 kg', 'L25K'),
    ic('EB-L20000U', 'FLAGSHIP', '20,000 lm', 'WUXGA (4KE)', '16:10', '약 49.6 kg (렌즈 제외)', 'WUXGA_103'),
    ic('EB-L12000Q', 'FLAGSHIP', '12,000 lm', 'Native 4K', '16:9', '약 51.3 kg (렌즈 제외)', 'UHD_104',
      '렌즈 공식은 PQ 사양서 값. L12000Q 매뉴얼의 렌즈별 최소·최대 거리와 0.3% 이내 일치함을 확인. 렌즈 시프트 수치는 미확인'),

    // G 시리즈 - 0.76" LCD
    ic('EB-G7905U', 'G_SERIES', '7,000 lm', 'WUXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),
    ic('EB-G7900U', 'G_SERIES', '7,000 lm', 'WUXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),
    ic('EB-G7500U', 'G_SERIES', '6,500 lm', 'WUXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),
    ic('EB-G7400U', 'G_SERIES', '5,500 lm', 'WUXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),
    ic('EB-G7200W', 'G_SERIES', '7,500 lm', 'WXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),
    ic('EB-G7000W', 'G_SERIES', '6,500 lm', 'WXGA', '16:10', '약 12.9 kg (ELPLM08 장착)', 'WUXGA_076'),

    // 회의실/강의실 레이저 고정형
    fv('EB-L770U', 'EB-L770U', 'FIXED_LASER', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 8.5 kg', O_L770),
    fv('EB-L775U', 'EB-L775U', 'FIXED_LASER', '7,000 lm', 'WUXGA (4KE)', '16:10', '약 8.5 kg', O_L770),
    fv('EB-L735U', 'EB-L735U', 'FIXED_LASER', '7,000 lm', 'WUXGA', '16:10', '약 8.4 kg', O_L735),
    fv('EB-L730U', 'EB-L730U', 'FIXED_LASER', '7,000 lm', 'WUXGA', '16:10', '약 8.4 kg', O_L735),
    fv('EB-L720U', 'EB-L720U', 'FIXED_LASER', '7,000 lm', 'WUXGA', '16:10', '자료 없음', O_L720U),
    fx('EB-L695U', 'EB-L695U', 'FIXED_LASER', '자료 없음', 'WUXGA', '16:10', '자료 없음'),
    fv('EB-L895U', 'EB-L895U', 'FIXED_LASER', '8,000 lm', 'WUXGA', '16:10', '약 8.5 kg', O_L890),
    fv('EB-L895E', 'EB-L895E', 'FIXED_LASER', '8,000 lm', 'WUXGA', '16:10', '약 8.5 kg', O_L890),
    fv('EB-L890U', 'EB-L890U', 'FIXED_LASER', '8,000 lm', 'WUXGA', '16:10', '약 8.5 kg', O_L890),
    fv('EB-L790U', 'EB-L790U', 'FIXED_LASER', '7,300 lm', 'WUXGA', '16:10', '약 8.2 kg', O_L890),
    fv('EB-L690U', 'EB-L690U', 'FIXED_LASER', '6,500 lm', 'WUXGA', '16:10', '약 8.2 kg', O_L890),
    fv('EB-L795SE', 'EB-L795SE (단초점)', 'FIXED_LASER', '7,000 lm', 'WUXGA', '16:10', '약 9.3 kg', O_L795S),
    fv('EB-L790SU', 'EB-L790SU (단초점)', 'FIXED_LASER', '7,000 lm', 'WUXGA', '16:10', '약 9.2 kg', O_L795S),
    fv('EB-L695SE', 'EB-L695SE (단초점)', 'FIXED_LASER', '6,000 lm', 'WUXGA', '16:10', '약 9.3 kg', O_L695SE),
    fv('EB-L635SU', 'EB-L635SU (단초점)', 'FIXED_LASER', '6,000 lm', 'WUXGA', '16:10', '약 8.4 kg', O_SU),
    fv('EB-L630SU', 'EB-L630SU (단초점)', 'FIXED_LASER', '6,000 lm', 'WUXGA', '16:10', '약 8.4 kg', O_SU),
    fv('EB-L630U', 'EB-L630U', 'FIXED_LASER', '6,200 lm', 'WUXGA', '16:10', '약 8.4 kg', O_L735),
    fv('EB-L570U', 'EB-L570U', 'FIXED_LASER', '5,200 lm', 'WUXGA (4KE)', '16:10', '약 8.3 kg', O_L770),
    fv('EB-L530U', 'EB-L530U', 'FIXED_LASER', '5,200 lm', 'WUXGA', '16:10', '약 8.2 kg', O_L735),
    fv('EB-L520U', 'EB-L520U', 'FIXED_LASER', '5,200 lm', 'WUXGA', '16:10', '약 7.7 kg', O_L520),
    fv('EB-L610U', 'EB-L610U', 'FIXED_LASER', '6,000 lm', 'WUXGA', '16:10', '약 8.5 kg', O_L610),
    fv('EB-L510U', 'EB-L510U', 'FIXED_LASER', '5,000 lm', 'WUXGA', '16:10', '약 8.5 kg', O_L610),
    fv('EB-L400U', 'EB-L400U', 'FIXED_LASER', '4,500 lm', 'WUXGA', '16:10', '약 7.8 kg', O_L400),

    // 소형 레이저 (일반 초점)
    fv('EB-L260F', 'EB-L260F', 'SMALL_LASER', '4,600 lm', 'Full HD', '16:9', '약 4.2 kg', O_L260F),
    fv('EB-L270F', 'EB-L270F', 'SMALL_LASER', '5,200 lm', 'Full HD', '16:9', '약 4.2 kg', O_L270F),
    fv('EB-L255F', 'EB-L255F', 'SMALL_LASER', '4,500 lm', 'Full HD', '16:9', '약 4.1 kg', O_L255),
    fv('EB-L250F', 'EB-L250F', 'SMALL_LASER', '4,500 lm', 'Full HD', '16:9', '약 4.1 kg', O_L255),
    fv('EB-L210W', 'EB-L210W', 'SMALL_LASER', '4,500 lm', 'WXGA', '16:10', '약 4.2 kg', O_L210W),
    fv('EB-L200W', 'EB-L200W', 'SMALL_LASER', '4,200 lm', 'WXGA', '16:10', '약 4.1 kg', O_L200W),
    fv('EB-L200F', 'EB-L200F', 'SMALL_LASER', '4,500 lm', 'Full HD', '16:9', '약 4.1 kg', O_L255),
    fv('EB-L210SF', 'EB-L210SF (단초점)', 'SMALL_LASER', '4,000 lm', 'Full HD', '16:9', '약 4.6 kg', O_L210SF),
    fv('EB-L210SW', 'EB-L210SW (단초점)', 'SMALL_LASER', '4,000 lm', 'WXGA', '16:10', '약 4.6 kg', O_L210SW),

    // 초단초점 (UST)
    fv('EB-810E', 'EB-810E (초단초점 4KE)', 'UST', '5,000 lm', '4K (4KE)', '16:9', '약 12.5 kg', O_810),
    fv('EB-805F', 'EB-805F (초단초점)', 'UST', '5,000 lm', 'Full HD', '16:9', '약 9.4 kg (케이블 커버 제외)', O_805),
    fv('EB-800F', 'EB-800F (초단초점)', 'UST', '5,000 lm', 'Full HD', '16:9', '약 9.4 kg (케이블 커버 제외)', O_805),
    fv('EB-770F', 'EB-770F (초단초점)', 'UST', '4,100 lm', 'Full HD', '16:9', '약 5.9 kg', O_770),
    fv('EB-770Fi', 'EB-770Fi (전자칠판 UST)', 'UST', '4,100 lm', 'Full HD', '16:9', '약 6.0 kg', O_770),
    fv('EB-760W', 'EB-760W (초단초점)', 'UST', '4,100 lm', 'WXGA', '16:10', '약 5.9 kg', O_760),
    fv('EB-755F', 'EB-755F (초단초점)', 'UST', '3,600 lm', 'Full HD', '16:9', '약 5.7 kg', O_755),
    fv('EB-750F', 'EB-750F (초단초점)', 'UST', '3,600 lm', 'Full HD', '16:9', '약 5.7 kg', O_755),
    fv('EB-735Fi', 'EB-735Fi (전자칠판 UST)', 'UST', '3,600 lm', 'Full HD', '16:9', '약 5.8 kg', O_755),
    fv('EB-725W', 'EB-725W (초단초점)', 'UST', '4,000 lm', 'WXGA', '16:10', '약 5.7 kg', O_725),
    fv('EB-1485Fi', 'EB-1485Fi (전자칠판 UST)', 'UST', '5,000 lm', 'Full HD', '16:9', '약 9.3 kg (케이블 커버 제외)', O_805),
    fv('EB-1486G', 'EB-1486G (초단초점)', 'UST', '자료 없음', 'Full HD', '16:9', '자료 없음', O_1486G),

    // 램프형
    fv('EB-X31', 'EB-X31', 'FIXED_LAMP', '3,300 lm', 'XGA', '4:3', '약 2.4 kg', O_X31),
    fv('EB-X52', 'EB-X52', 'FIXED_LAMP', '3,800 lm', 'XGA', '4:3', '약 2.5 kg', O_X52),
    fv('EB-E12', 'EB-E12', 'FIXED_LAMP', '3,600 lm', 'XGA', '4:3', '약 2.4 kg', O_E12),
    fv('EB-FH08', 'EB-FH08', 'FIXED_LAMP', '3,600 lm', 'Full HD', '16:9', '약 2.7 kg', O_FH08),
    fv('EB-W55', 'EB-W55', 'FIXED_LAMP', '4,000 lm', 'WXGA', '16:10', '약 2.6 kg', O_W55),
    fv('EB-W56S', 'EB-W56S (단초점)', 'FIXED_LAMP', '3,700 lm', 'WXGA', '16:10', '약 3.1 kg', O_W56S),
    fv('EB-1960', 'EB-1960', 'FIXED_LAMP', '5,000 lm', 'XGA', '4:3', '약 3.7 kg', O_1960),
    fv('EB-2265U', 'EB-2265U', 'FIXED_LAMP', '5,500 lm', 'WUXGA', '16:10', '약 4.7 kg', O_2265),
    fv('EB-2255U', 'EB-2255U', 'FIXED_LAMP', '5,000 lm', 'WUXGA', '16:10', '약 4.7 kg', O_2265),
    fv('EB-2250U', 'EB-2250U', 'FIXED_LAMP', '5,000 lm', 'WUXGA', '16:10', '자료 없음', O_2265),
    fv('EB-2165W', 'EB-2165W', 'FIXED_LAMP', '5,500 lm', 'WXGA', '16:10', '약 4.6 kg', O_2265),
    fv('EB-2155W', 'EB-2155W', 'FIXED_LAMP', '5,000 lm', 'WXGA', '16:10', '약 4.3 kg', O_2155),
    fv('EB-2065', 'EB-2065', 'FIXED_LAMP', '5,500 lm', 'XGA', '4:3', '약 4.4 kg', O_2065),
    fv('EB-2055', 'EB-2055', 'FIXED_LAMP', '5,000 lm', 'XGA', '4:3', '자료 없음', O_2065),
    fv('EB-2042', 'EB-2042', 'FIXED_LAMP', '4,400 lm', 'XGA', '4:3', '약 3.1 kg', O_2042),
    fv('EB-992F', 'EB-992F', 'FIXED_LAMP', '4,000 lm', 'Full HD', '16:9', '약 3.1 kg', O_992),
    fv('EB-982W', 'EB-982W', 'FIXED_LAMP', '4,200 lm', 'WXGA', '16:10', '약 3.1 kg', O_982),
    fx('EB-FH52', 'EB-FH52', 'FIXED_LAMP', '자료 없음', 'Full HD', '16:9', '자료 없음'),
    fx('EB-W51', 'EB-W51', 'FIXED_LAMP', '자료 없음', 'WXGA', '16:10', '자료 없음'),
    fx('EB-X51', 'EB-X51', 'FIXED_LAMP', '자료 없음', 'XGA', '4:3', '자료 없음'),
    fx('EB-E01', 'EB-E01', 'FIXED_LAMP', '자료 없음', 'XGA', '4:3', '자료 없음'),
    // 아래 기종은 공식 자료끼리 값이 다르거나(972, X500KG, X550KG) 거리 공식 자료가 없어(994F, U50) 계산하지 않음
    fx('EB-972', 'EB-972', 'FIXED_LAMP', '자료 없음', 'XGA', '4:3', '자료 없음'),
    fx('EB-X500KG', 'EB-X500KG', 'FIXED_LAMP', '자료 없음', 'XGA', '4:3', '자료 없음'),
    fx('EB-X550KG', 'EB-X550KG', 'FIXED_LAMP', '자료 없음', 'XGA', '4:3', '자료 없음'),
    fx('EB-994F', 'EB-994F', 'FIXED_LAMP', '자료 없음', 'Full HD', '16:9', '자료 없음'),
    fx('EB-U50', 'EB-U50', 'FIXED_LAMP', '자료 없음', 'WUXGA', '16:10', '자료 없음')
  ];

  root.EPC = root.EPC || {};
  root.EPC.SERIES = SERIES;
  root.EPC.PROJECTORS = PROJECTORS;
  if (typeof module !== 'undefined') module.exports = { SERIES, PROJECTORS };
})(typeof window !== 'undefined' ? window : globalThis);
