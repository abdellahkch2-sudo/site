const componentsData = {
  cpu: [
    { id: 'c1', name: 'AMD Ryzen 7 7800X3D', price: 389, socket: 'AM5', wattage: 120, tier: 5 },
    { id: 'c2', name: 'Intel Core i7-14700K', price: 399, socket: 'LGA1700', wattage: 250, tier: 5 },
    { id: 'c3', name: 'AMD Ryzen 5 7600X', price: 219, socket: 'AM5', wattage: 105, tier: 3 },
    { id: 'c4', name: 'Intel Core i5-13400F', price: 185, socket: 'LGA1700', wattage: 65, tier: 2 }
  ],
  mobo: [
    { id: 'm1', name: 'ASUS ROG Strix X670E-E', price: 449, socket: 'AM5', ramType: 'DDR5' },
    { id: 'm2', name: 'MSI B650 Gaming Plus WiFi', price: 169, socket: 'AM5', ramType: 'DDR5' },
    { id: 'm3', name: 'GIGABYTE Z790 AORUS Elite', price: 239, socket: 'LGA1700', ramType: 'DDR5' },
    { id: 'm4', name: 'ASRock B760M Pro RS', price: 129, socket: 'LGA1700', ramType: 'DDR5' }
  ],
  gpu: [
    { id: 'g1', name: 'NVIDIA RTX 4090 24GB', price: 1799, wattage: 450, tier: 5 },
    { id: 'g2', name: 'NVIDIA RTX 4070 Ti Super', price: 799, wattage: 285, tier: 4 },
    { id: 'g3', name: 'AMD Radeon RX 7800 XT', price: 499, wattage: 263, tier: 3 },
    { id: 'g4', name: 'NVIDIA RTX 4060 8GB', price: 299, wattage: 115, tier: 2 }
  ],
  ram: [
    { id: 'r1', name: 'Corsair Vengeance 32GB DDR5 6000MHz', price: 115, type: 'DDR5', wattage: 15 },
    { id: 'r2', name: 'G.Skill Trident Z5 64GB DDR5 6400MHz', price: 215, type: 'DDR5', wattage: 20 },
    { id: 'r3', name: 'Crucial 16GB DDR5 4800MHz', price: 55, type: 'DDR5', wattage: 10 }
  ],
  psu: [
    { id: 'p1', name: 'Corsair RM1000x 1000W 80+ Gold', price: 189, capacity: 1000 },
    { id: 'p2', name: 'EVGA SuperNOVA 850W 80+ Gold', price: 135, capacity: 850 },
    { id: 'p3', name: 'Thermaltake Toughpower 650W 80+', price: 79, capacity: 650 }
  ]
};

let buildState = { cpu: null, mobo: null, gpu: null, ram: null, psu: null };

document.addEventListener('DOMContentLoaded', () => {
  populateDropdowns();
  renderCatalog();
});

function populateDropdowns() {
  Object.keys(componentsData).forEach(category => {
    const select = document.getElementById(`${category}-select`);
    componentsData[category].forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = `${item.name} - $${item.price}`;
      select.appendChild(opt);
    });
  });
}

function updateBuild(category, itemId) {
  const selectedItem = componentsData[category].find(x => x.id === itemId) || null;
  buildState[category] = selectedItem;
  
  const label = document.getElementById(`selected-${category}-name`);
  label.textContent = selectedItem ? selectedItem.name : 'Not Selected';

  calculateTotal();
  validateCompatibility();
  calculatePower();
  estimatePerformance();
}

function calculateTotal() {
  const total = Object.values(buildState).reduce((acc, curr) => acc + (curr ? curr.price : 0), 0);
  document.getElementById('total-price').textContent = `$${total.toLocaleString()}`;
}

function validateCompatibility() {
  const statusBox = document.getElementById('compatibility-status');
  const issuesList = document.getElementById('compatibility-issues');
  issuesList.innerHTML = '';
  let issues = [];

  // Socket validation
  if (buildState.cpu && buildState.mobo) {
    if (buildState.cpu.socket !== buildState.mobo.socket) {
      issues.push(`Incompatible Socket: CPU (${buildState.cpu.socket}) does not match Motherboard (${buildState.mobo.socket}).`);
    }
  }

  // Power validation
  const estWattage = calculateEstimatedWattage();
  if (buildState.psu && estWattage > buildState.psu.capacity) {
    issues.push(`Insufficient PSU Power: Build estimated at ${estWattage}W, but PSU capacity is ${buildState.psu.capacity}W.`);
  }

  if (issues.length > 0) {
    statusBox.className = 'status-box invalid';
    statusBox.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Compatibility Issues Found';
    issues.forEach(issue => {
      const li = document.createElement('li');
      li.textContent = issue;
      issuesList.appendChild(li);
    });
  } else {
    statusBox.className = 'status-box valid';
    statusBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> All Selected Components Compatible';
  }
}

function calculateEstimatedWattage() {
  let wattage = 50; // Base overhead for fans & storage
  if (buildState.cpu) wattage += buildState.cpu.wattage;
  if (buildState.gpu) wattage += buildState.gpu.wattage;
  if (buildState.ram) wattage += buildState.ram.wattage;
  return wattage;
}

function calculatePower() {
  const estWattage = calculateEstimatedWattage();
  const psuWattage = buildState.psu ? buildState.psu.capacity : 0;
  
  document.getElementById('est-wattage').textContent = `${estWattage} W`;
  document.getElementById('psu-wattage').textContent = psuWattage ? `${psuWattage} W` : '0 W';

  const powerBar = document.getElementById('power-bar');
  if (psuWattage > 0) {
    const percentage = Math.min((estWattage / psuWattage) * 100, 100);
    powerBar.style.width = `${percentage}%`;
    powerBar.style.backgroundColor = percentage > 90 ? 'var(--danger)' : percentage > 75 ? 'var(--warning)' : 'var(--accent)';
  } else {
    powerBar.style.width = '0%';
  }
}

function estimatePerformance() {
  const cpuTier = buildState.cpu ? buildState.cpu.tier : 0;
  const gpuTier = buildState.gpu ? buildState.gpu.tier : 0;

  if (!cpuTier || !gpuTier) {
    document.getElementById('fps-cyberpunk').textContent = '-- FPS';
    document.getElementById('fps-cod').textContent = '-- FPS';
    document.getElementById('fps-fortnite').textContent = '-- FPS';
    return;
  }

  const baseScore = Math.min(cpuTier, gpuTier) * 18 + gpuTier * 8;
  document.getElementById('fps-cyberpunk').textContent = `~${Math.round(baseScore * 0.85)} FPS`;
  document.getElementById('fps-cod').textContent = `~${Math.round(baseScore * 1.3)} FPS`;
  document.getElementById('fps-fortnite').textContent = `~${Math.round(baseScore * 1.8)} FPS`;
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`${tabName}-tab`).classList.add('active');
  event.currentTarget.classList.add('active');
}

function renderCatalog(filterText = '') {
  const container = document.getElementById('catalog-container');
  container.innerHTML = '';

  Object.keys(componentsData).forEach(category => {
    componentsData[category].forEach(item => {
      if (item.name.toLowerCase().includes(filterText.toLowerCase())) {
        const card = document.createElement('div');
        card.className = 'catalog-card';
        card.innerHTML = `
          <div class="category-tag">${category}</div>
          <h4>${item.name}</h4>
          <div class="specs">
            ${item.socket ? `Socket: ${item.socket} <br>` : ''}
            ${item.wattage ? `Wattage: ${item.wattage}W <br>` : ''}
            ${item.capacity ? `Capacity: ${item.capacity}W <br>` : ''}
          </div>
          <div class="price">$${item.price}</div>
        `;
        container.appendChild(card);
      }
    });
  });
}

function filterCatalog() {
  const val = document.getElementById('catalog-search').value;
  renderCatalog(val);
}
