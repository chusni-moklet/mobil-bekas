import Link from 'next/link'
import { Search, ChevronRight } from 'lucide-react'
import { CarCard, type CarListing } from '@/components/CarCard'
import { createClient } from '@/lib/supabase/server'

async function getRecentCars() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('listings')
    .select(`
      *,
      car_images (
        image_url,
        is_main
      )
    `)
    .eq('status', 'available')
    .order('created_at', { ascending: false })
    .limit(4)

  if (error) {
    console.error("Error fetching cars:", error)
    return []
  }
  
  return data as CarListing[]
}

const BRANDS = [
  { name: 'Toyota', logo: '/brands/toyota.png' },
  { name: 'Honda', logo: '/brands/honda.png' },
  { name: 'Daihatsu', logo: '/brands/daihatsu.png' },
  { name: 'Suzuki', logo: '/brands/suzuki.png' },
  { name: 'Mitsubishi', logo: '/brands/mitsubishi.png' },
  { name: 'Nissan', logo: '/brands/nissan.png' },
]

export default async function Home() {
  const recentCars = await getRecentCars()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent z-10" />
          {/* We would typically put a background image of a cool car here */}
          <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Temukan Mobil Impianmu di <span className="text-emerald-500">Malang</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300">
              Platform jual beli mobil bekas terpercaya dan termurah di Malang Raya. Transaksi aman, pilihan lengkap!
            </p>
            
            {/* Quick Search */}
            <form action="/katalog" className="bg-white p-2 rounded-2xl flex items-center max-w-2xl mt-8 shadow-2xl">
              <div className="flex-grow px-4">
                <input 
                  type="text" 
                  name="q"
                  placeholder="Cari merek, model, atau tahun..." 
                  className="w-full bg-transparent border-none focus:outline-none text-slate-900 placeholder:text-slate-500 py-3"
                />
              </div>
              <button 
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold flex items-center transition-colors"
              >
                <Search className="h-5 w-5 mr-2" />
                Cari
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-12 bg-white dark:bg-slate-950 border-b">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Merek Populer</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {BRANDS.map((brand) => (
              <Link 
                key={brand.name} 
                href={`/katalog?brand=${brand.name.toLowerCase()}`}
                className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-300">{brand.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Cars */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Mobil Terbaru di Malang</h2>
            <p className="text-slate-500 mt-2">Unit pilihan terbaik yang baru saja ditambahkan</p>
          </div>
          <Link href="/katalog" className="hidden md:flex items-center text-emerald-600 font-semibold hover:text-emerald-700">
            Lihat Semua <ChevronRight className="h-5 w-5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentCars.length > 0 ? (
            recentCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border">
              Belum ada mobil yang tersedia.
            </div>
          )}
        </div>
        
        <div className="mt-8 md:hidden flex justify-center">
          <Link href="/katalog" className="flex items-center justify-center w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold py-4 rounded-xl border">
            Lihat Semua Mobil <ChevronRight className="h-5 w-5 ml-1" />
          </Link>
        </div>
      </section>
    </div>
  )
}
