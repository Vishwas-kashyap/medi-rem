const selectedRadius = 5000;
const lat = 12.926;
const lon = 77.625;

const query = `[out:json][timeout:25];(
  nwr["amenity"]["name"](around:${selectedRadius},${lat},${lon});
  nwr["shop"]["name"](around:${selectedRadius},${lat},${lon});
  nwr["leisure"]["name"](around:${selectedRadius},${lat},${lon});
  nwr["tourism"]["name"](around:${selectedRadius},${lat},${lon});
  nwr["office"]["name"](around:${selectedRadius},${lat},${lon});
);out center 250 qt;`;

async function run() {
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    });
    const text = await res.text();
    console.log("Response text start:", text.substring(0, 150));
    const data = JSON.parse(text);
    console.log("Elements:", data.elements ? data.elements.length : "undefined");
  } catch(e) {
    console.error("Error:", e);
  }
}
run();
