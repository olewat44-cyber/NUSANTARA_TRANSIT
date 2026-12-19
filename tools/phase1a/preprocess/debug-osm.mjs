import fs from 'fs';
import parseOSM from 'osm-pbf-parser';

const file = '/workspace/app/raw-cache/osm/west_java.osm.pbf';
const counts = { node: 0, way: 0, relation: 0, other: 0 };
const stream = fs.createReadStream(file).pipe(parseOSM());
let chunks = 0;
stream.on('data', items => {
  chunks++;
  for (const it of items) {
    if (it.type === 'node') counts.node++;
    else if (it.type === 'way') counts.way++;
    else if (it.type === 'relation') counts.relation++;
    else counts.other++;
    if (counts.way <= 3 && it.type === 'way') {
      console.log('SAMPLE way:', { id: it.id, keys: Object.keys(it), tags: JSON.stringify(it.tags || {}).slice(0, 200), refsLen: (it.refs || []).length });
    }
    if (counts.node <= 3 && it.type === 'node') {
      console.log('SAMPLE node:', { id: it.id, lat: it.lat, lon: it.lon });
    }
  }
});
stream.on('end', () => {
  console.log('chunks:', chunks, 'counts:', counts);
});
stream.on('error', (e) => console.error('error', e));
