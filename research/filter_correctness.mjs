/**
 * Minimal, dependency-free API correctness check for the deployed marketplace.
 * Run: node research/filter_correctness.mjs
 *
 * This does not measure farmer impact. It only checks API response behaviour.
 */

const baseUrl = "https://kisan-market-ai.vercel.app/api/marketplace";

async function getMarketplace(query) {
  const response = await fetch(`${baseUrl}?${query}`);
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}: ${query}`);
  }
  return response.json();
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const vegetables = await getMarketplace("category=Vegetables&limit=9");
assert(Array.isArray(vegetables.products), "Category response must contain products.");
assert(
  vegetables.products.every((product) => product.category === "Vegetables"),
  "Category filter returned a non-vegetable product."
);

const priceRange = await getMarketplace("minPrice=10&maxPrice=30&limit=9");
assert(
  priceRange.products.every((product) => product.price_per_unit >= 10 && product.price_per_unit <= 30),
  "Price-range filter returned a product outside the requested range."
);

const emptyResult = await getMarketplace("crop=__not_a_real_crop__&limit=9");
assert(emptyResult.total === 0, "Unknown crop should return total=0.");
assert(emptyResult.totalPages === 1, "Empty result should return totalPages=1.");

const firstPage = await getMarketplace("sort=newest&page=1&limit=2");
const secondPage = await getMarketplace("sort=newest&page=2&limit=2");
const firstIds = new Set(firstPage.products.map((product) => product.id));
assert(
  secondPage.products.every((product) => !firstIds.has(product.id)),
  "Page 1 and page 2 contain an overlapping product."
);

console.log("Marketplace API correctness checks passed.");
