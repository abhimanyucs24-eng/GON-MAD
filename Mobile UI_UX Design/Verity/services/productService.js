import { getProductByUpc, insertProduct } from './supabaseService';

const SERP_API_KEY = "72794d9ad1218ec92cd9fd229e5b24e05f0520f295c0e7218aa1a0c828140269";

// Fallback Mock Database
const MOCK_PRODUCTS = {
  "8901030865023": {
    upc: "8901030865023",
    title: "Amul Butter 500g",
    brand: "Amul",
    image: "https://via.placeholder.com/300/F9D71C/000000?text=Amul+Butter"
  },
  "8906007280086": {
    upc: "8906007280086",
    title: "Maggi 2-Minute Noodles",
    brand: "Nestlé",
    image: "https://via.placeholder.com/300/F8D02C/E32D26?text=Maggi"
  },
  "8901719102434": {
    upc: "8901719102434",
    title: "Parle-G Original Gluco Biscuits",
    brand: "Parle",
    image: "https://via.placeholder.com/300/EFDF5A/D12423?text=Parle-G"
  },
  "8901030720452": {
    upc: "8901030720452",
    title: "Brooke Bond Taj Mahal Tea",
    brand: "Brooke Bond",
    image: "https://via.placeholder.com/300/BA1C22/FFFFFF?text=Taj+Mahal+Tea"
  }
};

const FALLBACK_PRODUCT = {
  title: "Unknown Product",
  brand: "Unknown",
  image: "https://via.placeholder.com/300/CCCCCC/666666?text=Unknown+Product"
};

/**
 * Fetch a product by barcode.
 * Uses SerpAPI Google Shopping for real-time data.
 * Caches the fetched product into the Supabase 'products' table.
 * 
 * @param {string} barcode - The UPC/EAN barcode to search
 */
export const getProduct = async (barcode) => {
  // 1. Check Supabase first (Local DB Cache)
  const { data: existingProduct } = await getProductByUpc(barcode);
  
  if (existingProduct) {
    return existingProduct; // Return from cache if we already fetched it before
  }

  // 2. Fetch from SerpAPI External Source
  let fetchedProduct = null;
  
  try {
    const url = `https://serpapi.com/search.json?engine=google_shopping&q=${barcode}&gl=in&hl=en&api_key=${SERP_API_KEY}`;
    const response = await fetch(url);
    const result = await response.json();

    if (result.shopping_results && result.shopping_results.length > 0) {
      const topResult = result.shopping_results[0];
      fetchedProduct = {
        upc: barcode,
        title: topResult.title || "Unknown Product",
        brand: topResult.source || "Unknown",
        image: topResult.thumbnail || FALLBACK_PRODUCT.image,
      };
    } else if (result.organic_results && result.organic_results.length > 0) {
      // Fallback to organic results if shopping yields nothing
      const topResult = result.organic_results[0];
      fetchedProduct = {
        upc: barcode,
        title: topResult.title || "Unknown Product",
        brand: "Web Result",
        image: topResult.thumbnail || FALLBACK_PRODUCT.image,
      };
    }
  } catch (e) {
    console.error('SerpAPI Fetch failed', e);
  }
  
  // 3. Fallback to mock data if API completely failed to find the product
  if (!fetchedProduct) {
    if (MOCK_PRODUCTS[barcode]) {
      fetchedProduct = MOCK_PRODUCTS[barcode];
    } else {
      fetchedProduct = { ...FALLBACK_PRODUCT, upc: barcode };
    }
  }

  // 4. Save product into Supabase "products" table after fetch
  const { data: insertedProduct, error } = await insertProduct(fetchedProduct);
  
  if (error) {
    console.error('Failed to save product to Supabase:', error);
  }

  // Return the newly inserted product (or the mock if insert failed)
  return insertedProduct || fetchedProduct;
};
