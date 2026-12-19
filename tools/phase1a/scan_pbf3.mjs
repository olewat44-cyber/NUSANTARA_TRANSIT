import fs from 'fs';
import parseOSM from 'osm-pbf-parser';
const file = process.argv[2];
let minLon=999,minLat=999,maxLon=-999,maxLat=-999;
const probes = {
  'Jakarta Pusat':[106.83,-6.18], 'Bogor Kota':[106.80,-6.60], 'Bogor Selatan':[106.75,-6.75],
  'Depok':[106.82,-6.40], 'Bekasi':[107.00,-6.24], 'Cikarang':[107.15,-6.30], 'Tangerang':[106.63,-6.18],
  'Tangerang Selatan':[106.70,-6.30], 'Kab Tangerang barat':[106.35,-6.15], 'Bogor Timur':[106.95,-6.55]
};
const near = Object.fromEntries(Object.keys(probes).map(k=>[k,0]));
let bogorNames=0, admin5=[];
stream();
function stream(){
const s = fs.createReadStream(file).pipe(parseOSM());
s.on('data', items => {
  for (const it of items) {
    if (it.type==='node' && it.lon>=105.8 && it.lon<=107.8 && it.lat>=-7.2 && it.lat<=-5.6) {
      if(it.lon<minLon)minLon=it.lon; if(it.lon>maxLon)maxLon=it.lon;
      if(it.lat<minLat)minLat=it.lat; if(it.lat>maxLat)maxLat=it.lat;
      for(const [k,[lon,lat]] of Object.entries(probes)) if(Math.abs(it.lon-lon)<0.015 && Math.abs(it.lat-lat)<0.015) near[k]++;
    } else if (it.type==='way') {
      const t=it.tags||{};
      if(t.boundary==='administrative' && t.admin_level==='5') admin5.push({id:it.id,name:t.name});
      if(t.name && /bogor/i.test(t.name)) bogorNames++;
      if(t['addr:city'] && /bogor/i.test(t['addr:city'])) bogorNames++;
    } else if (it.type==='relation') {
      const t=it.tags||{};
      if(t.boundary==='administrative' && (t.admin_level==='5'||t.admin_level==='6') && t.name) admin5.push({id:it.id,name:t.name,lvl:t.admin_level});
    }
  }
});
s.on('end', () => {
  console.log('bbox in region', minLon,minLat,maxLon,maxLat);
  console.log('near probes', near);
  console.log('bogor-tagged ways', bogorNames);
  console.log('admin5/6 relations', admin5);
});
}
