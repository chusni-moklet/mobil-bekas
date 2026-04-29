'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Loader2 } from 'lucide-react'
import Image from 'next/image'

export function DashboardForm({ isAdmin }: { isAdmin?: boolean }) {
  const router = useRouter()
  const supabase = createClient()
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [images, setImages] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files)
      setImages(prev => [...prev, ...filesArray])
      
      const newPreviews = filesArray.map(file => URL.createObjectURL(file))
      setPreviewUrls(prev => [...prev, ...newPreviews])
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setPreviewUrls(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    
    try {
      // 1. Get user session
      const { data: { session } } = await supabase.auth.getSession()
      
      // Temporary workaround if no auth is configured, we'll mock a seller_id 
      // but RLS might block it. Ensure RLS is disabled or handle auth properly.
      const seller_id = session?.user.id || '00000000-0000-0000-0000-000000000000'

      // 2. Insert Listing
      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .insert({
          seller_id,
          brand: formData.get('brand'),
          model: formData.get('model'),
          year: parseInt(formData.get('year') as string),
          price: parseInt(formData.get('price') as string),
          mileage: parseInt(formData.get('mileage') as string),
          transmission: formData.get('transmission'),
          fuel_type: formData.get('fuel_type'),
          description: formData.get('description'),
          location: formData.get('location') || 'Malang',
          status: isAdmin ? 'available' : 'pending',
        })
        .select()
        .single()

      if (listingError) throw listingError

      // 3. Upload Images
      if (images.length > 0 && listing) {
        for (let i = 0; i < images.length; i++) {
          const file = images[i]
          const fileExt = file.name.split('.').pop()
          const fileName = `${listing.id}/${Date.now()}-${i}.${fileExt}`

          const { error: uploadError } = await supabase.storage
            .from('car-images')
            .upload(fileName, file)

          if (uploadError) throw uploadError

          const { data: { publicUrl } } = supabase.storage
            .from('car-images')
            .getPublicUrl(fileName)

          await supabase.from('car_images').insert({
            listing_id: listing.id,
            image_url: publicUrl,
            is_main: i === 0 // First image is main
          })
        }
      }

      alert(isAdmin ? 'Berhasil mengupload unit mobil!' : 'Berhasil mengupload unit mobil! Menunggu verifikasi dari admin sebelum tampil di katalog.')
      router.push('/katalog')
      router.refresh()

    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Terjadi kesalahan saat mengupload.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Merek Mobil</label>
          <select required name="brand" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800">
            <option value="">Pilih Merek</option>
            <option value="Toyota">Toyota</option>
            <option value="Honda">Honda</option>
            <option value="Daihatsu">Daihatsu</option>
            <option value="Suzuki">Suzuki</option>
            <option value="Mitsubishi">Mitsubishi</option>
            <option value="Nissan">Nissan</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Model</label>
          <input required name="model" type="text" placeholder="Cth: Avanza Veloz" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tahun</label>
          <input required name="year" type="number" placeholder="2022" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Harga (Rp)</label>
          <input required name="price" type="number" placeholder="200000000" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Transmisi</label>
          <select required name="transmission" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800">
            <option value="automatic">Automatic</option>
            <option value="manual">Manual</option>
            <option value="cvt">CVT</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Bahan Bakar</label>
          <select required name="fuel_type" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800">
            <option value="bensin">Bensin</option>
            <option value="diesel">Diesel</option>
            <option value="hybrid">Hybrid</option>
            <option value="listrik">Listrik</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Jarak Tempuh (KM)</label>
          <input required name="mileage" type="number" placeholder="50000" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Lokasi</label>
          <input required name="location" type="text" defaultValue="Malang" className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800" />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Deskripsi Lengkap</label>
        <textarea required name="description" rows={5} placeholder="Kondisi mesin, minus, pajak, dll..." className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-800"></textarea>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Foto Kendaraan</label>
        <div className="flex flex-wrap gap-4">
          {previewUrls.map((url, i) => (
            <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border">
              <Image src={url} alt={`Preview ${i}`} fill className="object-cover" />
              <button 
                type="button" 
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          
          <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-500">
            <Upload className="h-6 w-6 mb-1" />
            <span className="text-xs">Upload</span>
            <input 
              type="file" 
              accept="image/*" 
              multiple 
              className="hidden" 
              onChange={handleImageChange}
            />
          </label>
        </div>
      </div>

      <div className="pt-4 border-t">
        <button 
          type="submit" 
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? (
            <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Menyimpan...</>
          ) : (
            'Upload Mobil'
          )}
        </button>
      </div>
    </form>
  )
}
