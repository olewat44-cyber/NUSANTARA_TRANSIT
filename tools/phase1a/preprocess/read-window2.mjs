import { fromFile } from 'geotiff';

const file = '/workspace/app/raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif';
const tiff = await fromFile(file);
const image = await tiff.getImage();

const originLon = 99.99208295968086;
const originLat = -0.9004164601411873;
const px = 0.00083333333;

const lon1 = 106.7, lon2 = 106.9;
const lat1 = -6.35, lat2 = -6.15;

const x1 = Math.floor((lon1 - originLon) / px);
const x2 = Math.ceil((lon2 - originLon) / px);
const y1 = Math.floor((originLat - lat2) / px);
const y2 = Math.ceil((originLat - lat1) / px);

console.log('window px:', x1, y1, x2, y2);

const rasters = await image.readRasters({
  windows: [[x1, y1, x2, y2]],
});
console.log('rasters.width:', rasters.width, 'rasters.height:', rasters.height, 'rasters.length:', rasters.length);
const arr = rasters[0];
console.log('arr length:', arr.length, 'expected window pixels:', (x2-x1)*(y2-y1));
console.log('arr[0]:', arr[0], 'arr[1000]:', arr[1000]);
// count non-zero
let nz = 0;
for (let i = 0; i < Math.min(arr.length, 1000000); i++) { if (arr[i] !== 0) nz++; }
console.log('non-zero in first 1M:', nz);

// Try without windows - maybe returns per-tile
console.log('\n--- trying readRasters without windows (full image, checking a sample) ---');
// Don't read full - just check API
console.log('image.readRasters length:', image.readRasters.length);

// Try reading a single pixel window
const rasters2 = await image.readRasters({
  windows: [[8229, 6419, 8230, 6420]],
});
const arr2 = rasters2[0];
console.log('single pixel arr length:', arr2.length, 'value:', arr2[0]);
