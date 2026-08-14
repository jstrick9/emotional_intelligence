import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { hasSupabaseEnv } from '@/lib/env';
type CookieItem={name:string;value:string;options:CookieOptions};

/** Refreshes the Supabase session in Proxy and protects authenticated routes. */
export async function updateSession(request:NextRequest){
  if(!hasSupabaseEnv) return NextResponse.next({request});
  let response=NextResponse.next({request});
  const supabase=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{
    cookies:{getAll(){return request.cookies.getAll()},setAll(items:CookieItem[]){items.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});items.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}
  });
  const {data:{user}}=await supabase.auth.getUser();
  if(request.nextUrl.pathname.startsWith('/dashboard')&&!user){const url=request.nextUrl.clone();url.pathname='/login';url.searchParams.set('next',request.nextUrl.pathname);return NextResponse.redirect(url);}
  return response;
}
