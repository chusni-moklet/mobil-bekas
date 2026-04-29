'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveListing(listingId: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Pastikan yang mengeksekusi adalah admin
  if (!session || session.user.email !== 'chusniarin12@gmail.com') {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('listings')
    .update({ status: 'available' })
    .eq('id', listingId)

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin')
  revalidatePath('/katalog')
  revalidatePath('/')
  
  return { success: true }
}

export async function deleteListing(listingId: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) throw new Error('Unauthorized')

  // Cek apakah admin atau pemilik listing
  const isAdmin = session.user.email === 'chusniarin12@gmail.com'

  const query = supabase.from('listings').delete().eq('id', listingId)
  
  // Jika bukan admin, pastikan dia hanya bisa hapus miliknya sendiri
  if (!isAdmin) {
    query.eq('seller_id', session.user.id)
  }

  const { error } = await query

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin')
  revalidatePath('/dashboard')
  revalidatePath('/katalog')
  revalidatePath('/')
  
  return { success: true }
}

export async function markAsSold(listingId: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) throw new Error('Unauthorized')

  const { error } = await supabase
    .from('listings')
    .update({ status: 'sold' })
    .eq('id', listingId)
    .eq('seller_id', session.user.id) // Pastikan hanya pemilik yang bisa ubah

  if (error) throw new Error(error.message)
  
  revalidatePath('/dashboard')
  revalidatePath('/katalog')
  revalidatePath('/')
  
  return { success: true }
}

export async function verifyUser(userId: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Pastikan yang mengeksekusi adalah admin
  if (!session || session.user.email !== 'chusniarin12@gmail.com') {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('profiles')
    .update({ is_verified: true })
    .eq('id', userId)

  if (error) throw new Error(error.message)
  
  revalidatePath('/admin')
  
  return { success: true }
}
