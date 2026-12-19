import { fromFile } from 'geotiff';

const file = '/workspace/app/raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif';
const tiff = await fromFile(file);
console.log('bigTiff:', tiff.bigTiff, 'littleEndian:', tiff.littleEndian);
const images = await tiff.getImage();
const image = images;
console.log('isTiled:', image.isTiled, 'planarConfiguration:', image.planarConfiguration);
console.log('tiles:', image.tiles ? image.tiles.length : 0);
const fd = image.fileDirectory;
console.log('fileDirectory keys:', Object.keys(fd));
for (const k of Object.keys(fd)) {
  console.log(k, '=', fd[k]);
}
