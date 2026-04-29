import Image from 'next/image'
import { notFound } from 'next/navigation'
import { MapPin, Calendar, Cog, Fuel, CheckCircle2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { formatIDR } from '@/lib/utils'
import { ImageCarousel } from './ImageCarousel'

interface MobilDetailProps {
  params: Promise<{ id: string }>
}

async function getCarDetail(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('listings')
    .select(`
      *,
      profiles (
        full_name
      ),
      car_images (
        id,
        image_url,
        is_main
      )
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data
}

export default async function MobilDetailPage({ params }: MobilDetailProps) {
  const { id } = await params
  const car = await getCarDetail(id)
  
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  let isVerified = false
  if (session) {
    const isAdmin = session.user.email === 'chusniarin12@gmail.com'
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_verified')
      .eq('id', session.user.id)
      .single()
    isVerified = isAdmin || (profile?.is_verified ?? false)
  }

  if (!car) {
    notFound()
  }

  // Pre-sort images: main first
  const sortedImages = [...(car.car_images || [])].sort((a, b) => {
    if (a.is_main) return -1
    if (b.is_main) return 1
    return 0
  })

  // Gunakan Nomor WA Admin Mokas Malang agar nomor penjual tetap rahasia
  const adminWhatsApp = '6281234567890' // TODO: Ganti dengan nomor WA admin yang sebenarnya
  const whatsappMessage = encodeURIComponent(
    `Halo Admin Mokas Malang, saya tertarik dengan mobil ${car.brand} ${car.model} Tahun ${car.year} dari penjual ${car.profiles?.full_name || 'Mokas'}.`
  )
  const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${whatsappMessage}`

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border">
            {sortedImages.length > 0 ? (
              <ImageCarousel images={sortedImages} />
            ) : (
              <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <span className="text-slate-400">Tidak ada gambar</span>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white border-b pb-4">Deskripsi</h2>
            <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
              {car.description?.split('\n').map((line: string, i: number) => (
                <p key={i}>{line}</p>
              )) || <p>Tidak ada deskripsi tersedia.</p>}
            </div>
          </div>
          
          {car.features && car.features.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white border-b pb-4">Fitur Kendaraan</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {car.features.map((feature: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Pricing, Specs, Seller */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border sticky top-24">
            <div className="mb-6">
              <div className="flex justify-between items-start mb-2">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {car.brand} {car.model}
                </h1>
                {car.status !== 'available' && (
                  <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
                    {car.status}
                  </span>
                )}
              </div>
              <p className="text-slate-500 flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {car.location}
              </p>
            </div>

            <div className="text-3xl font-bold text-emerald-600 mb-8">
              {formatIDR(car.price)}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">Tahun</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-emerald-600" /> {car.year}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">Transmisi</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1 capitalize">
                  <Cog className="h-4 w-4 text-emerald-600" /> {car.transmission}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">Bahan Bakar</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1 capitalize">
                  <Fuel className="h-4 w-4 text-emerald-600" /> {car.fuel_type}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">Jarak Tempuh</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <AlertCircle className="h-4 w-4 text-emerald-600" /> {car.mileage.toLocaleString('id-ID')} km
                </span>
              </div>
            </div>

            <div className="border-t pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center font-bold text-slate-500 text-xl">
                  {car.profiles?.full_name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="text-xs text-slate-500">Penjual</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {car.profiles?.full_name || 'Pengguna Mokas'}
                  </p>
                </div>
              </div>
              
              {!session ? (
                <a 
                  href="/login"
                  className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 transition-colors"
                >
                  Login untuk Beli / Hubungi Penjual
                </a>
              ) : isVerified ? (
                <a 
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 transition-colors"
                >
                  Hubungi Admin via WA
                </a>
              ) : (
                <button 
                  disabled
                  className="w-full bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed font-bold py-3 rounded-xl flex justify-center items-center gap-2"
                >
                  Akun Menunggu Verifikasi Admin
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
