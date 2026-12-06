export type LayerKey = 'elevation' | 'glacier' | 'slope';

export interface LayerSpec {
  id: LayerKey;
  index: string;
  name: string;
  tag: string;
  description: string;
  ariaLabel: string;
}

export interface HimalayanRangeRecord {
  id: string;
  name: string;
  highestPeak: string;
  peakElevationM: number;
  meanRidgeM: number;
  glacierPct: number;
  spanKm: number;
  zone: 'Greater' | 'Karakoram' | 'Lesser' | 'Outer';
  lat: number;
  lon: number;
  /** Curated Google Earth 3D camera framing centered on each massif peak */
  cameraRange: number;
  cameraHeading: number;
  cameraTilt: number;
  /** Normalized sub-scores (0-100) for elevation, glacier cover, and vertical relief */
  scores: Record<LayerKey, number>;
}

export const SITE_COPY = {
  brand: {
    name: 'CONTOUR',
    fullTitle: 'CONTOUR — Himalayan Elevation Atlas',
    tagline: 'Topographic elevation and sub-range atlas for the Himalayan arc.',
    copyright: '© 2026 Contour Spatial, Inc.',
    baseCoordinates: '27.9881° N · 86.9250° E',
  },
  nav: [
    { label: 'Layers', href: '#layers' },
    { label: 'Ranges', href: '#sample' },
    { label: 'Metrics', href: '#numbers' },
    { label: 'Docs', href: '#docs' },
  ],
  ctaPrimary: 'Explore ranges',
  hero: {
    kicker: '✳ 2,400 KM HIMALAYAN ARC · GOOGLE EARTH 3D',
    headlineBefore: 'Read the whole range',
    headlineEmphasis: 'before',
    headlineAfter: 'you ascend.',
    lead: 'Contour charts every major Himalayan sub-range over real Google Earth 3D terrain—from eight-thousander massifs down to the Siwalik foothills.',
    ctaSecondary: 'Terrain layers',
    scrollPrompt: 'SCROLL TO ORBIT THE RIDGE',
    contourSpec: 'PHOTOREALISTIC 3D · WGS 84',
  },
  layersSection: {
    kicker: '01 / THREE LAYERS',
    headlineBefore: 'One massif, three',
    headlineEmphasis: 'dimensions',
    headlineAfter: 'mapped.',
    lead: 'Every Himalayan sub-range is measured across the same three terrain layers. Switch them on and off: the 3D view responds, and the ranges below re-rank.',
    legendTitle: 'ACTIVE LAYERS',
    rampLow: 'LOW',
    rampHigh: 'HIGH',
    layers: [
      {
        id: 'elevation' as LayerKey,
        index: '01',
        name: 'Elevation',
        tag: 'GOOGLE ELEVATION DEM',
        description:
          'Summit elevation and mean ridge altitude above sea level. Eight-thousander massifs crown the top; Lesser Himalaya and Siwalik foothills step down below.',
        ariaLabel: 'Elevation layer',
      },
      {
        id: 'glacier' as LayerKey,
        index: '02',
        name: 'Glacier',
        tag: 'CRYOSPHERE & SNOWLINE',
        description:
          'Perennial snowpack, glacial tongues and moraine coverage across high-altitude cirques. Heavily glaciated basins rank higher; lower foothill valleys drop down.',
        ariaLabel: 'Glacier layer',
      },
      {
        id: 'slope' as LayerKey,
        index: '03',
        name: 'Relief',
        tag: 'ASPECT & 3D LABELS',
        description:
          'Mean ridge gradient and vertical prominence from summit crest to river gorge. Enables hybrid ridge overlays and steeper oblique 3D camera angles.',
        ariaLabel: 'Relief layer',
      },
    ] as LayerSpec[],
  },
  sampleSection: {
    flyoverTag: 'GOOGLE EARTH 3D · HIMALAYAN ARC · 8 SUB-RANGES',
    kicker: '02 / HIMALAYAN RANGES',
    headlineBefore: 'Eight ranges, highest',
    headlineEmphasis: 'to',
    headlineAfter: 'lowest.',
    lead: 'Major sub-ranges across the Greater, Karakoram, Lesser and Outer Himalaya ordered from 8,849 m down to 1,820 m. Select any range to fly Google Earth 3D to its crest.',
    tableContext: 'HIMALAYAN ARC · HIGHEST TO LOWEST',
    scoringPrefix: 'RANKED BY',
    emptyState: 'Switch on at least one layer to rank the Himalayan ranges.',
    footnote:
      'Peak and mean ridge elevations in metres above sea level (WGS 84) paired with live Google Elevation transects. Index scores 0–100, weights 40 / 30 / 30.',
  },
  fieldSection: {
    kicker: '03 / ARC TELEMETRY',
    headlineBefore: 'Measured from the',
    headlineEmphasis: 'eight-thousanders',
    headlineAfter: 'to the foothills.',
    stats: [
      {
        value: '8,849 m',
        numericTarget: 8849,
        decimals: 0,
        suffix: ' m',
        formatComma: true,
        label: 'peak summit altitude at Mahalangur Himal (Mount Everest)',
      },
      {
        value: '2,400 km',
        numericTarget: 2400,
        decimals: 0,
        suffix: ' km',
        formatComma: true,
        label: 'continuous mountain arc spanning Nanga Parbat to Namcha Barwa',
      },
      {
        value: '15,000',
        numericTarget: 15000,
        decimals: 0,
        suffix: '',
        formatComma: true,
        label: 'alpine glaciers mapped across high Himalayan drainage basins',
      },
      {
        value: '1,820 m',
        numericTarget: 1820,
        decimals: 0,
        suffix: ' m',
        formatComma: true,
        label: 'outer Siwalik foothill crest descending to the Gangetic plain',
      },
    ],
    logosTitle: 'REFERENCED BY EXPEDITIONS & SURVEYS AT',
    logos: [
      { name: 'Sagarmatha', style: 'serif' as const },
      { name: 'ICIMOD', style: 'mono-wide' as const },
      { name: 'nanga/survey', style: 'display-tight' as const },
      { name: 'Karakoram', style: 'display-italic' as const },
      { name: 'HIMALAYA LAB', style: 'mono-caps' as const },
      { name: 'pamir/arc', style: 'mono-slash' as const },
    ],
  },
  footer: {
    columns: [
      {
        heading: 'Atlas',
        links: [
          { label: 'Terrain layers', href: '#layers' },
          { label: 'Sub-ranges', href: '#sample' },
          { label: 'Arc telemetry', href: '#numbers' },
        ],
      },
      {
        heading: 'Resources',
        links: [
          { label: 'Docs', href: '#docs' },
          { label: 'Datum & WGS 84', href: '#docs' },
          { label: 'Google Earth 3D', href: '#top' },
        ],
      },
    ],
  },
};

export const HIMALAYAN_RANGES: HimalayanRangeRecord[] = [
  {
    id: 'H-01',
    name: 'Mahalangur Himal',
    highestPeak: 'Mount Everest',
    peakElevationM: 8849,
    meanRidgeM: 6420,
    glacierPct: 42,
    spanKm: 120,
    zone: 'Greater',
    lat: 27.9881,
    lon: 86.925,
    cameraRange: 17500,
    cameraHeading: 318,
    cameraTilt: 68,
    scores: { elevation: 100, glacier: 88, slope: 95 },
  },
  {
    id: 'H-02',
    name: 'Baltoro Muztagh',
    highestPeak: 'K2 (Chhogori)',
    peakElevationM: 8611,
    meanRidgeM: 6180,
    glacierPct: 48,
    spanKm: 145,
    zone: 'Karakoram',
    lat: 35.88,
    lon: 76.5151,
    cameraRange: 18500,
    cameraHeading: 215,
    cameraTilt: 67,
    scores: { elevation: 97, glacier: 100, slope: 98 },
  },
  {
    id: 'H-03',
    name: 'Kangchenjunga Himal',
    highestPeak: 'Kangchenjunga',
    peakElevationM: 8586,
    meanRidgeM: 5890,
    glacierPct: 34,
    spanKm: 96,
    zone: 'Greater',
    lat: 27.7025,
    lon: 88.1475,
    cameraRange: 18000,
    cameraHeading: 332,
    cameraTilt: 67,
    scores: { elevation: 95, glacier: 76, slope: 89 },
  },
  {
    id: 'H-04',
    name: 'Nanga Parbat Massif',
    highestPeak: 'Nanga Parbat',
    peakElevationM: 8126,
    meanRidgeM: 5340,
    glacierPct: 29,
    spanKm: 88,
    zone: 'Greater',
    lat: 35.2375,
    lon: 74.5892,
    cameraRange: 18500,
    cameraHeading: 155,
    cameraTilt: 67,
    scores: { elevation: 89, glacier: 68, slope: 96 },
  },
  {
    id: 'H-05',
    name: 'Annapurna Massif',
    highestPeak: 'Annapurna I',
    peakElevationM: 8091,
    meanRidgeM: 5120,
    glacierPct: 26,
    spanKm: 55,
    zone: 'Greater',
    lat: 28.5961,
    lon: 83.8203,
    cameraRange: 18200,
    cameraHeading: 28,
    cameraTilt: 67,
    scores: { elevation: 86, glacier: 62, slope: 91 },
  },
  {
    id: 'H-06',
    name: 'Garhwal Himalaya',
    highestPeak: 'Nanda Devi',
    peakElevationM: 7816,
    meanRidgeM: 4680,
    glacierPct: 21,
    spanKm: 160,
    zone: 'Greater',
    lat: 30.3753,
    lon: 79.9708,
    cameraRange: 18500,
    cameraHeading: 245,
    cameraTilt: 65,
    scores: { elevation: 79, glacier: 54, slope: 82 },
  },
  {
    id: 'H-07',
    name: 'Pir Panjal Range',
    highestPeak: 'Indrasan',
    peakElevationM: 6221,
    meanRidgeM: 3890,
    glacierPct: 9,
    spanKm: 320,
    zone: 'Lesser',
    lat: 32.214,
    lon: 77.31,
    cameraRange: 20500,
    cameraHeading: 22,
    cameraTilt: 64,
    scores: { elevation: 54, glacier: 28, slope: 64 },
  },
  {
    id: 'H-08',
    name: 'Siwalik Foothills',
    highestPeak: 'Churia Crest',
    peakElevationM: 1820,
    meanRidgeM: 940,
    glacierPct: 0,
    spanKm: 1600,
    zone: 'Outer',
    lat: 27.185,
    lon: 85.42,
    cameraRange: 22000,
    cameraHeading: 15,
    cameraTilt: 60,
    scores: { elevation: 21, glacier: 0, slope: 32 },
  },
];
