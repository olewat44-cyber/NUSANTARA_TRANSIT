import { fromFile } from 'geotiff';

const file = '/workspace/app/raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif';
const tiff = await fromFile(file);
console.log('tiff keys:', Object.keys(tiff));
console.log('isBigTiff:', tiff.isBigTiff);
console.log('byteOrder:', tiff.byteOrder);
console.log('getImage type:', typeof tiff.getImage);
const images = await tiff.getImage();
console.log('getImage result type:', typeof images, Array.isArray(images) ? 'array' : 'object');
if (Array.isArray(images)) {
  console.log('num images:', images.length);
  const image = images[0];
  console.log('image keys:', Object.keys(image));
  console.log('image.width:', image.width, 'image.height:', image.height);
} else {
  const image = images;
  console.log('image keys:', Object.keys(image));
  console.log('image.width:', image.width, 'image.height:', image.height);
  console.log('image.getTag type:', typeof image.getTag);
}
