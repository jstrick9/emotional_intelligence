'use server';
import { revalidatePath } from 'next/cache'; import { createClient } from '@/lib/supabase/server';
export type ProfileState={error?:string;message?:string};
export async function saveProfile(_:ProfileState,formData:FormData):Promise<ProfileState>{
 const displayName=String(formData.get('displayName')||'').trim().replace(/\s+/g,' ');if(displayName.length>80)return{error:'Use 80 characters or fewer.'};
 const supabase=await createClient();if(!supabase)return{error:'Profile settings are unavailable until authentication is configured.'};
 const {data:{user}}=await supabase.auth.getUser();if(!user)return{error:'Your session has ended. Please sign in again.'};
 const {error}=await supabase.from('profiles').upsert({id:user.id,display_name:displayName||null,updated_at:new Date().toISOString()});
 if(error)return{error:'We could not save that setting. Please try again.'};revalidatePath('/dashboard');return{message:'Profile setting saved.'};
}
