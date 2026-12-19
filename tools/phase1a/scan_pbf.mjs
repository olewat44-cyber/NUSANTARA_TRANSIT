import fs from 'fs';
import parseOSM from 'osm-pbf-parser';
const file = process.argv[2];
const counts = {node:0, way:0, relation:0};
const admins = [];
const tags = {};
const bbox = [Infinity, Infinity, -Infinity, -Infinity];
const stream = fs.createReadStream(file).pipe(parseOSM());
stream.on('data', items => {
  for (const it of items) {
    counts[it.type] = (counts[it.type]||0)+1;
    if (it.type === 'node' && it.lat && it.lon) {
      if (it.lon < bbox[0]) bbox[0]=it.lon; if (it.lat < bbox[1]) bbox[1]=it.lat;
      if (it.lon > bbox[2]) bbox[2]=it.lon; if (it.lat > bbox[3]) bbox[3]=it.lat;
    }
    if (it.type === 'relation' && it.tags && it.tags.boundary === 'administrative') {
      const n = it.tags.name || '';
      if (/Jakarta|Bekasi|Bogor|Depok|Tangerang|Jabodetabek|Jawa Barat|Banten/i.test(n)) admins.push({id:it.id, name:n, admin_level:it.tags.admin_level, type:it.tags.type, members:it.members?.length});
    }
  }
});
stream.on('end', () => {
  console.log('counts', counts);
  console.log('bbox', bbox);
  console.log('admins', admins.length, admins.slice(0, 80));
});
