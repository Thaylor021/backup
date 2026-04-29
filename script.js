const mapContainer = document.getElementById('mapContainer');

// ===================== MAPA E MARCADORES =====================
async function carregarMapa() {
  try {
    // Mantém o fetch original do mapa, cidades e recursos
    const res = await fetch('http://localhost:5000/api/mapa');
    const data = await res.json();

    // Limpa marcadores anteriores
    mapContainer.innerHTML = '';

    // Marcadores de cidades
    data.cidades.forEach(cidade => {
      const marker = document.createElement('div');
      marker.className = 'marker city ' + cidade.zona;
      marker.style.left = cidade.x + 'px';
      marker.style.top = cidade.y + 'px';
      marker.title = cidade.nome;
      mapContainer.appendChild(marker);
    });

    // Marcadores de recursos
    data.recursos.forEach(r => {
      const resMarker = document.createElement('div');
      resMarker.className = 'marker resource';
      resMarker.style.left = r.x + 'px';
      resMarker.style.top = r.y + 'px';
      resMarker.title = r.nome + " — Densidade: " + r.densidade;
      mapContainer.appendChild(resMarker);
    });

  } catch (err) {
    console.error("Erro ao carregar API do mapa:", err);
  }
}

// ===================== PREÇOS REAIS ALBION =====================
const ITEMS = [
  { id: "T5_FIBER@1", name: "Fibra T5" },
  { id: "T5_WOODBOARD@1", name: "Prancha de Madeira T5" },
  { id: "T5_SWORD@1", name: "Espada T5" }
];

const LOCATIONS = ["Fort Sterling","Lymhurst","Martlock","Thetford","Bridgewatch"];

async function fetchAlbionPrice(itemId) {
  const url = `https://www.albion-online-data.com/api/v2/stats/prices/${itemId}?locations=${LOCATIONS.join(",")}&qualities=1`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Erro ao buscar dados do Albion Online:", err);
    return [];
  }
}

async function updateItemsTable() {
  const tableBody = document.querySelector("#items-table tbody");
  if (!tableBody) return;
  tableBody.innerHTML = "";

  for (const item of ITEMS) {
    const prices = await fetchAlbionPrice(item.id);

    const minSell = prices.length ? Math.min(...prices.map(p => p.sell_price_min)) : 0;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${minSell}</td>
      <td>${prices.map(p => p.city + ": " + p.sell_price_min).join(" | ")}</td>
    `;
    tableBody.appendChild(row);
  }
}

// ===================== DASHBOARD =====================
async function updateDashboard() {
  let totalProfit = 0;

  for (const item of ITEMS) {
    const prices = await fetchAlbionPrice(item.id);
    if (prices.length > 0) {
      const buy = Math.min(...prices.map(p => p.buy_price_max));
      const sell = Math.max(...prices.map(p => p.sell_price_min));
      totalProfit += sell - buy;
    }
  }

  const profitCard = document.querySelector("#profit-today");
  if (profitCard) profitCard.textContent = totalProfit;
}

// ===================== FUNÇÃO PRINCIPAL =====================
async function atualizarTudo() {
  await carregarMapa();
  await updateItemsTable();
  await updateDashboard();
}

// Primeira vez
atualizarTudo();

// Atualiza a cada 30 segundos
setInterval(atualizarTudo, 30000);