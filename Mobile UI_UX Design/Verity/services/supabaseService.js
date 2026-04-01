import { supabase } from '../lib/supabase';

/**
 * 🛒 Products Helpers
 */

export const getProductByUpc = async (upc) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('upc', upc)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching product by UPC:', error);
  }

  return { data, error };
};

export const insertProduct = async (productData) => {
  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select()
    .single();

  if (error) {
    console.error('Error inserting product:', error);
  }

  return { data, error };
};

/**
 * 💰 Prices Helpers
 */

export const getPricesForProduct = async (productId) => {
  const { data, error } = await supabase
    .from('prices')
    .select('*')
    .eq('product_id', productId)
    .order('price', { ascending: true }); // lowest price first

  if (error) {
    console.error('Error fetching prices:', error);
  }

  return { data, error };
};

export const insertPrice = async (priceData) => {
  const { data, error } = await supabase
    .from('prices')
    .insert([{
      ...priceData,
      last_updated: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) {
    console.error('Error inserting price:', error);
  }

  return { data, error };
};

export const updatePrice = async (priceId, newPrice) => {
  const { data, error } = await supabase
    .from('prices')
    .update({ 
      price: newPrice, 
      last_updated: new Date().toISOString() 
    })
    .eq('id', priceId)
    .select()
    .single();

  if (error) {
    console.error('Error updating price:', error);
  }

  return { data, error };
};

/**
 * 👁️ Watchlist Helpers
 */

export const addToWatchlist = async (watchlistData) => {
  const { data, error } = await supabase
    .from('watchlist')
    .insert([watchlistData])
    .select()
    .single();

  if (error) {
    console.error('Error adding to watchlist:', error);
  }

  return { data, error };
};

export const updateWatchlistNotifiedPrice = async (watchlistId, newPrice) => {
  const { data, error } = await supabase
    .from('watchlist')
    .update({ last_notified_price: newPrice })
    .eq('id', watchlistId)
    .select()
    .single();

  if (error) {
    console.error('Error updating watchlist notified price:', error);
  }

  return { data, error };
};

export const getWatchlistItems = async () => {
  // Join products into watchlist items
  const { data, error } = await supabase
    .from('watchlist')
    .select(`
      *,
      products (*)
    `);

  if (error) {
    console.error('Error fetching watchlist:', error);
  }

  return { data, error };
};
