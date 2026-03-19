import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = 'https://aszoekgozvkphbqwcxby.supabase.co';
const supabaseAnonKey = 'sb_publishable_LVK9ux7-7xn1ZG_tFBJvlw_q5Ndp8AG';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);