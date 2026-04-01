import { updateWatchlistNotifiedPrice } from './supabaseService';
import { sendLocalNotification } from './notificationService';

/**
 * 🚨 Price Drop Alerts Engine
 * Checks if a recently fetched product price meets the notification criteria based on the user's Watchlist settings.
 */

/**
 * Compare current best price against watchlist DB row
 * 
 * @param {Object} watchlistItem - Supabase watchlist row (target_price, last_notified_price)
 * @param {Object} product - Supabase product row details
 * @param {Number} currentBestPrice - The lowest pricing result in INR (₹)
 */
export const processPriceDropAlerts = async (watchlistItem, product, currentBestPrice) => {
  const { id: watchlistId, target_price, last_notified_price } = watchlistItem;
  
  // Base price for comparison: When no notification was previously sent, we look at the user target price, or standard pricing tracking.
  const baselinePrice = last_notified_price || (target_price ? target_price * 1.5 : currentBestPrice * 1.5);
  
  let shouldAlert = false;
  let eventType = "";

  // TRIGGER RULE 1: Price meets or drops below Target threshold
  if (target_price && currentBestPrice <= target_price && currentBestPrice < baselinePrice) {
    shouldAlert = true;
    eventType = "TARGET_HIT";
  } 
  
  // TRIGGER RULE 2: Standard drop is >= 5% from the last notified price 
  const percentDrop = ((baselinePrice - currentBestPrice) / baselinePrice) * 100;
  
  if (percentDrop >= 5.0 && currentBestPrice < baselinePrice) {
    shouldAlert = true;
    eventType = "PERCENT_DROP";
  }

  // EXECUTE NOTIFICATION
  if (shouldAlert) {
    const dropAmount = Math.round(baselinePrice - currentBestPrice);
    
    // Formatting: "Price dropped! Now ₹X (↓ ₹Y)"
    const title = `🚨 Price Drop: ${product.title}`;
    const body = eventType === "TARGET_HIT" 
      ? `Goal reached! Now ₹${currentBestPrice} (↓ ₹${dropAmount}). Buy now!` 
      : `Price dropped by ${percentDrop.toFixed(1)}%! Now ₹${currentBestPrice} (↓ ₹${dropAmount})`;

    // Display it on the App screen using our notification tools
    await sendLocalNotification(title, body);

    // Save state back to Supabase to prevent spamming notifications for this exact price
    await updateWatchlistNotifiedPrice(watchlistId, currentBestPrice);
    
    console.log(`[ALERT ENGINE ACTIVATED] ${title} - ${body}`);
  }
};
