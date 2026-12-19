import fs from 'fs';
import parseOSM from 'osm-pbf-parser';
const file = process.argv[2];
const counts = {node:0, way:0, relation:0};
const inJab = {node:0, way:0};
let waysIn=0, waysOut=0;
const admins=[]; const tagsCount={};
const bins = new Map();
const stream = fs.createReadStream(file).pipe(parseOSM());
stream.on('data', items => {
  for (const it of items) {
    counts[it.type]++;
    if (it.type === 'node') {
      if (it.lat && it.lon) {
        const inb = it.lon>=105.9 && it.lon<=107.7 && it.lat>=-7.1 && it.lat<=-5.7;
        if (inb) inJab.node++;
        const k = Math.floor(it.lon)+','+Math.floor(it.lat);
        bins.set(k,(bins.get(k)||0)+1);
      }
    } else if (it.type === 'way') {
      const t=it.tags||{};
      for (const k of ['highway','building','waterway','landuse','natural','railway','boundary','leisure','amenity']) if(t[k]) tagsCount[k]=(tagsCount[k]||0)+1;
    } else if (it.type === 'relation') {
      const t=it.tags||{};
      if(t.boundary==='administrative' && (t.name||'').match(/Bogor|Bekasi|Depok|Tangerang|Jakarta|Jawa Barat|Banten|Puncak|Cianjur|Sukabumi|Karawang/i)) admins.push({id:it.id,name:t.name,admin_level:t.admin_level});
    }
  }
});
stream.on('end', () => {
  console.log('counts', counts, 'nodesInJab', inJab.node);
  console.log('way tag presence', tagsCount);
  console.log('top bins', [...bins.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15));
  console.log('admins', admins);
});
