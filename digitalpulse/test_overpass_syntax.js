const lat = 12.926;
const lon = 77.625;

async function test(query) {
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    });
    const text = await res.text();
    const data = JSON.parse(text);
    console.log(query.replace(/\n| /g, '').substring(0, 50), '->', data.elements ? data.elements.length : 'none');
  } catch(e) {
    console.log("Error");
  }
}

async function run() {
  await test(`[out:json][timeout:25];nwr["amenity"](around:5000,${lat},${lon});out center 10 qt;`);
  await new Promise(r => setTimeout(r, 2000));
  await test(`[out:json][timeout:25];nwr["amenity"]["name"](around:5000,${lat},${lon});out center 10 qt;`);
  await new Promise(r => setTimeout(r, 2000));
  await test(`[out:json][timeout:25];nwr["amenity"]["name"!=""](around:5000,${lat},${lon});out center 10 qt;`);
}
run();
