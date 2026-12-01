const DEFAULT_RESOLUTION = 112;
const DEFAULT_SIGMA = 2.85;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function gaussianKernel(sigma) {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const values = [];
  let total = 0;
  for (let offset = -radius; offset <= radius; offset += 1) {
    const value = Math.exp(-(offset * offset) / (2 * sigma * sigma));
    values.push(value);
    total += value;
  }
  return values.map((value) => value / total);
}

function blurHorizontal(source, width, height, kernel) {
  const target = new Float32Array(source.length);
  const radius = Math.floor(kernel.length / 2);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = 0;
      for (let offset = -radius; offset <= radius; offset += 1) {
        const sourceX = clamp(x + offset, 0, width - 1);
        value += source[y * width + sourceX] * kernel[offset + radius];
      }
      target[y * width + x] = value;
    }
  }
  return target;
}

function blur(source, width, height, kernel) {
  const horizontal = blurHorizontal(source, width, height, kernel);
  const target = new Float32Array(source.length);
  const radius = Math.floor(kernel.length / 2);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = 0;
      for (let offset = -radius; offset <= radius; offset += 1) {
        const sourceY = clamp(y + offset, 0, height - 1);
        value += horizontal[sourceY * width + x] * kernel[offset + radius];
      }
      target[y * width + x] = value;
    }
  }
  return target;
}

function finitePoint(point) {
  return Boolean(point && Number.isFinite(point.x) && Number.isFinite(point.z));
}

function normalizedLoggedDensity(values, percentile = 0.98) {
  const logged = new Float32Array(values.length);
  const positive = [];
  values.forEach((value, index) => {
    const next = Math.log1p(value);
    logged[index] = next;
    if (next > 0) positive.push(next);
  });
  positive.sort((left, right) => left - right);
  const percentileIndex = Math.min(
    positive.length - 1,
    Math.max(0, Math.floor(positive.length * percentile)),
  );
  const scale = positive[percentileIndex] || 1;
  return logged.map((value) => clamp(value / scale, 0, 1));
}

function landscapeBounds(points) {
  if (!points.length) {
    return { minX: -500, maxX: 500, minZ: -360, maxZ: 360 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  points.forEach(({ x, z }) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  });
  const spanX = Math.max(320, maxX - minX);
  const spanZ = Math.max(240, maxZ - minZ);
  const padding = Math.max(120, Math.min(300, Math.sqrt(spanX * spanZ) * 0.12));
  return {
    minX: minX - padding,
    maxX: maxX + padding,
    minZ: minZ - padding,
    maxZ: maxZ + padding,
  };
}

function sampleGrid(values, width, height, u, v) {
  const x = clamp(u * (width - 1), 0, width - 1);
  const y = clamp(v * (height - 1), 0, height - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(width - 1, x0 + 1);
  const y1 = Math.min(height - 1, y0 + 1);
  const tx = x - x0;
  const ty = y - y0;
  const top = values[y0 * width + x0] * (1 - tx) + values[y0 * width + x1] * tx;
  const bottom = values[y1 * width + x0] * (1 - tx) + values[y1 * width + x1] * tx;
  return top * (1 - ty) + bottom * ty;
}

export function buildLandscapeDensityField(sourcePoints = [], {
  resolution = DEFAULT_RESOLUTION,
  sigma = DEFAULT_SIGMA,
  profile = 'connections',
} = {}) {
  const points = sourcePoints.filter(finitePoint);
  const bounds = landscapeBounds(points);
  const spanX = bounds.maxX - bounds.minX;
  const spanZ = bounds.maxZ - bounds.minZ;
  const aspect = spanX / Math.max(1, spanZ);
  const width = clamp(Math.round(resolution * Math.sqrt(aspect)), 72, 176);
  const height = clamp(Math.round(resolution / Math.sqrt(aspect)), 64, 144);
  const size = width * height;
  const density = new Float32Array(size);
  const red = new Float32Array(size);
  const green = new Float32Array(size);
  const blue = new Float32Array(size);

  points.forEach((point) => {
    const x = clamp(Math.round(((point.x - bounds.minX) / spanX) * (width - 1)), 0, width - 1);
    const z = clamp(Math.round(((point.z - bounds.minZ) / spanZ) * (height - 1)), 0, height - 1);
    const index = z * width + x;
    const pointColor = Array.isArray(point.color) ? point.color : [0.44, 0.33, 0.78];
    density[index] += 1;
    red[index] += pointColor[0];
    green[index] += pointColor[1];
    blue[index] += pointColor[2];
  });

  const heights = new Float32Array(size);
  const colors = new Float32Array(size * 3);
  const alpha = new Float32Array(size);
  if (profile === 'boards') {
    const kernel = gaussianKernel(clamp(sigma * 0.58, 0.8, 2.2));
    const blurredDensity = blur(density, width, height, kernel);
    const blurredRed = blur(red, width, height, kernel);
    const blurredGreen = blur(green, width, height, kernel);
    const blurredBlue = blur(blue, width, height, kernel);
    let maximum = 0;
    blurredDensity.forEach((value) => { maximum = Math.max(maximum, value); });

    for (let index = 0; index < size; index += 1) {
      const normalized = maximum ? blurredDensity[index] / maximum : 0;
      const visibleDensity = normalized < 0.012 ? 0 : normalized;
      heights[index] = Math.pow(visibleDensity, 0.72) * 118;
      alpha[index] = visibleDensity;
      const weight = Math.max(0.00001, blurredDensity[index]);
      colors[index * 3] = blurredRed[index] / weight;
      colors[index * 3 + 1] = blurredGreen[index] / weight;
      colors[index * 3 + 2] = blurredBlue[index] / weight;
    }
  } else {
    const broadKernel = gaussianKernel(clamp(sigma, 1.4, 4));
    const localKernel = gaussianKernel(clamp(sigma * 0.42, 0.8, 1.5));
    const broadDensity = blur(density, width, height, broadKernel);
    const localDensity = blur(density, width, height, localKernel);
    const blurredRed = blur(red, width, height, broadKernel);
    const blurredGreen = blur(green, width, height, broadKernel);
    const blurredBlue = blur(blue, width, height, broadKernel);
    const broadNormalized = normalizedLoggedDensity(broadDensity, 0.97);
    const localNormalized = normalizedLoggedDensity(localDensity, 0.985);

    for (let index = 0; index < size; index += 1) {
      const lowland = clamp((broadNormalized[index] - 0.008) / 0.992, 0, 1);
      const peak = clamp((localNormalized[index] - 0.065) / 0.935, 0, 1);
      heights[index] = Math.pow(lowland, 0.78) * 42 + Math.pow(peak, 1.55) * 78;
      alpha[index] = Math.pow(lowland, 0.62);
      const weight = Math.max(0.00001, broadDensity[index]);
      colors[index * 3] = blurredRed[index] / weight;
      colors[index * 3 + 1] = blurredGreen[index] / weight;
      colors[index * 3 + 2] = blurredBlue[index] / weight;
    }
  }

  const nodeHeights = points.map((point) => ({
    id: point.id,
    height: sampleGrid(
      heights,
      width,
      height,
      (point.x - bounds.minX) / spanX,
      (point.z - bounds.minZ) / spanZ,
    ),
  }));

  return {
    bounds,
    width,
    height,
    heights,
    colors,
    alpha,
    nodeHeights,
  };
}
