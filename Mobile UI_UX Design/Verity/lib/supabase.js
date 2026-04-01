import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Environment variables or fallback
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://lflfbwutzywvinugpsqr.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ijjDfxSPNLt4s3jChPlKLw_1nektSd9';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
