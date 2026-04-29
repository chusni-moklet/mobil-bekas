import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data: users, error: authError } = await supabase.auth.admin?.listUsers() || { data: null, error: 'No admin access' }
  const { data: profiles, error: profileError } = await supabase.from('profiles').select('*')
  
  return NextResponse.json({
    profiles,
    profileError,
    authError: authError ? authError.toString() : null
  })
}
