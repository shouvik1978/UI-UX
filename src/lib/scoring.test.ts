import test from 'node:test';
import assert from 'node:assert/strict';
import { HIMALAYAN_RANGES } from '../data/copy';
import { formatActiveLayers, rankRanges } from './scoring';
import {
  computeScrollCameraPose,
  computeTransectMetrics,
  formatCoord,
  getViewLabelForProgress,
} from './terrainMath';

test('rankRanges orders Himalayan ranges strictly highest to lowest when Elevation is active', () => {
  const ranked = rankRanges(HIMALAYAN_RANGES, {
    elevation: true,
    glacier: false,
    slope: false,
  });
  assert.equal(ranked.length, 8);
  assert.deepEqual(
    ranked.map((r) => [r.id, r.name, r.peakElevationM]),
    [
      ['H-01', 'Mahalangur Himal', 8849],
      ['H-02', 'Baltoro Muztagh', 8611],
      ['H-03', 'Kangchenjunga Himal', 8586],
      ['H-04', 'Nanga Parbat Massif', 8126],
      ['H-05', 'Annapurna Massif', 8091],
      ['H-06', 'Garhwal Himalaya', 7816],
      ['H-07', 'Pir Panjal Range', 6221],
      ['H-08', 'Siwalik Foothills', 1820],
    ]
  );
});

test('rankRanges re-ranks dynamically when Glacier and Relief layers are toggled', () => {
  const glacierOnly = rankRanges(HIMALAYAN_RANGES, {
    elevation: false,
    glacier: true,
    slope: false,
  });
  assert.equal(glacierOnly[0].id, 'H-02');
  assert.equal(glacierOnly[0].computedScore, 100);

  const reliefOnly = rankRanges(HIMALAYAN_RANGES, {
    elevation: false,
    glacier: false,
    slope: true,
  });
  assert.equal(reliefOnly[0].id, 'H-02');
  assert.equal(reliefOnly[1].id, 'H-04');
});

test('rankRanges returns empty array when all layers are switched off', () => {
  const none = rankRanges(HIMALAYAN_RANGES, {
    elevation: false,
    glacier: false,
    slope: false,
  });
  assert.equal(none.length, 0);
  assert.equal(formatActiveLayers({ elevation: false, glacier: false, slope: false }), 'NONE');
  assert.equal(
    formatActiveLayers({ elevation: true, glacier: true, slope: true }),
    'ELEVATION + GLACIER + RELIEF'
  );
});

test('computeScrollCameraPose and coordinate formatters stay anchored to real Himalayan coordinates', () => {
  const everest = HIMALAYAN_RANGES[0];
  const heroPose = computeScrollCameraPose(everest, 0, false);
  const orbitPose = computeScrollCameraPose(everest, 0.5, true);

  assert.equal(heroPose.center.lat, everest.lat);
  assert.ok(Math.abs(heroPose.center.lng - everest.lon) < 0.05);
  assert.equal(orbitPose.center.lng, everest.lon);
  assert.ok(heroPose.range > orbitPose.range);
  assert.ok(orbitPose.tilt > heroPose.tilt);
  assert.equal(formatCoord(27.9881, 'N', 'S'), '27.9881° N');
  assert.equal(formatCoord(86.925, 'E', 'W'), '86.9250° E');
  assert.equal(getViewLabelForProgress(0.05, 'H-01'), 'PLAN');
  assert.equal(getViewLabelForProgress(0.45, 'H-02'), 'ORBIT H-02');
  assert.equal(getViewLabelForProgress(0.9, 'H-02'), 'WIDE');
});

test('computeTransectMetrics calculates accurate ridge min, max, mean, and slope angle', () => {
  const metrics = computeTransectMetrics([5200, 6100, 7400, 8849, 7100, 5900], 10000);
  assert.equal(metrics.minM, 5200);
  assert.equal(metrics.maxM, 8849);
  assert.equal(metrics.meanM, 6758);
  assert.ok(metrics.maxGradeDeg > 30 && metrics.maxGradeDeg < 60);
});
