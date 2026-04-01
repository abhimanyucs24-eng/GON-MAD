import { getPricesForProduct, insertPrice, updatePrice } from './supabaseService';

/**
 * 🇮🇳 Price Service (INDIA MOCK MODE)
 * Mocks scraping of Indian e-commerce platforms.
 * Structured to be replaced by real APIs (e.g. SerpAPI) later.
 */

// Helper to calculate lowest price from an array of price objects
export const getLowestPrice = (prices = []) => {
  if (prices.length === 0) return null;
  return prices.reduce((lowest, current) => 
    (current.price < lowest.price) ? current : lowest
  , prices[0]);
};

// Generates realistic mocked pricing for Indian platforms based on a base price
const generateMockPrices = (productTitle) => {
  // Simple heuristic for base price; normally would be fetched directly from real APIs
  const basePrice = productTitle.includes("Butter") ? 275 :
                    productTitle.includes("Noodles") ? 140 :
                    productTitle.includes("Biscuits") ? 50 : 300;

  return [
    { source: "Amazon India", price: basePrice + Math.floor(Math.random() * 20), link: "https://amazon.in", inStock: true },
    { source: "Flipkart", price: basePrice - Math.floor(Math.random() * 10), link: "https://flipkart.com", inStock: true },
    { source: "Reliance Smart", price: basePrice + Math.floor(Math.random() * 30), link: "https://reliancesmart.in", inStock: true }
  ];
};

/**
 * Smart Caching: Checks Supabase first for recent prices.
 * If data is older than 6 hours (or empty), regenerates (fetches/scrapes) and updates DB.
 * 
 * @param {string} productId - The Supabase UUID of the product
 * @param {string} productTitle - The product title to generate relevant mock pricing
 */
export const getPrices = async (productId, productTitle = "Unknown") => {
  // 1. Check Supabase 'prices' table cache
  const { data: existingPrices } = await getPricesForProduct(productId);
  
  const now = new Date();
  const sixHoursAgo = new Date(now.getTime() - (6 * 60 * 60 * 1000));
  
  // Validate if we have fetched prices within the last 6 hours
  const hasFreshPrices = existingPrices && existingPrices.length > 0 && 
    new Date(existingPrices[0].last_updated) > sixHoursAgo;

  if (hasFreshPrices) {
    console.log("Using cached prices from Supabase!");
    return existingPrices;
  }

  // 2. Fetch new prices (Mock mode fallback ready to be swapped with Real Scraper)
  console.log("Fetching new live prices for India...");
  const newPrices = generateMockPrices(productTitle);

  // 3. Save / Update to Supabase cache
  const savedPrices = [];
  for (const priceObj of newPrices) {
    const existingRow = existingPrices?.find(p => p.source === priceObj.source);
    
    if (existingRow) {
      const { data } = await updatePrice(existingRow.id, priceObj.price);
      if (data) savedPrices.push(data);
    } else {
      const { data } = await insertPrice({
        product_id: productId,
        source: priceObj.source,
        price: priceObj.price,
      });
      if (data) savedPrices.push(data);
    }
  }

  return savedPrices.length > 0 ? savedPrices : newPrices;
};
