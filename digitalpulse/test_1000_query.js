const lat = 12.926;
const lon = 77.625;

async function checkQuery(query) {
  try {
    console.log("--- Testing query ---");
    console.log(query);
    const start = Date.now();
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    });
    const text = await res.text();
    const duration = (Date.now() - start) / 1000;
    if (!res.ok) {
      console.log("Response status:", res.status, "Duration:", duration, "s");
      return;
    }
    const data = JSON.parse(text);
    const withName = data.elements.filter(el => el.tags && el.tags.name);
    console.log("Success! Total:", data.elements.length, "With Name:", withName.length, "Duration:", duration, "s");
  } catch(e) {
    console.error("Error:", e.message);
  }
}

async function run() {
  await checkQuery(`[out:json][timeout:25];(
    nwr["amenity"](around:5000,${lat},${lon});
    nwr["shop"](around:5000,${lat},${lon});
    nwr["leisure"](around:5000,${lat},${lon});
    nwr["tourism"](around:5000,${lat},${lon});
    nwr["office"](around:5000,${lat},${lon});
  );out center 1000 qt;`);
}
run();
