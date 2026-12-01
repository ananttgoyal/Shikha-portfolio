// Single source of truth for everything the website can charge for.
// Prices live ONLY on the server, in paise (₹1 = 100 paise). The browser
// sends a product id; it can never set its own amount.
function surSamvadPrice() {
  return { amount: 149900, label: 'Fixed founder seat price' };
}

const PRODUCTS = {
  'sprint-remote': {
    name: 'Remote 7-Day Growth Sprint',
    description: 'Fixed 7-day engagement · calls + WhatsApp support',
    price: () => ({ amount: 500000, label: 'Fixed fee' })
  },
  'sprint-onsite': {
    name: 'On-Site 7-Day Growth Sprint (Jaipur)',
    description: 'Fixed 7-day engagement · includes one on-site visit in Jaipur',
    price: () => ({ amount: 1000000, label: 'Fixed fee' })
  },
  'sur-samvad': {
    name: 'Sur & Samvad — Founders’ Private Table (6 Dec 2026)',
    description: 'One curated founder seat · garden dinner and acoustic guitar · 6 December in Jaipur',
    price: surSamvadPrice
  }
};

function getProduct(id, now) {
  const p = PRODUCTS[id];
  if (!p) return null;
  const { amount, label } = p.price(now);
  return { id, name: p.name, description: p.description, amount, priceLabel: label };
}

function listProducts(now) {
  return Object.keys(PRODUCTS).map(id => getProduct(id, now));
}

module.exports = { getProduct, listProducts };
