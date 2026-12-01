import { buildLandscapeDensityField } from './spatial-landscape-density.js';

self.addEventListener('message', (event) => {
  const { requestId, points } = event.data || {};
  const field = buildLandscapeDensityField(points);
  self.postMessage(
    { requestId, ...field },
    [field.heights.buffer, field.colors.buffer, field.alpha.buffer],
  );
});
