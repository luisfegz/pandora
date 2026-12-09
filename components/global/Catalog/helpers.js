export const formatCOP = (n) =>
  Number(n || 0).toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

// "19 cm" -> 19 (para ordenar medidas de mayor a menor)
const ml = (size) => parseFloat(String(size.weight).replace(",", ".")) || 0;
const bySize = (product) => [...(product.weightAndPrices || [])].sort((a, b) => ml(b) - ml(a));

export const mainSize = (product) => bySize(product)[0] || null;
export const smallestSize = (product) => bySize(product).pop() || null;
export const mainPrice = (product) => mainSize(product)?.priceUnit ?? product.price ?? 0;

// Minúsculas y sin tildes, para que "arabe" encuentre "Árabe"
export const normalize = (text) =>
  String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
