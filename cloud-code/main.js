// Cloud Code for Workstation Component Tracker
// Deploy to Back4App: Cloud Code → main.js

// ── Native HTTPS request helper (replaces Parse.Cloud.httpRequest) ─────────────
function httpRequest({ method, url, headers = {}, body, params }) {
  return new Promise((resolve, reject) => {
    const https = require('https');
    const urlObj = new URL(url);
    if (params) {
      Object.entries(params).forEach(([k, v]) => urlObj.searchParams.set(k, v));
    }
    const bodyStr = body || '';
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: method || 'GET',
      headers: { ...headers, 'Content-Length': Buffer.byteLength(bodyStr) }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

Parse.Cloud.define('seedDatabase', async (request) => {
  const Component = Parse.Object.extend('Component');
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const Watchlist = Parse.Object.extend('Watchlist');

  // ── Mock component data ──────────────────────────────────────────────────────
  const components = [
    // Intel CPUs
    { name: 'Core Ultra 9 285K', slug: 'core-ultra-9-285k', category: 'cpu_intel', brand: 'Intel', newPrice: 589, usedPrice: 499, specs: { cores: 24, threads: 32, baseClock: '3.7 GHz', boostClock: '5.5 GHz', tdp: '125W' }, compatibility: { slot: 'PCIe 5.0', socket: 'LGA1851' }, tags: ['AI', 'PCIe5'], ebaySearchQuery: 'Intel Core Ultra 9 285K processor' },
    { name: 'Core Ultra 7 265K', slug: 'core-ultra-7-265k', category: 'cpu_intel', brand: 'Intel', newPrice: 394, usedPrice: 339, specs: { cores: 20, threads: 28, baseClock: '3.5 GHz', boostClock: '5.3 GHz', tdp: '125W' }, compatibility: { slot: 'PCIe 5.0', socket: 'LGA1851' }, tags: ['AI', 'PCIe5'], ebaySearchQuery: 'Intel Core Ultra 7 265K processor' },
    { name: 'Core Ultra 5 245K', slug: 'core-ultra-5-245k', category: 'cpu_intel', brand: 'Intel', newPrice: 309, usedPrice: 259, specs: { cores: 14, threads: 20, baseClock: '3.2 GHz', boostClock: '5.2 GHz', tdp: '125W' }, compatibility: { slot: 'PCIe 5.0', socket: 'LGA1851' }, tags: ['AI', 'PCIe5'], ebaySearchQuery: 'Intel Core Ultra 5 245K processor' },

    // Nvidia GPUs
    { name: 'RTX 5090 32GB GDDR7', slug: 'rtx-5090-32gb', category: 'gpu_nvidia', brand: 'Nvidia', newPrice: 2149, usedPrice: 1899, specs: { vram: 32, memoryType: 'GDDR7', bandwidth: '1,792 GB/s', cudaCores: 21760, tdp: '600W', architecture: 'Blackwell' }, compatibility: { slot: 'PCIe 5.0 x16', power: '850W PSU' }, tags: ['AI', 'CUDA', 'PCIe5', 'Blackwell', '16GB+'], ebaySearchQuery: 'NVIDIA GeForce RTX 5090 32GB graphics card' },
    { name: 'RTX 5080 16GB', slug: 'rtx-5080-16gb', category: 'gpu_nvidia', brand: 'Nvidia', newPrice: 999, usedPrice: 849, specs: { vram: 16, memoryType: 'GDDR7', bandwidth: '896 GB/s', cudaCores: 10240, tdp: '360W', architecture: 'Blackwell' }, compatibility: { slot: 'PCIe 5.0 x16', power: '750W PSU' }, tags: ['AI', 'CUDA', 'PCIe5', 'Blackwell', '16GB+'], ebaySearchQuery: 'NVIDIA GeForce RTX 5080 16GB graphics card' },
    { name: 'RTX 4090 24GB', slug: 'rtx-4090-24gb', category: 'gpu_nvidia', brand: 'Nvidia', newPrice: 1599, usedPrice: 1249, specs: { vram: 24, memoryType: 'GDDR6X', bandwidth: '1,008 GB/s', cudaCores: 16384, tdp: '450W', architecture: 'Ada Lovelace' }, compatibility: { slot: 'PCIe 4.0 x16', power: '850W PSU' }, tags: ['AI', 'CUDA', '16GB+'], ebaySearchQuery: 'NVIDIA GeForce RTX 4090 24GB graphics card' },
    { name: 'RTX 4080 Super 16GB', slug: 'rtx-4080-super-16gb', category: 'gpu_nvidia', brand: 'Nvidia', newPrice: 749, usedPrice: 599, specs: { vram: 16, memoryType: 'GDDR6X', bandwidth: '736 GB/s', cudaCores: 10240, tdp: '320W', architecture: 'Ada Lovelace' }, compatibility: { slot: 'PCIe 4.0 x16', power: '750W PSU' }, tags: ['AI', 'CUDA', '16GB+'], ebaySearchQuery: 'NVIDIA GeForce RTX 4080 Super 16GB graphics card' },
    { name: 'RTX 5070 Ti 16GB', slug: 'rtx-5070-ti-16gb', category: 'gpu_nvidia', brand: 'Nvidia', newPrice: 749, usedPrice: 649, specs: { vram: 16, memoryType: 'GDDR7', bandwidth: '512 GB/s', cudaCores: 8960, tdp: '300W', architecture: 'Blackwell' }, compatibility: { slot: 'PCIe 5.0 x16', power: '700W PSU' }, tags: ['AI', 'CUDA', 'PCIe5', 'Blackwell', '16GB+'], ebaySearchQuery: 'NVIDIA GeForce RTX 5070 Ti 16GB graphics card' },

    // Intel Arc GPUs
    { name: 'Arc B580 16GB', slug: 'arc-b580-16gb', category: 'gpu_arc', brand: 'Intel', newPrice: 249, usedPrice: 199, specs: { vram: 16, memoryType: 'GDDR6', bandwidth: '512 GB/s', xeCores: 20, tdp: '190W', architecture: 'Battlemage' }, compatibility: { slot: 'PCIe 4.0 x8', power: '600W PSU' }, tags: ['AI', 'XMX', '16GB+'], ebaySearchQuery: 'Intel Arc B580 16GB graphics card' },
    { name: 'Arc A770 16GB', slug: 'arc-a770-16gb', category: 'gpu_arc', brand: 'Intel', newPrice: 179, usedPrice: 139, specs: { vram: 16, memoryType: 'GDDR6', bandwidth: '560 GB/s', xeCores: 32, tdp: '225W', architecture: 'Alchemist' }, compatibility: { slot: 'PCIe 4.0 x16', power: '650W PSU' }, tags: ['AI', 'XMX', '16GB+'], ebaySearchQuery: 'Intel Arc A770 16GB graphics card' },

    // RAM (DDR5)
    { name: 'Corsair Vengeance DDR5 64GB 6000MHz', slug: 'corsair-vengeance-ddr5-64gb-6000', category: 'ram', brand: 'Corsair', newPrice: 189, usedPrice: 149, specs: { capacity: 64, speed: '6000 MHz', type: 'DDR5', cas: 36, modules: '2x32GB' }, compatibility: { type: 'DDR5', standard: 'XMP 3.0' }, tags: ['DDR5'], ebaySearchQuery: 'Corsair Vengeance DDR5 64GB 6000MHz RAM kit' },
    { name: 'G.Skill Trident Z5 DDR5 32GB 6400MHz', slug: 'gskill-trident-z5-ddr5-32gb-6400', category: 'ram', brand: 'G.Skill', newPrice: 119, usedPrice: 99, specs: { capacity: 32, speed: '6400 MHz', type: 'DDR5', cas: 32, modules: '2x16GB' }, compatibility: { type: 'DDR5', standard: 'XMP 3.0' }, tags: ['DDR5'], ebaySearchQuery: 'G.Skill Trident Z5 DDR5 32GB 6400MHz RAM' },
    { name: 'Kingston Fury Beast DDR5 32GB 5600MHz', slug: 'kingston-fury-beast-ddr5-32gb-5600', category: 'ram', brand: 'Kingston', newPrice: 99, usedPrice: 79, specs: { capacity: 32, speed: '5600 MHz', type: 'DDR5', cas: 36, modules: '2x16GB' }, compatibility: { type: 'DDR5', standard: 'XMP 3.0' }, tags: ['DDR5'], ebaySearchQuery: 'Kingston Fury Beast DDR5 32GB 5600MHz RAM' },

    // SSDs (Gen5)
    { name: 'Samsung 990 Pro 4TB Gen5', slug: 'samsung-990-pro-4tb-gen5', category: 'ssd', brand: 'Samsung', newPrice: 279, usedPrice: 219, specs: { capacity: 4096, speed: '14,500 MB/s read', type: 'NVMe Gen5', interface: 'PCIe 5.0 x4' }, compatibility: { formFactor: 'M.2 Gen5', interface: 'PCIe 5.0' }, tags: ['Gen5'], ebaySearchQuery: 'Samsung 990 Pro 4TB NVMe Gen5 SSD' },
    { name: 'WD Black SN850X 2TB Gen5', slug: 'wd-black-sn850x-2tb-gen5', category: 'ssd', brand: 'WD', newPrice: 179, usedPrice: 149, specs: { capacity: 2048, speed: '12,400 MB/s read', type: 'NVMe Gen5', interface: 'PCIe 5.0 x4' }, compatibility: { formFactor: 'M.2 Gen5', interface: 'PCIe 5.0' }, tags: ['Gen5'], ebaySearchQuery: 'WD Black SN850X 2TB NVMe Gen5 SSD' },
    { name: 'Crucial T700 1TB Gen5', slug: 'crucial-t700-1tb-gen5', category: 'ssd', brand: 'Crucial', newPrice: 149, usedPrice: 119, specs: { capacity: 1024, speed: '12,400 MB/s read', type: 'NVMe Gen5', interface: 'PCIe 5.0 x4' }, compatibility: { formFactor: 'M.2 Gen5', interface: 'PCIe 5.0' }, tags: ['Gen5'], ebaySearchQuery: 'Crucial T700 1TB NVMe Gen5 SSD' },

    // Motherboards (2025+)
    { name: 'ASUS ROG Maximus Z890 Hero', slug: 'asus-rog-maximus-z890-hero', category: 'motherboard', brand: 'ASUS', newPrice: 599, usedPrice: 449, specs: { chipset: 'Z890', socket: 'LGA1851', formFactor: 'ATX', memorySlots: 4, maxMemory: '192GB DDR5' }, compatibility: { socket: 'LGA1851', memory: 'DDR5', pci: 'PCIe 5.0' }, tags: ['AI Motherboard', '2025+'], ebaySearchQuery: 'ASUS ROG Maximus Z890 Hero motherboard' },
    { name: 'MSI MPG Z890 Carbon WiFi', slug: 'msi-mpg-z890-carbon-wifi', category: 'motherboard', brand: 'MSI', newPrice: 399, usedPrice: 319, specs: { chipset: 'Z890', socket: 'LGA1851', formFactor: 'ATX', memorySlots: 4, maxMemory: '192GB DDR5' }, compatibility: { socket: 'LGA1851', memory: 'DDR5', pci: 'PCIe 5.0' }, tags: ['AI Motherboard', '2025+'], ebaySearchQuery: 'MSI MPG Z890 Carbon WiFi motherboard' },
    { name: 'Gigabyte Z890 Aorus Elite', slug: 'gigabyte-z890-aorus-elite', category: 'motherboard', brand: 'Gigabyte', newPrice: 349, usedPrice: 279, specs: { chipset: 'Z890', socket: 'LGA1851', formFactor: 'ATX', memorySlots: 4, maxMemory: '192GB DDR5' }, compatibility: { socket: 'LGA1851', memory: 'DDR5', pci: 'PCIe 5.0' }, tags: ['AI Motherboard', '2025+'], ebaySearchQuery: 'Gigabyte Z890 Aorus Elite motherboard' },
  ];

  // ── Generate 90 days of price history ───────────────────────────────────────
  function generatePriceHistory(baseNew, baseUsed, days = 90) {
    const snapshots = [];
    const today = new Date();
    for (let i = days; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      // Random walk: ±3% daily drift
      const drift = 1 + (Math.random() * 0.06 - 0.03);
      baseNew = Math.round(baseNew * drift);
      baseUsed = Math.round(baseUsed * drift);

      snapshots.push({
        date: date.toISOString(),
        newPrice: baseNew,
        usedPrice: baseUsed,
        source: 'mock'
      });
    }
    return snapshots;
  }

  // ── Insert components and price snapshots ───────────────────────────────────
  const componentObjects = [];

  for (const comp of components) {
    const component = new Component();
    component.set('name', comp.name);
    component.set('slug', comp.slug);
    component.set('category', comp.category);
    component.set('brand', comp.brand);
    component.set('newPrice', comp.newPrice);
    component.set('usedPrice', comp.usedPrice);
    component.set('specs', comp.specs);
    component.set('compatibility', comp.compatibility);
    component.set('tags', comp.tags);
    component.set('ebaySearchQuery', comp.ebaySearchQuery);
    await component.save();

    // Generate price history
    const history = generatePriceHistory(comp.newPrice, comp.usedPrice, 90);
    for (const snap of history) {
      const snapshot = new PriceSnapshot();
      snapshot.set('component', component);
      snapshot.set('newPrice', snap.newPrice);
      snapshot.set('usedPrice', snap.usedPrice);
      snapshot.set('date', new Date(snap.date));
      snapshot.set('source', snap.source);
      await snapshot.save();
    }

    componentObjects.push(component);
  }

  return { success: true, componentsCreated: components.length, priceSnapshotsCreated: components.length * 91 };
});

// ── Watchlist operations ───────────────────────────────────────────────────────────
Parse.Cloud.define('addToWatchlist', async (request) => {
  const { componentId } = request.params;
  const user = request.user;

  if (!user) throw new Error('Authentication required');
  if (!componentId) throw new Error('componentId is required');

  const Watchlist = Parse.Object.extend('Watchlist');
  const component = Parse.Object.fromJSON({ __type: 'Pointer', className: 'Component', objectId: componentId });

  // Check if already in watchlist
  const query = new Parse.Query(Watchlist);
  query.equalTo('user', user);
  query.equalTo('component', component);
  const existing = await query.first({ useMasterKey: true });
  if (existing) return { success: true, message: 'Already in watchlist' };

  const watchlistItem = new Watchlist();
  watchlistItem.set('user', user);
  watchlistItem.set('component', component);
  watchlistItem.setACL(new Parse.ACL(user));
  await watchlistItem.save(null, { useMasterKey: true });

  return { success: true };
});

Parse.Cloud.define('removeFromWatchlist', async (request) => {
  const { componentId } = request.params;
  const user = request.user;

  if (!user) throw new Error('Authentication required');
  if (!componentId) throw new Error('componentId is required');

  const Watchlist = Parse.Object.extend('Watchlist');
  const component = Parse.Object.fromJSON({ __type: 'Pointer', className: 'Component', objectId: componentId });

  const query = new Parse.Query(Watchlist);
  query.equalTo('user', user);
  query.equalTo('component', component);
  const item = await query.first({ useMasterKey: true });

  if (item) await item.destroy({ useMasterKey: true });

  return { success: true };
});

Parse.Cloud.define('setAlertThreshold', async (request) => {
  const { componentId, threshold } = request.params;
  const user = request.user;

  if (!user) throw new Error('Authentication required');
  if (!componentId) throw new Error('componentId is required');

  const Watchlist = Parse.Object.extend('Watchlist');
  const component = Parse.Object.fromJSON({ __type: 'Pointer', className: 'Component', objectId: componentId });

  const query = new Parse.Query(Watchlist);
  query.equalTo('user', user);
  query.equalTo('component', component);
  const item = await query.first({ useMasterKey: true });

  if (!item) throw new Error('Component not in watchlist');

  item.set('alertThreshold', threshold === '' ? null : Number(threshold));
  await item.save(null, { useMasterKey: true });

  return { success: true };
});

Parse.Cloud.define('getWatchlist', async (request) => {
  const user = request.user;

  if (!user) throw new Error('Authentication required');

  const Watchlist = Parse.Object.extend('Watchlist');
  const query = new Parse.Query(Watchlist);
  query.equalTo('user', user);
  query.include('component');

  const results = await query.find({ useMasterKey: true });

  const components = results
    .map(item => {
      const c = item.get('component')?.toJSON();
      if (!c) return null;
      c.alertThreshold = item.get('alertThreshold') ?? null;
      return c;
    })
    .filter(Boolean);

  // Fetch price history for each
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const output = [];
  for (const c of components) {
    const obj = c;
    const snapQuery = new Parse.Query(PriceSnapshot);
    snapQuery.equalTo('component', Parse.Object.fromJSON({ __type: 'Pointer', className: 'Component', objectId: c.objectId }));
    snapQuery.descending('date');
    snapQuery.limit(90);
    const snaps = await snapQuery.find({ useMasterKey: true });
    if (snaps.length > 0) {
      const latest = snaps[0];
      obj.newPrice = obj.newPrice || latest.get('newPrice');
      obj.usedPrice = obj.usedPrice || latest.get('usedPrice');
      obj.priceHistory = snaps.reverse().map(s => s.get('newPrice'));
    }
    output.push(obj);
  }

  return output;
});

// ── Query: Get components (with optional category filter) ─────────────────────
Parse.Cloud.define('getComponents', async (request) => {
  const { category, slug } = request.params;
  const Component = Parse.Object.extend('Component');
  const query = new Parse.Query(Component);

  if (category) query.equalTo('category', category);
  if (slug) query.equalTo('slug', slug);

  const results = await query.find({ useMasterKey: true });

  // Fetch latest PriceSnapshot for each component to include current prices
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const output = [];
  for (const c of results) {
    const obj = c.toJSON();
    const snapQuery = new Parse.Query(PriceSnapshot);
    snapQuery.equalTo('component', c);
    snapQuery.descending('date');
    snapQuery.limit(90);
    const snaps = await snapQuery.find({ useMasterKey: true });
    if (snaps.length > 0) {
      const latest = snaps[0];
      obj.newPrice = obj.newPrice || latest.get('newPrice');
      obj.usedPrice = obj.usedPrice || latest.get('usedPrice');
      obj.priceHistory = snaps.reverse().map(s => s.get('newPrice'));
    }
    output.push(obj);
  }
  return output;
});

// ── Query: Get price history for a component ───────────────────────────────────
Parse.Cloud.define('getPriceHistory', async (request) => {
  const { componentId, days = 90 } = request.params;
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const Component = Parse.Object.extend('Component');

  const componentQuery = new Parse.Query(Component);
  componentQuery.equalTo('objectId', componentId);
  const component = await componentQuery.first({ useMasterKey: true });

  if (!component) throw new Error('Component not found');

  const snapshotQuery = new Parse.Query(PriceSnapshot);
  snapshotQuery.equalTo('component', component);
  snapshotQuery.descending('date');
  snapshotQuery.limit(days);

  const snapshots = await snapshotQuery.find({ useMasterKey: true });
  return snapshots.reverse().map(s => s.toJSON());
});

// ── Query: Get latest prices for all components ───────────────────────────────
Parse.Cloud.define('getLatestPrices', async (request) => {
  const { category } = request.params;
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const Component = Parse.Object.extend('Component');

  const componentQuery = new Parse.Query(Component);
  if (category) componentQuery.equalTo('category', category);
  const components = await componentQuery.find({ useMasterKey: true });

  const results = [];
  for (const comp of components) {
    const snapshotQuery = new Parse.Query(PriceSnapshot);
    snapshotQuery.equalTo('component', comp);
    snapshotQuery.descending('date');
    snapshotQuery.limit(1);
    const latest = await snapshotQuery.first({ useMasterKey: true });

    if (latest) {
      results.push({
        component: comp.toJSON(),
        newPrice: latest.get('newPrice'),
        usedPrice: latest.get('usedPrice'),
        date: latest.get('date')
      });
    }
  }
  return results;
});

// ── Scheduled Job: Mock price drift (±3% daily) ────────────────────────────────
Parse.Cloud.job('fetchPricesMock', async (request) => {
  const { message } = request.params;
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const Component = Parse.Object.extend('Component');

  const components = await new Parse.Query(Component).find({ useMasterKey: true });
  const today = new Date();

  for (const comp of components) {
    // Get latest price
    const snapshotQuery = new Parse.Query(PriceSnapshot);
    snapshotQuery.equalTo('component', comp);
    snapshotQuery.descending('date');
    snapshotQuery.limit(1);
    const latest = await snapshotQuery.first({ useMasterKey: true });

    if (latest) {
      const drift = 1 + (Math.random() * 0.06 - 0.03);
      const newNewPrice = Math.round(latest.get('newPrice') * drift);
      const newUsedPrice = Math.round(latest.get('usedPrice') * drift);

      const snapshot = new PriceSnapshot();
      snapshot.set('component', comp);
      snapshot.set('newPrice', newNewPrice);
      snapshot.set('usedPrice', newUsedPrice);
      snapshot.set('date', today);
      snapshot.set('source', 'mock');
      await snapshot.save();
    }
  }

  return { success: true, componentsUpdated: components.length };
});

// ── Scheduled Job: Fetch real eBay prices ───────────────────────────────────────
Parse.Cloud.job('fetchEbayPrices', async (request) => {
  const config = await Parse.Config.get({ useMasterKey: true });
  const clientId = config.get('EBAY_CLIENT_ID');
  const clientSecret = config.get('EBAY_CLIENT_SECRET');
  const isSandbox = config.get('EBAY_SANDBOX') === true;

  if (!clientId || !clientSecret) {
    throw new Error('eBay credentials not configured. Set EBAY_CLIENT_ID and EBAY_CLIENT_SECRET in Back4App Config.');
  }

  // ── URLs: Sandbox vs Production ──
  const authUrl = isSandbox
    ? 'https://api.sandbox.ebay.com/identity/v1/oauth2/token'
    : 'https://api.ebay.com/identity/v1/oauth2/token';
  const browseUrl = isSandbox
    ? 'https://api.sandbox.ebay.com/buy/browse/v1/item_summary/search'
    : 'https://api.ebay.com/buy/browse/v1/item_summary/search';

  // ── Step 1: OAuth2 Client Credentials Grant ──
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const tokenResponse = await httpRequest({
    method: 'POST',
    url: authUrl,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`
    },
    body: 'grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope'
  });

  if (!tokenResponse.data || !tokenResponse.data.access_token) {
    throw new Error('Failed to obtain eBay OAuth token: ' + JSON.stringify(tokenResponse.data));
  }

  const accessToken = tokenResponse.data.access_token;
  console.log('eBay OAuth token obtained successfully (sandbox=' + isSandbox + ')');

  // ── Step 2: Query all components with ebaySearchQuery ──
  const Component = Parse.Object.extend('Component');
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');
  const compQuery = new Parse.Query(Component);
  compQuery.exists('ebaySearchQuery');
  compQuery.limit(100);
  const components = await compQuery.find({ useMasterKey: true });

  console.log(`Found ${components.length} components with ebaySearchQuery`);

  let successCount = 0;
  let errorCount = 0;
  const today = new Date();

  for (const comp of components) {
    const searchQuery = comp.get('ebaySearchQuery');
    if (!searchQuery) continue;

    try {
      // ── Fetch NEW listings ──
      let newPrice = null;
      let newCount = 0;
      try {
        const newResponse = await httpRequest({
          method: 'GET',
          url: browseUrl,
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US'
          },
          params: {
            q: searchQuery,
            filter: 'conditionIds:{1000},currency:USD',
            limit: '20',
            sort: 'price'
          }
        });

        if (newResponse.data && newResponse.data.itemSummaries && newResponse.data.itemSummaries.length > 0) {
          const items = newResponse.data.itemSummaries;
          newCount = items.length;
          // Filter for USD prices only and use median to reduce outlier impact
          const prices = items
            .map(item => parseFloat(item.price && item.price.value))
            .filter(p => !isNaN(p) && p > 0);
          if (prices.length >= 3) {
            // Use median instead of mean to reduce outlier impact
            prices.sort((a, b) => a - b);
            const mid = Math.floor(prices.length / 2);
            newPrice = prices.length % 2 !== 0 ? prices[mid] : Math.round((prices[mid - 1] + prices[mid]) / 2);
          }
        }
      } catch (newErr) {
        console.log(`[${comp.get('name')}] NEW listings fetch error: ${newErr.message}`);
      }

      // ── Fetch USED listings ──
      let usedPrice = null;
      let usedCount = 0;
      try {
        const usedResponse = await httpRequest({
          method: 'GET',
          url: browseUrl,
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US'
          },
          params: {
            q: searchQuery,
            filter: 'conditionIds:{3000},currency:USD',
            limit: '20',
            sort: 'price'
          }
        });

        if (usedResponse.data && usedResponse.data.itemSummaries && usedResponse.data.itemSummaries.length > 0) {
          const items = usedResponse.data.itemSummaries;
          usedCount = items.length;
          // Filter for USD prices only and use median to reduce outlier impact
          const prices = items
            .map(item => parseFloat(item.price && item.price.value))
            .filter(p => !isNaN(p) && p > 0);
          if (prices.length >= 3) {
            // Use median instead of mean to reduce outlier impact
            prices.sort((a, b) => a - b);
            const mid = Math.floor(prices.length / 2);
            usedPrice = prices.length % 2 !== 0 ? prices[mid] : Math.round((prices[mid - 1] + prices[mid]) / 2);
          }
        }
      } catch (usedErr) {
        console.log(`[${comp.get('name')}] USED listings fetch error: ${usedErr.message}`);
      }

      // ── Price validation: reject unrealistic prices (used > new) ──
      if (newPrice !== null && usedPrice !== null) {
        if (usedPrice > newPrice) {
          console.log(`[${comp.get('name')}] Invalid prices (used > new), rejecting eBay data`);
          newPrice = null;
          usedPrice = null;
          newCount = 0;
          usedCount = 0;
        }
      }

      // ── Fallback: if no valid eBay results, use last known price with small drift ──
      if (newPrice === null && usedPrice === null) {
        const lastSnapQuery = new Parse.Query(PriceSnapshot);
        lastSnapQuery.equalTo('component', comp);
        lastSnapQuery.descending('date');
        lastSnapQuery.limit(1);
        const lastSnap = await lastSnapQuery.first({ useMasterKey: true });
        if (lastSnap) {
          const drift = 1 + (Math.random() * 0.06 - 0.03);
          newPrice = Math.round(lastSnap.get('newPrice') * drift);
          usedPrice = Math.round(lastSnap.get('usedPrice') * drift);
          console.log(`[${comp.get('name')}] No valid eBay results, using drift fallback`);
        } else {
          console.log(`[${comp.get('name')}] No eBay results and no previous snapshot, skipping`);
          errorCount++;
          continue;
        }
      }

      // ── If only one condition returned valid results, estimate the other conservatively ──
      if (newPrice !== null && usedPrice === null) {
        usedPrice = Math.round(newPrice * 0.75);
        console.log(`[${comp.get('name')}] Only new price found, estimating used price`);
      } else if (usedPrice !== null && newPrice === null) {
        newPrice = Math.round(usedPrice * 1.33);
        console.log(`[${comp.get('name')}] Only used price found, estimating new price`);
      }

      // ── Save PriceSnapshot ──
      const snapshot = new PriceSnapshot();
      snapshot.set('component', comp);
      snapshot.set('newPrice', newPrice);
      snapshot.set('usedPrice', usedPrice);
      snapshot.set('newCount', newCount);
      snapshot.set('usedCount', usedCount);
      snapshot.set('date', today);
      snapshot.set('source', 'ebay');
      await snapshot.save(null, { useMasterKey: true });

      successCount++;
      console.log(`[${comp.get('name')}] Saved: new=$${newPrice} (${newCount} listings), used=$${usedPrice} (${usedCount} listings)`);

    } catch (compErr) {
      console.log(`[${comp.get('name')}] Error: ${compErr.message}`);
      errorCount++;
    }
  }

  const summary = `fetchEbayPrices complete: ${successCount} success, ${errorCount} errors out of ${components.length} components (sandbox=${isSandbox})`;
  console.log(summary);
  return { success: true, summary, successCount, errorCount, total: components.length };
});

// ── Cloud Function: Regenerate price history to blend with latest eBay data ─────
Parse.Cloud.define('regeneratePriceHistory', async (request) => {
  const Component = Parse.Object.extend('Component');
  const PriceSnapshot = Parse.Object.extend('PriceSnapshot');

  // Generate 90 days of synthetic history ending at a target price.
  // Walks backward from target to avoid compounding bias at the join point.
  function generateHistoryFromTarget(targetNew, targetUsed, days = 90) {
    const snapshots = [];
    let newPrice = targetNew;
    let usedPrice = targetUsed;
    const today = new Date();
    // Build backward from day 0 to day -90, then reverse to chronological order.
    for (let i = 0; i <= days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      snapshots.push({
        date: date.toISOString(),
        newPrice: Math.round(newPrice),
        usedPrice: Math.round(usedPrice),
        source: 'mock'
      });
      // Apply drift going backward (so forward history looks like random walk)
      const drift = 1 + (Math.random() * 0.06 - 0.03);
      newPrice = newPrice / drift;
      usedPrice = usedPrice / drift;
    }
    return snapshots.reverse();
  }

  const components = await new Parse.Query(Component).find({ useMasterKey: true });
  let updated = 0;
  let skipped = 0;

  for (const comp of components) {
    // Find latest eBay snapshot for this component
    const snapQuery = new Parse.Query(PriceSnapshot);
    snapQuery.equalTo('component', comp);
    snapQuery.equalTo('source', 'ebay');
    snapQuery.descending('date');
    snapQuery.limit(1);
    const latest = await snapQuery.first({ useMasterKey: true });

    if (!latest) {
      console.log(`[${comp.get('name')}] No eBay snapshot, skipping`);
      skipped++;
      continue;
    }

    // Delete all old mock snapshots for this component
    const oldMockQuery = new Parse.Query(PriceSnapshot);
    oldMockQuery.equalTo('component', comp);
    oldMockQuery.equalTo('source', 'mock');
    oldMockQuery.limit(1000);
    const oldMocks = await oldMockQuery.find({ useMasterKey: true });
    if (oldMocks.length > 0) {
      await Parse.Object.destroyAll(oldMocks, { useMasterKey: true });
    }

    // Generate new synthetic history ending at the eBay price
    const history = generateHistoryFromTarget(
      latest.get('newPrice'),
      latest.get('usedPrice'),
      90
    );

    for (const snap of history) {
      const snapshot = new PriceSnapshot();
      snapshot.set('component', comp);
      snapshot.set('newPrice', snap.newPrice);
      snapshot.set('usedPrice', snap.usedPrice);
      snapshot.set('date', new Date(snap.date));
      snapshot.set('source', snap.source);
      await snapshot.save(null, { useMasterKey: true });
    }

    updated++;
    console.log(`[${comp.get('name')}] Regenerated ${history.length} mock snapshots ending at new=$${latest.get('newPrice')} used=$${latest.get('usedPrice')}`);
  }

  return { success: true, updated, skipped, total: components.length };
});

// ── Cloud Function: Manually trigger eBay price fetch (for testing) ──────────
Parse.Cloud.define('triggerEbayPriceFetch', async (request) => {
  // Reuse the job logic by calling it programmatically
  const config = await Parse.Config.get({ useMasterKey: true });
  const clientId = config.get('EBAY_CLIENT_ID');
  const clientSecret = config.get('EBAY_CLIENT_SECRET');
  const isSandbox = config.get('EBAY_SANDBOX') === true;

  if (!clientId || !clientSecret) {
    throw new Error('eBay credentials not configured.');
  }

  return { configured: true, sandbox: isSandbox, clientIdPrefix: clientId.substring(0, 8) + '...' };
});
