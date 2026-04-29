import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Cog, Fuel, MapPin } from 'lucide-react'
import { formatIDR } from '@/lib/utils'

export interface CarListing {
  id: string
  brand: string
  model: string
  year: number
  price: number
  mileage: number
  transmission: 'manual' | 'automatic' | 'cvt'
  fuel_type: 'bensin' | 'diesel' | 'hybrid' | 'listrik'
  location: string
  status: 'available' | 'sold' | 'pending'
  car_images?: { image_url: string; is_main: boolean }[]
}

export function CarCard({ car }: { car: CarListing }) {
  const mainImage = car.car_images?.find(img => img.is_main)?.image_url 
    || car.car_images?.[0]?.image_url 
    || '/placeholder-car.jpg'

  return (
    <Link href={`/mobil/${car.id}`} className="group block">
      <div className="bg-white dark:bg-slate-900 rounded-xl border overflow-hidden hover:shadow-lg transition-all duration-300">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <Image
            src={mainImage}
            alt={`${car.brand} ${car.model}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            quality={80}
          />
          {car.status !== 'available' && (
            <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
              {car.status}
            </div>
          )}
        </div>
        
        <div className="p-4 space-y-4">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-emerald-600 transition-colors">
              {car.brand} {car.model}
            </h3>
            <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {car.location}
            </p>
          </div>

          <div className="font-bold text-xl text-emerald-600">
            {formatIDR(car.price)}
          </div>

          <div className="grid grid-cols-3 gap-2 py-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-col items-center justify-center text-xs text-slate-500 gap-1 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
              <Calendar className="h-4 w-4" />
              <span>{car.year}</span>
            </div>
            <div className="flex flex-col items-center justify-center text-xs text-slate-500 gap-1 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
              <Cog className="h-4 w-4" />
              <span className="capitalize">{car.transmission}</span>
            </div>
            <div className="flex flex-col items-center justify-center text-xs text-slate-500 gap-1 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
              <Fuel className="h-4 w-4" />
              <span className="capitalize">{car.fuel_type}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
