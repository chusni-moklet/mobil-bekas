'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useState } from 'react'

export function FilterSidebar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || '')
  const [year, setYear] = useState(searchParams.get('year') || '')

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(name, value)
      } else {
        params.delete(name)
      }
      return params.toString()
    },
    [searchParams]
  )

  const applyFilters = () => {
    let params = new URLSearchParams(searchParams.toString())
    if (minPrice) params.set('minPrice', minPrice)
    else params.delete('minPrice')
    
    if (maxPrice) params.set('maxPrice', maxPrice)
    else params.delete('maxPrice')
    
    if (transmission) params.set('transmission', transmission)
    else params.delete('transmission')
    
    if (year) params.set('year', year)
    else params.delete('year')

    router.push(`/katalog?${params.toString()}`)
  }

  const resetFilters = () => {
    setMinPrice('')
    setMaxPrice('')
    setTransmission('')
    setYear('')
    router.push('/katalog')
  }

  return (
    <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 space-y-6">
      <div>
        <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Filter Pencarian</h3>
      </div>
      
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Rentang Harga</label>
        <div className="grid grid-cols-2 gap-2">
          <input 
            type="number" 
            placeholder="Min" 
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg text-sm"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input 
            type="number" 
            placeholder="Max" 
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg text-sm"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Transmisi</label>
        <select 
          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg text-sm appearance-none"
          value={transmission}
          onChange={(e) => setTransmission(e.target.value)}
        >
          <option value="">Semua Transmisi</option>
          <option value="automatic">Automatic</option>
          <option value="manual">Manual</option>
          <option value="cvt">CVT</option>
        </select>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tahun Minimal</label>
        <select 
          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg text-sm appearance-none"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="">Semua Tahun</option>
          <option value="2024">2024</option>
          <option value="2023">2023</option>
          <option value="2020">2020 & ke atas</option>
          <option value="2015">2015 & ke atas</option>
          <option value="2010">2010 & ke atas</option>
        </select>
      </div>

      <div className="pt-4 grid grid-cols-2 gap-3 border-t">
        <button 
          onClick={resetFilters}
          className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Reset
        </button>
        <button 
          onClick={applyFilters}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Terapkan
        </button>
      </div>
    </div>
  )
}
