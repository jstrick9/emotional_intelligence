'use server';
import { redirect } from 'next/navigation'; import { createClient } from '@/lib/supabase/server'; import { appUrl, hasSupabaseEnv } from '@/lib/env';
export type LoginState={error?:string;message?:string};
export async function sendMagicLink(_:LoginState,formData:FormData):Promise<LoginState>{
 const email=String(formData.get('email')||'').trim().toLowerCase(); if(!/^\S+@\S+\.\S+$/.test(email))return{error:'Enter a valid email address.'};
 if(!hasSupabaseEnv)return{error:'Authentication is not configured yet. Add Supabase variables to .env.local.'};
 const supabase=await createClient(); if(!supabase)return{error:'Authentication is temporarily unavailable.'};
 const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${appUrl}/auth/callback?next=/dashboard`,shouldCreateUser:false}}); if(error)return{error:'We could not send that sign-in link. Please try again.'}; return{message:'Check your email for a private sign-in link.'};
}
export async function signOut(){const supabase=await createClient();await supabase?.auth.signOut();redirect('/')}
