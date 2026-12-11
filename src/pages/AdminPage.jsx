import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatRupiah } from '../utils/whatsapp'
import { Plus, Trash2, Eye, EyeOff, LogOut, Lock, CheckCircle } from 'lucide-react'

export default function AdminPage() {
    const [session, setSession] = useState(null)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [authError, setAuthError] = useState('')

    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)

    // Form tambah produk
    const [form, setForm] = useState({
        sku: '',
        name: '',
        category: 'Jaket & Outerwear',
        price: '',
        size: '',
        condition_note: 'Kondisi 9/10',
        description: '',
        status: 'ready',
    })
    const [imageFile, setImageFile] = useState(null)

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
            if (session) fetchAdminProducts()
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
            if (session) fetchAdminProducts()
        })

        return () => subscription.unsubscribe()
    }, [])

    async function handleLogin(e) {
        e.preventDefault()
        setAuthError('')
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setAuthError('Email atau password admin salah.')
    }

    async function handleLogout() {
        await supabase.auth.signOut()
    }

    async function fetchAdminProducts() {
        setLoading(true)
        const { data } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
        if (data) setProducts(data)
        setLoading(false)
    }

    async function handleAddProduct(e) {
        e.preventDefault()
        setUploading(true)
        let uploadedUrl = null

        if (imageFile) {
            const fileExt = imageFile.name.split('.').pop()
            const fileName = `${Date.now()}.${fileExt}`
            const { error: uploadErr } = await supabase.storage
                .from('product-images')
                .upload(fileName, imageFile)

            if (!uploadErr) {
                const { data: pubData } = supabase.storage
                    .from('product-images')
                    .getPublicUrl(fileName)
                uploadedUrl = pubData.publicUrl
            }
        }

        const { error } = await supabase.from('products').insert([
            {
                ...form,
                price: Number(form.price),
                image_url: uploadedUrl,
            },
        ])

        if (!error) {
            setForm({
                sku: '',
                name: '',
                category: 'Jaket & Outerwear',
                price: '',
                size: '',
                condition_note: 'Kondisi 9/10',
                description: '',
                status: 'ready',
            })
            setImageFile(null)
            fetchAdminProducts()
        } else {
            alert('Gagal menambah produk: ' + error.message)
        }
        setUploading(false)
    }

    async function updateStatus(id, newStatus) {
        await supabase.from('products').update({ status: newStatus }).eq('id', id)
        fetchAdminProducts()
    }

    async function deleteProduct(id) {
        if (!confirm('Hapus produk ini secara permanen?')) return
        await supabase.from('products').delete().eq('id', id)
        fetchAdminProducts()
    }

    // TAMPILAN LOGIN ADMIN
    if (!session) {
        return (
            <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center p-4">
                <form
                    onSubmit={handleLogin}
                    className="bg-[#18181B] border border-zinc-800 rounded-2xl max-w-sm w-full p-6 text-white space-y-4"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-[#E10600]/20 text-[#E10600]">
                            <Lock className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="font-black text-base">ADMIN PANEL IDN STORE</h1>
                            <p className="text-xs text-zinc-400">by SYNTECH Digital • Kelompok 7 MPPL</p>
                        </div>
                    </div>

                    {authError && (
                        <div className="text-xs bg-red-950 border border-red-700 text-red-200 p-2.5 rounded-lg">
                            {authError}
                        </div>
                    )}

                    <div>
                        <label className="text-xs text-zinc-400 block mb-1">Email Admin</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@idnstore.id"
                            className="w-full px-3 py-2 text-sm rounded-lg bg-zinc-900 border border-zinc-700 focus:outline-none focus:border-[#E10600]"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-zinc-400 block mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3 py-2 text-sm rounded-lg bg-zinc-900 border border-zinc-700 focus:outline-none focus:border-[#E10600]"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-[#E10600] hover:bg-red-700 font-bold text-sm py-2.5 rounded-lg transition cursor-pointer"
                    >
                        Masuk ke Dashboard
                    </button>

                    <a href="/" className="block text-center text-xs text-zinc-400 hover:text-white pt-1">
                        ← Kembali ke Katalog Publik
                    </a>
                </form>
            </div>
        )
    }

    const readyCount = products.filter((p) => p.status === 'ready').length
    const soldCount = products.filter((p) => p.status === 'sold').length

    // TAMPILAN DASHBOARD KELOLA KATALOG
    return (
        <div className="min-h-screen bg-zinc-100 text-zinc-900">
            <header className="bg-[#0D0D0F] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#E10600]">
                <div>
                    <h1 className="font-black text-base sm:text-lg">
                        IDN STORE ADMIN PANEL <span className="text-[#E10600]">v1.0</span>
                    </h1>
                    <p className="text-xs text-zinc-400">
                        Kelola Katalog Harian • Supported by SYNTECH Digital (Kelompok 7 MPPL)
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <a href="/" className="text-xs text-zinc-300 hover:text-white">
                        Lihat Website
                    </a>
                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
                {/* Ringkasan Statistik */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-zinc-200">
                        <div className="text-xs text-zinc-500">Total Katalog</div>
                        <div className="text-2xl font-black mt-1">{products.length} Item</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-zinc-200">
                        <div className="text-xs text-zinc-500">Stok Ready</div>
                        <div className="text-2xl font-black text-emerald-600 mt-1">{readyCount} Item</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-zinc-200">
                        <div className="text-xs text-zinc-500">Terjual</div>
                        <div className="text-2xl font-black text-[#E10600] mt-1">{soldCount} Item</div>
                    </div>
                </div>

                {/* Form Tambah Produk */}
                <form
                    onSubmit={handleAddProduct}
                    className="bg-white p-5 rounded-xl border border-zinc-200 space-y-4"
                >
                    <h2 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                        <Plus className="w-4 h-4 text-[#E10600]" />
                        Tambah Produk Thrift Baru
                    </h2>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                        <input
                            required
                            placeholder="Kode SKU (mis. TH-005)"
                            value={form.sku}
                            onChange={(e) => setForm({ ...form, sku: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <input
                            required
                            placeholder="Nama Produk"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        >
                            <option>Jaket & Outerwear</option>
                            <option>Sepatu & Sneakers</option>
                            <option>Hoodie & Crewneck</option>
                            <option>Celana & Bawahan</option>
                        </select>
                        <input
                            required
                            type="number"
                            placeholder="Harga (angka saja, mis. 350000)"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <input
                            required
                            placeholder="Ukuran (mis. Size L / Size 42)"
                            value={form.size}
                            onChange={(e) => setForm({ ...form, size: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <input
                            required
                            placeholder="Kondisi (mis. Kondisi 9/10)"
                            value={form.condition_note}
                            onChange={(e) => setForm({ ...form, condition_note: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <input
                            placeholder="Deskripsi singkat / minus"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            className="border border-zinc-300 rounded-lg px-3 py-2"
                        />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImageFile(e.target.files[0])}
                            className="border border-zinc-300 rounded-lg px-3 py-1.5 text-xs"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={uploading}
                        className="bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition cursor-pointer"
                    >
                        {uploading ? 'Menyimpan...' : '+ Simpan ke Katalog'}
                    </button>
                </form>

                {/* Tabel Daftar Produk */}
                <div className="bg-white rounded-xl border border-zinc-200 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                            <tr>
                                <th className="p-3.5">Produk</th>
                                <th className="p-3.5">Kategori</th>
                                <th className="p-3.5">Harga</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5 text-right">Aksi Cepat</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-6 text-center text-zinc-400">
                                        Memuat data...
                                    </td>
                                </tr>
                            ) : (
                                products.map((item) => (
                                    <tr key={item.id} className="hover:bg-zinc-50">
                                        <td className="p-3.5">
                                            <div className="font-bold">{item.name}</div>
                                            <div className="text-xs text-zinc-500">
                                                {item.sku} • {item.size} ({item.condition_note})
                                            </div>
                                        </td>
                                        <td className="p-3.5 text-xs">{item.category}</td>
                                        <td className="p-3.5 font-semibold">{formatRupiah(item.price)}</td>
                                        <td className="p-3.5">
                                            <span
                                                className={`text-[11px] font-bold px-2.5 py-1 rounded ${item.status === 'ready'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : item.status === 'sold'
                                                            ? 'bg-red-100 text-red-700'
                                                            : 'bg-zinc-200 text-zinc-700'
                                                    }`}
                                            >
                                                {item.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-right space-x-1.5">
                                            <button
                                                onClick={() =>
                                                    updateStatus(item.id, item.status === 'ready' ? 'sold' : 'ready')
                                                }
                                                title="Ubah Ready / Terjual"
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                                            >
                                                <CheckCircle className="w-3.5 h-3.5" />
                                                {item.status === 'ready' ? 'Tandai Terjual' : 'Set Ready'}
                                            </button>

                                            <button
                                                onClick={() =>
                                                    updateStatus(item.id, item.status === 'hidden' ? 'ready' : 'hidden')
                                                }
                                                title="Sembunyikan / Tampilkan"
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                                            >
                                                {item.status === 'hidden' ? (
                                                    <Eye className="w-3.5 h-3.5" />
                                                ) : (
                                                    <EyeOff className="w-3.5 h-3.5" />
                                                )}
                                            </button>

                                            <button
                                                onClick={() => deleteProduct(item.id)}
                                                title="Hapus Produk"
                                                className="inline-flex items-center px-2.5 py-1.5 text-xs text-red-600 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    )
}