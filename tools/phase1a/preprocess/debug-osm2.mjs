import fs from 'fs';
import parseOSM from 'osm-pbf-parser';

for (const file of ['/workspace/app/raw-cache/osm/banten.osm.pbf']) {
  const counts = { node: 0, way: 0, relation: 0 };
  const stream = fs.createReadStream(file).pipe(parseOSM());
  stream.on('data', items => {
    for (const it of items) {
      if (it.type === 'node') counts.node++;
      else if (it.type === 'way') counts.way++;
      else if (it.type === 'relation') counts.relation++;
    }
  });
  stream.on('end', () => console.log(file, 'counts:', counts));
  stream.on('error', (e) => console.error(file, 'error', e));
}
