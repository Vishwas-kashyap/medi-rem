const selectedRadius = 2000;
const lat = 12.926;
const lon = 77.625;
const timeout = 10;
const query = `[out:json][timeout:${timeout}];(
  nwr["amenity"](around:${selectedRadius},${lat},${lon});
  nwr["shop"](around:${selectedRadius},${lat},${lon});
  nwr["leisure"](around:${selectedRadius},${lat},${lon});
  nwr["tourism"](around:${selectedRadius},${lat},${lon});
  nwr["office"](around:${selectedRadius},${lat},${lon});
);out center 250 qt;`;

const queryNode = `[out:json][timeout:${timeout}];(
  node["amenity"](around:${selectedRadius},${lat},${lon});
  node["shop"](around:${selectedRadius},${lat},${lon});
  node["leisure"](around:${selectedRadius},${lat},${lon});
  node["tourism"](around:${selectedRadius},${lat},${lon});
  node["office"](around:${selectedRadius},${lat},${lon});
);out 250 qt;`;

console.time('overpass-nwr');
fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST', body: 'data=' + encodeURIComponent(query), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
})
.then(r =>({ok: r.ok, status: r.status}))
.then(d => { console.timeEnd('overpass-nwr'); console.log('nwr:', d); })
.catch(e => { console.timeEnd('overpass-nwr'); console.log('error:', e); });

console.time('overpass-node');
fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST', body: 'data=' + encodeURIComponent(queryNode), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
})
.then(r =>({ok: r.ok, status: r.status}))
.then(d => { console.timeEnd('overpass-node'); console.log('node:', d); })
.catch(e => { console.timeEnd('overpass-node'); console.log('error:', e); });
