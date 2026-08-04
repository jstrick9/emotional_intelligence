import { NextResponse } from 'next/server'; import { hasSupabaseEnv } from '@/lib/env';
export function GET(){return NextResponse.json({status:'ok',service:'attune-web',authConfigured:hasSupabaseEnv,wellnessDataSync:false},{headers:{'Cache-Control':'no-store'}})}
