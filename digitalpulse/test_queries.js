const area = 'Sector 17, Chandigarh';
const lat = 30.7390; // approx center
const lon = 76.7820;

const queryWithOutName = `[out:json][timeout:25];(
  nwr["amenity"](around:5000,${lat},${lon});
  nwr["shop"](around:5000,${lat},${lon});
  nwr["leisure"](around:5000,${lat},${lon});
  nwr["tourism"](around:5000,${lat},${lon});
  nwr["office"](around:5000,${lat},${lon});
);out center 250 qt;`;

const queryWithName = `[out:json][timeout:25];(
  nwr["amenity"]["name"](around:5000,${lat},${lon});
  nwr["shop"]["name"](around:5000,${lat},${lon});
  nwr["leisure"]["name"](around:5000,${lat},${lon});
  nwr["tourism"]["name"](around:5000,${lat},${lon});
  nwr["office"]["name"](around:5000,${lat},${lon});
);out center 250 qt;`;

async function testQuery(name, q) {
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(q)
    });
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      const elements = data.elements || [];
      const withName = elements.filter(el => el.tags && el.tags.name);
      console.log(name, 'Total:', elements.length, 'With Name:', withName.length);
    } catch (e) {
      console.log(name, 'Failed to parse JSON:', text.substring(0, 100));
    }
  } catch (e) {
    console.log(name, 'Fetch error:', e.message);
  }
}

async function run() {
  await testQuery('Without ["name"] filter', queryWithOutName);
  await new Promise(r => setTimeout(r, 2000));
  await testQuery('With ["name"] filter', queryWithName);
}
run();
