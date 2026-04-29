import { CarCard, type CarListing } from '@/components/CarCard'
import { FilterSidebar } from '@/components/FilterSidebar'
import { createClient } from '@/lib/supabase/server'

interface KatalogProps {
  searchParams: Promise<{
    q?: string
    minPrice?: string
    maxPrice?: string
    transmission?: string
    year?: string
    brand?: string
  }>
}

async function getCars(params: Awaited<KatalogProps['searchParams']>) {
  const supabase = await createClient()
  
  let query = supabase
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

  if (params.q) {
    query = query.or(`brand.ilike.%${params.q}%,model.ilike.%${params.q}%`)
  }
  
  if (params.brand) {
    query = query.ilike('brand', `%${params.brand}%`)
  }

  if (params.minPrice) {
    query = query.gte('price', parseInt(params.minPrice))
  }

  if (params.maxPrice) {
    query = query.lte('price', parseInt(params.maxPrice))
  }

  if (params.transmission) {
    query = query.eq('transmission', params.transmission)
  }

  if (params.year) {
    query = query.gte('year', parseInt(params.year))
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching cars:", error)
    return []
  }
  
  return data as CarListing[]
}

export default async function KatalogPage({ searchParams }: KatalogProps) {
  const params = await searchParams
  const cars = await getCars(params)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Katalog Mobil Bekas</h1>
        <p className="text-slate-500 mt-2">Menampilkan {cars.length} mobil tersedia</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-1/4">
          <div className="sticky top-24">
            <FilterSidebar />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="w-full lg:w-3/4">
          {cars.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-12 text-center">
              <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">Mobil tidak ditemukan</h3>
              <p className="text-slate-500">Coba ubah kriteria filter pencarian Anda untuk melihat lebih banyak hasil.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
