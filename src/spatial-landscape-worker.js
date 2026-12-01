import { buildLandscapeDensityField } from './spatial-landscape-density.js';

self.addEventListener('message', (event) => {
  const { requestId, points, profile } = event.data || {};
  const field = buildLandscapeDensityField(points, { profile });
  self.postMessage(
    { requestId, ...field },
    [field.heights.buffer, field.colors.buffer, field.alpha.buffer],
  );
});
