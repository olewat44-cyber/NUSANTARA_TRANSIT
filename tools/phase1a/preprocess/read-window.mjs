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

console.log('window px:', x1, y1, x2, y2, 'size:', (x2-x1), 'x', (y2-y1));

const rasters = await image.readRasters({
  windows: [[x1, y1, x2, y2]],
});
console.log('rasters constructor:', rasters.constructor.name);
console.log('rasters keys:', Object.keys(rasters));
console.log('rasters.length:', rasters.length);
// raster data is typically rasters[0].data or rasters.data
const first = rasters[0];
console.log('rasters[0] constructor:', first && first.constructor ? first.constructor.name : typeof first);
if (first && first.data) {
  const arr = first.data;
  console.log('data constructor:', arr.constructor.name, 'len:', arr.length);
  const vals = Array.from(arr.slice(0, 30));
  console.log('first 30:', vals);
  const finite = arr.filter(v => isFinite(v));
  console.log('finite count:', finite.length, 'of', arr.length, 'min:', finite.length ? Math.min(...finite) : null, 'max:', finite.length ? Math.max(...finite) : null);
  const nodata = arr.filter(v => v === -200 || v < -1000);
  console.log('NoData-ish (< -1000):', nodata.length);
} else if (Array.isArray(rasters) || (rasters && rasters.BYTES_PER_ELEMENT)) {
  const arr = rasters;
  console.log('flat array len:', arr.length);
  console.log('first 30:', Array.from(arr.slice(0, 30)));
} else {
  console.log(JSON.stringify(rasters).slice(0, 500));
}
