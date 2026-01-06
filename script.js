let capacity = 5;
let cache = new Map();
let hits = 0;
let misses = 0;

const cacheEl = document.getElementById('cache');
const keyInput = document.getElementById('keyInput');
const valueInput = document.getElementById('valueInput');

// NEW UI ELEMENTS
const cacheSizeEl = document.getElementById("cacheSize");
const mruKeyEl = document.getElementById("mruKey");
const lruKeyEl = document.getElementById("lruKey");
const lastOperationEl = document.getElementById("lastOperation");
const operationLogEl = document.getElementById("operationLog");

/* ---------------- METRICS ---------------- */

function updateMetrics() {
  document.getElementById('hits').innerText = hits;
  document.getElementById('misses').innerText = misses;
}

/* ---------------- CACHE INFO CARD ---------------- */

function updateCacheInfo(lastOp) {
  cacheSizeEl.innerText = `${cache.size} / ${capacity}`;

  const keys = Array.from(cache.keys());
  mruKeyEl.innerText = keys.length ? keys[keys.length - 1] : '-';
  lruKeyEl.innerText = keys.length ? keys[0] : '-';

  lastOperationEl.innerText = lastOp || '-';
}

/* ---------------- OPERATION LOG ---------------- */

function addLog(message) {
  const div = document.createElement("div");
  div.className = "log-item";
  div.innerText = message;
  operationLogEl.prepend(div);
}

/* ---------------- RENDER CACHE ---------------- */

function render() {
  cacheEl.innerHTML = '';

  [...cache.entries()].reverse().forEach(([k, v], i, arr) => {
    const div = document.createElement('div');
    div.className =
      'cache-item' +
      (i === 0 ? ' mru' : '') +
      (i === arr.length - 1 ? ' lru' : '');

    div.innerHTML = `<strong>${k}</strong><small>${v}</small>`;
    cacheEl.appendChild(div);
  });
}

/* ---------------- PUT ---------------- */

function putItem() {
  const key = keyInput.value.trim();
  if (!key) return;

  const value = valueInput.value || '—';

  let evictedKey = null;

  if (cache.has(key)) {
    cache.delete(key);
    addLog(`PUT(${key}, ${value}) → Update existing key`);
  } else {
    addLog(`PUT(${key}, ${value}) → Cache Miss`);
  }

  cache.set(key, value);

  if (cache.size > capacity) {
    evictedKey = cache.keys().next().value;
    cache.delete(evictedKey);
    addLog(`EVICT(${evictedKey}) → LRU removed`);
  }

  render();
  updateCacheInfo("PUT");
}

/* ---------------- GET ---------------- */

function getItem() {
  const key = keyInput.value.trim();
  if (!key) return;

  if (cache.has(key)) {
    const val = cache.get(key);
    cache.delete(key);
    cache.set(key, val);

    hits++;
    addLog(`GET(${key}) → Cache Hit → moved to MRU`);
    updateCacheInfo("GET (Hit)");
  } else {
    misses++;
    addLog(`GET(${key}) → Cache Miss`);
    updateCacheInfo("GET (Miss)");
  }

  render();
  updateMetrics();
}

/* ---------------- RESET ---------------- */

function resetCache() {
  cache.clear();
  hits = 0;
  misses = 0;

  operationLogEl.innerHTML = '';

  render();
  updateMetrics();
  updateCacheInfo("Reset");

  addLog("Cache reset");
}

/* ---------------- EVENTS ---------------- */

document.getElementById('putBtn').onclick = putItem;
document.getElementById('getBtn').onclick = getItem;
document.getElementById('resetBtn').onclick = resetCache;

document.getElementById('capacity').oninput = (e) => {
  capacity = +e.target.value;
  document.getElementById('capVal').innerText = capacity;

  while (cache.size > capacity) {
    const evicted = cache.keys().next().value;
    cache.delete(evicted);
    addLog(`EVICT(${evicted}) → Capacity reduced`);
  }

  render();
  updateCacheInfo("Capacity Change");
};
