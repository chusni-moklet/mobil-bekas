import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardForm } from './DashboardForm'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  // Basic session check
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    redirect('/login')
  }

  const isAdmin = session.user.email === 'chusniarin12@gmail.com'

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_verified')
    .eq('id', session.user.id)
    .single()

  const isVerified = isAdmin || profile?.is_verified

  const { data: myCars } = await supabase
    .from('listings')
    .select('*')
    .eq('seller_id', session.user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
      <div className="border-b pb-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Seller</h1>
        <p className="text-slate-500 mt-1">Upload dan kelola unit mobil bekas Anda.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border shadow-sm">
        <h2 className="text-xl font-semibold mb-6 text-slate-800 dark:text-slate-100">Tambah Unit Baru</h2>
        {isVerified ? (
          <DashboardForm isAdmin={isAdmin} />
        ) : (
          <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 rounded-xl border border-yellow-200 dark:border-yellow-800/50">
            <h3 className="font-bold text-lg mb-2">Menunggu Verifikasi Admin</h3>
            <p>Akun Anda sedang dalam proses peninjauan. Anda belum dapat mengunggah mobil sampai akun diverifikasi oleh Admin. Harap tunggu atau hubungi admin.</p>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border shadow-sm">
        <h2 className="text-xl font-semibold mb-6 text-slate-800 dark:text-slate-100">Unit Saya</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-4 font-medium">Mobil</th>
                <th className="p-4 font-medium">Harga</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {myCars?.map((car) => (
                <tr key={car.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-4">
                    <div className="font-medium text-slate-900 dark:text-white">{car.brand} {car.model}</div>
                    <div className="text-xs text-slate-500">{car.year} • {car.transmission}</div>
                  </td>
                  <td className="p-4 font-medium">
                    Rp {(car.price).toLocaleString('id-ID')}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      car.status === 'available' ? 'bg-green-100 text-green-800' :
                      car.status === 'sold' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {car.status}
                    </span>
                  </td>
                  <td className="p-4 flex items-center">
                    {car.status === 'available' && (
                      <form className="inline">
                        <button formAction={async () => {
                          'use server'
                          const { markAsSold } = await import('@/app/actions')
                          await markAsSold(car.id)
                        }} className="text-emerald-600 hover:text-emerald-800 font-medium text-xs">
                          Tandai Terjual
                        </button>
                        <span className="mx-2 text-slate-300">|</span>
                      </form>
                    )}
                    <form className="inline">
                      <button formAction={async () => {
                        'use server'
                        const { deleteListing } = await import('@/app/actions')
                        await deleteListing(car.id)
                      }} className="text-red-600 hover:text-red-800 font-medium text-xs">
                        Hapus
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {(!myCars || myCars.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Anda belum memiliki listing mobil.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
