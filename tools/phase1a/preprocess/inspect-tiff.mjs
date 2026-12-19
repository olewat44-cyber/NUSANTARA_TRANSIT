// Inspecti metadata GeoTIFF/BigTIFF: bounds, CRS, ukuran, tipe data, NoData.
import { fromFile } from 'geotiff';
import fs from 'fs';

const files = [
  '/workspace/app/raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif',
  '/workspace/app/raw-cache/copernicus/Copernicus_DSM_COG_10_S07_00_E106_00_DEM.tif',
];

async function inspect(file) {
  console.log('\n===', file, '===');
  const tiff = await fromFile(file);
  const image = await tiff.getImage();
  console.log('width:', image.width, 'height:', image.height);
  console.log('tileWidth:', image.tileWidth, 'tileHeight:', image.tileHeight);
  console.log('bands:', image.bands);
  console.log('sampleType:', image.sampleType);
  console.log('photometric:', image.photometric);
  console.log('isBigTiff:', tiff.isBigTiff ? true : false);
  console.log('byteOrder:', tiff.byteOrder);
  console.log('hasNoData:', image.hasNoData, 'noDataValue:', image.getTagNo ? image.getTagNo() : 'n/a');
  const gdals = image.getTag('GDAL_METADATA');
  if (gdals) console.log('GDAL_METADATA keys:', Object.keys(gdals));
  const modelTiepoint = image.getTag('ModelTiepoint');
  const modelPixelScale = image.getTag('ModelPixelScale');
  const geoKeyDir = image.getTag('GeoKeyDirectory');
  const geoKeyParams = image.getTag('GeoDoubleParams');
  const asciiParams = image.getTag('GeoAsciiParams');
  if (modelTiepoint) console.log('ModelTiepoint:', modelTiepoint);
  if (modelPixelScale) console.log('ModelPixelScale:', modelPixelScale);
  if (geoKeyDir) console.log('GeoKeyDirectory:', geoKeyDir);
  if (geoKeyParams) console.log('GeoDoubleParams:', geoKeyParams);
  if (asciiParams) console.log('GeoAsciiParams:', asciiParams);
  // Bounding box from tiepoint + size + pixelscale
  if (modelTiepoint && modelPixelScale) {
    const [xTie, yTie, zTie, , , , pixelX, pixelY, pixelZ] = [...modelTiepoint, ...modelPixelScale];
    const minX = xTie;
    const maxY = yTie;
    const maxX = minX + pixelX * image.width;
    const minY = maxY - pixelY * image.height;
    console.log('derived bbox (xmin,ymin,xmax,ymax):', [minX, minY, maxX, maxY]);
  }
}

for (const f of files) {
  try { await inspect(f); } catch (e) { console.error('ERROR', f, e.message); }
}
