import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Strict check for admin email
  // In a real application, this is best handled by middleware or checking an 'is_admin' column
  if (!session || session.user.email !== 'chusniarin12@gmail.com') {
    redirect('/login')
  }

  const { data: listings, count } = await supabase
    .from('listings')
    .select('*, profiles(full_name, email)', { count: 'exact' })
    .order('created_at', { ascending: false })

  const { data: profiles, count: profileCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div className="border-b pb-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
        <p className="text-slate-500 mt-1">Kelola semua data pengguna dan listing kendaraan di platform Mokas Malang.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border">
          <h3 className="text-sm font-medium text-slate-500">Total Pengguna</h3>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{profileCount || 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border">
          <h3 className="text-sm font-medium text-slate-500">Total Listing</h3>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{count || 0}</p>
        </div>
      </div>

      {/* Validasi Pengguna */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border overflow-hidden">
        <div className="p-4 border-b bg-slate-50 dark:bg-slate-800/50">
          <h2 className="font-semibold text-lg text-slate-900 dark:text-white">Verifikasi Pengguna</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-4 font-medium">Nama</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Kontak & Lokasi</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {profiles?.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-4 font-medium text-slate-900 dark:text-white">
                    {user.full_name || 'N/A'} {user.is_admin ? '(Admin)' : ''}
                  </td>
                  <td className="p-4 text-slate-500">{user.email}</td>
                  <td className="p-4">
                    <div className="text-slate-900 dark:text-white">{user.whatsapp_number || '-'}</div>
                    {user.gmaps_link && (
                      <a href={user.gmaps_link} target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:text-blue-800 font-medium text-xs mt-1">
                        Buka Maps
                      </a>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.is_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {user.is_verified ? 'Terverifikasi' : 'Pending'}
                    </span>
                  </td>
                  <td className="p-4">
                    {!user.is_verified && (
                      <form className="inline">
                        <button formAction={async () => {
                          'use server'
                          const { verifyUser } = await import('@/app/actions')
                          await verifyUser(user.id)
                        }} className="text-emerald-600 hover:text-emerald-800 font-medium text-xs">
                          Verifikasi Akun
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!profiles || profiles.length === 0) && (
            <div className="p-8 text-center text-slate-500">
              Belum ada data pengguna.
            </div>
          )}
        </div>
      </div>

      {/* Validasi Listing Mobil */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border overflow-hidden">
        <div className="p-4 border-b bg-slate-50 dark:bg-slate-800/50">
          <h2 className="font-semibold text-lg text-slate-900 dark:text-white">Verifikasi Listing Mobil</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-4 font-medium">Mobil</th>
                <th className="p-4 font-medium">Penjual</th>
                <th className="p-4 font-medium">Harga</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {listings?.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-4">
                    <div className="font-medium text-slate-900 dark:text-white">{item.brand} {item.model}</div>
                    <div className="text-xs text-slate-500">{item.year} • {item.transmission}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-slate-900 dark:text-white">{item.profiles?.full_name || 'N/A'}</div>
                    <div className="text-xs text-slate-500">{item.profiles?.email || 'N/A'}</div>
                  </td>
                  <td className="p-4 text-emerald-600 font-medium">
                    Rp {(item.price).toLocaleString('id-ID')}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === 'available' ? 'bg-green-100 text-green-800' :
                      item.status === 'sold' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 flex items-center gap-3">
                    <Link href={`/mobil/${item.id}`} target="_blank" className="text-blue-600 hover:text-blue-800 font-medium text-xs">
                      Preview
                    </Link>
                    <span className="text-slate-300">|</span>
                    {item.status === 'pending' && (
                      <>
                        <form className="inline">
                          <button formAction={async () => {
                            'use server'
                            const { approveListing } = await import('@/app/actions')
                            await approveListing(item.id)
                          }} className="text-emerald-600 hover:text-emerald-800 font-medium text-xs">
                            Setujui
                          </button>
                        </form>
                        <span className="text-slate-300">|</span>
                      </>
                    )}
                    <form className="inline">
                      <button formAction={async () => {
                        'use server'
                        const { deleteListing } = await import('@/app/actions')
                        await deleteListing(item.id)
                      }} className="text-red-600 hover:text-red-800 font-medium text-xs">
                        Hapus
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!listings || listings.length === 0) && (
            <div className="p-8 text-center text-slate-500">
              Belum ada data listing.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
