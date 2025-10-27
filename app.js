// Random Run Start - simple client side app

// Helpers
function kmToLatOffset(km) {
  // 1 degree latitude ≈ 111.32 km (we use 111.32 for slightly better accuracy)
  return km / 111.32;
}
function kmToLonOffset(km, lat) {
  // longitude degree length depends on latitude
  return km / (111.32 * Math.cos(lat * Math.PI/180));
}
function randBetween(a, b) {
  return a + Math.random() * (b - a);
}
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI/180;
  const dLon = (lon2 - lon1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 +
            Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// DOM
const homeLatEl = document.getElementById('homeLat');
const homeLonEl = document.getElementById('homeLon');
const radiusEl = document.getElementById('radiusKm');
const shapeEl = document.getElementById('shape');
const genBtn = document.getElementById('generate');
const resultBox = document.getElementById('result');
const outLat = document.getElementById('outLat');
const outLon = document.getElementById('outLon');
const gmapsLink = document.getElementById('gmapsLink');
const copyBtn = document.getElementById('copyBtn');
const useMyLocationBtn = document.getElementById('useMyLocation');
const saveHomeBtn = document.getElementById('saveHome');
const precisionEl = document.getElementById('precision');
const notesEl = document.getElementById('notes');

// Load saved settings
function loadSettings() {
  const s = localStorage.getItem('rrs_settings');
  if (s) {
    try {
      const parsed = JSON.parse(s);
      if (parsed.homeLat) homeLatEl.value = parsed.homeLat;
      if (parsed.homeLon) homeLonEl.value = parsed.homeLon;
      if (parsed.radiusKm) radiusEl.value = parsed.radiusKm;
      if (parsed.shape) shapeEl.value = parsed.shape;
    } catch(e){}
  }
}
function saveSettings() {
  const data = {
    homeLat: homeLatEl.value,
    homeLon: homeLonEl.value,
    radiusKm: radiusEl.value,
    shape: shapeEl.value
  };
  localStorage.setItem('rrs_settings', JSON.stringify(data));
  alert('Settings saved locally in this browser.');
}

// Geolocation fill
useMyLocationBtn.addEventListener('click', ()=>{
  if (!navigator.geolocation) return alert('Geolocation is not available in this browser.');
  navigator.geolocation.getCurrentPosition(pos => {
    homeLatEl.value = pos.coords.latitude.toFixed(6);
    homeLonEl.value = pos.coords.longitude.toFixed(6);
  }, err => {
    alert('Error getting location: ' + (err.message || err.code));
  }, { enableHighAccuracy: true, timeout: 10000 });
});

saveHomeBtn.addEventListener('click', saveSettings);

// Generation
genBtn.addEventListener('click', ()=>{
  const lat0 = parseFloat(homeLatEl.value);
  const lon0 = parseFloat(homeLonEl.value);
  const radiusKm = parseFloat(radiusEl.value);
  const shape = shapeEl.value;
  const precision = parseInt(precisionEl.value,10);

  if (Number.isNaN(lat0) || Number.isNaN(lon0)) return alert('Please fill valid home latitude and longitude (decimal degrees).');
  if (!radiusKm || radiusKm <= 0) return alert('Please enter a radius > 0.');

  let lat, lon;
  if (shape === 'square') {
    const latOff = kmToLatOffset(radiusKm);
    const lonOff = kmToLonOffset(radiusKm, lat0);
    lat = randBetween(lat0 - latOff, lat0 + latOff);
    lon = randBetween(lon0 - lonOff, lon0 + lonOff);
    // optional: you might want to ensure inside circle — but user ok with square
    notesEl.textContent = `Square chosen: random inside a ${ (radiusKm*2).toFixed(2) } km by ${ (radiusKm*2).toFixed(2) } km square centered on home.`;
  } else {
    // circle: generate uniformly in circle
    // convert km radius to degrees approximations for offsets
    // We'll use rejection sampling in lat/lon space with haversine check to be safe
    const latOff = kmToLatOffset(radiusKm);
    const lonOff = kmToLonOffset(radiusKm, lat0);
    let attempts = 0;
    while (true) {
      attempts++;
      const candLat = randBetween(lat0 - latOff, lat0 + latOff);
      const candLon = randBetween(lon0 - lonOff, lon0 + lonOff);
      const d = haversineKm(lat0, lon0, candLat, candLon);
      if (d <= radiusKm) { lat = candLat; lon = candLon; break; }
      if (attempts > 10000) { alert('Failed to sample after many attempts (this should not happen).'); break; }
    }
    notesEl.textContent = `Circle chosen: random inside circle with radius ${ radiusKm } km.`;
  }

  // Set outputs
  const latStr = lat.toFixed(precision);
  const lonStr = lon.toFixed(precision);
  outLat.textContent = latStr;
  outLon.textContent = lonStr;
  const mapsUrl = `https://www.google.com/maps?q=${latStr},${lonStr}`;
  gmapsLink.href = mapsUrl;
  gmapsLink.textContent = 'Open in Google Maps';
  resultBox.style.display = 'block';
});

// copy
copyBtn.addEventListener('click', ()=>{
  const txt = `${outLat.textContent}, ${outLon.textContent}`;
  navigator.clipboard?.writeText(txt).then(()=> {
    alert('Coordinates copied to clipboard: ' + txt);
  }).catch(()=> {
    prompt('Copy manually:', txt);
  });
});

// init
loadSettings();

// register service worker for PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(()=>{/*ignore*/});
}
