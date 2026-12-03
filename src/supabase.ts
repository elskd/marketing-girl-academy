import {createClient} from '@supabase/supabase-js';
export const supabase=createClient('https://etwrcokeyxykyzpbwlzn.supabase.co','sb_publishable_0LbWguNxzFcyOEAjCdOZrA_w-KVVcrO',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
