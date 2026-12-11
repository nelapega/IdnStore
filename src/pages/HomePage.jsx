import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatRupiah, generateWhatsAppLink } from '../utils/whatsapp'
import {
    MessageCircle,
    Search,
    ExternalLink,
    X,
    CheckCircle2,
    ShieldCheck,
    Instagram,
    Play,
} from 'lucide-react'

const CATEGORIES = [
    'Semua Koleksi',
    'Jaket & Outerwear',
    'Sepatu & Sneakers',
    'Hoodie & Crewneck',
    'Celana & Bawahan',
]

export default function HomePage() {
    const [products, setProducts] = useState([])
    const [socials, setSocials] = useState([])
    const [settings, setSettings] = useState(null)
    const [selectedCategory, setSelectedCategory] = useState('Semua Koleksi')
    const [searchQuery, setSearchQuery] = useState('')
    const [activeProduct, setActiveProduct] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchAllData()
    }, [])

    async function fetchAllData() {
        setLoading(true)
        const [prodRes, socRes, setRes] = await Promise.all([
            supabase
                .from('products')
                .select('*')
                .in('status', ['ready', 'sold'])
                .order('created_at', { ascending: false }),
            supabase
                .from('social_highlights')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false }),
            supabase.from('store_settings').select('*').eq('id', 1).single(),
        ])

        if (prodRes.data) setProducts(prodRes.data)
        if (socRes.data) setSocials(socRes.data)
        if (setRes.data) setSettings(setRes.data)
        setLoading(false)
    }

    const waNumber = settings?.whatsapp_number || '6281234567890'
    const orderSteps = settings?.order_steps || [
        {
            step: '01',
            title: 'Pilih Item di Katalog',
            desc: 'Telusuri koleksi pakaian & sepatu vintage terkurasi di website ini.',
        },
        {
            step: '02',
            title: 'Klik "Chat WA"',
            desc: 'Tombol otomatis mengarahkan ke WhatsApp admin beserta detail produk.',
        },
        {
            step: '03',
            title: 'Konfirmasi & Detail',
            desc: 'Admin memeriksa ketersediaan, foto detail tambahan, dan ongkir.',
        },
        {
            step: '04',
            title: 'Pembayaran & Pengiriman',
            desc: 'Transfer ke rekening resmi, kirim bukti, barang dikirim ke alamatmu.',
        },
    ]

    const filteredProducts = products.filter((item) => {
        const matchCategory =
            selectedCategory === 'Semua Koleksi' || item.category === selectedCategory
        const matchSearch =
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.sku.toLowerCase().includes(searchQuery.toLowerCase())
        return matchCategory && matchSearch
    })

    return (
        <div className="min-h-screen bg-[#F5F5F7] text-zinc-900 font-sans">
            {/* NAVBAR */}
            <header className="sticky top-0 z-40 bg-[#0D0D0F] text-white border-b border-zinc-800">
                <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
                    <a href="#beranda" className="flex items-center gap-3">
                        <img
                            src="/logo-idn-store.jpeg"
                            alt="Logo IDN Store Thrift Shop"
                            className="w-11 h-11 rounded-lg object-cover border border-[#E10600]"
                        />
                        <div>
                            <div className="font-black tracking-tight text-lg leading-none">
                                IDN <span className="text-[#E10600]">STORE</span>
                            </div>
                            <div className="text-[11px] text-zinc-400">Thrift Shop Catalog</div>
                        </div>
                    </a>

                    <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
                        <a href="#beranda" className="hover:text-white transition">
                            Beranda
                        </a>
                        <a href="#katalog" className="hover:text-white transition">
                            Koleksi Katalog
                        </a>
                        <a href="#panduan" className="hover:text-white transition">
                            Cara Order via WA
                        </a>
                        <a href="#sosmed" className="hover:text-white transition">
                            Update Sosmed
                        </a>
                    </nav>

                    <div className="flex flex-col items-end gap-1">
                        <a
                            href={generateWhatsAppLink(waNumber)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-green-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition"
                        >
                            <MessageCircle className="w-4 h-4" />
                            Chat Admin WhatsApp
                        </a>
                        <span className="text-[10px] text-zinc-400">
                            by SYNTECH Digital • Kelompok 7 MPPL
                        </span>
                    </div>
                </div>
            </header>

            {/* HERO SECTION */}
            <section id="beranda" className="bg-[#0D0D0F] text-white py-14 sm:py-20 border-b-4 border-[#E10600]">
                <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 bg-zinc-900 border border-[#E10600]/60 text-xs font-medium px-3.5 py-1.5 rounded-full text-zinc-200">
                            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                            Tanpa Keranjang Belanja • Pemesanan 100% via WhatsApp
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight uppercase">
                            Galeri Katalog <span className="text-[#E10600]">IDN Store</span> — Curated Vintage & Streetwear
                        </h1>

                        <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl">
                            Bukan e-commerce biasa. Ini galeri katalog digital resmi IDN Store ID untuk memajang
                            sepatu vintage, jaket, dan streetwear terkurasi. Pilih item favoritmu, lalu hubungi
                            WhatsApp admin untuk cek detail dan memesan.
                        </p>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <a
                                href="#katalog"
                                className="bg-[#E10600] hover:bg-red-700 text-white font-bold text-sm px-6 py-3 rounded-lg transition"
                            >
                                Jelajahi Katalog Koleksi
                            </a>
                            <a
                                href="#panduan"
                                className="border border-zinc-600 hover:border-white text-white font-semibold text-sm px-6 py-3 rounded-lg transition"
                            >
                                Panduan Order WA
                            </a>
                        </div>
                    </div>

                    <div className="md:col-span-5 flex justify-center">
                        <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 rounded-2xl shadow-2xl max-w-sm w-full text-center">
                            <img
                                src="/logo-idn-store.jpeg"
                                alt="IDN Store Thrift Shop Brand"
                                className="w-56 h-56 mx-auto object-contain rounded-xl"
                            />
                            <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                                <span>1 Item = 1 Stok Unik</span>
                                <span className="text-[#E10600] font-bold">FAST RESPONSE WA</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CALLOUT: KENAPA BUKAN E-COMMERCE */}
                <div className="max-w-6xl mx-auto px-4 mt-12">
                    <div className="bg-[#18181B] border-l-4 border-[#E10600] rounded-r-xl p-5">
                        <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                            Kenapa Bukan E-Commerce?
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                            Kami menghadirkan konsep katalog galeri. Karena barang thrift hanya tersedia 1 per
                            item (unique stock), transaksi dilakukan secara personal melalui WhatsApp admin agar
                            kamu bisa memastikan foto detail dan kondisi barang sebelum membeli.
                        </p>
                    </div>
                </div>
            </section>

            {/* KATALOG KOLEKSI TERKINI */}
            <section id="katalog" className="py-14 max-w-6xl mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-8">
                    <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                        Katalog Koleksi Terkini
                    </h2>
                    <p className="text-sm text-zinc-600 mt-1">
                        Klik kartu produk untuk melihat detail kondisi, atau langsung tekan tombol WhatsApp.
                    </p>
                </div>

                {/* Filter Kategori & Search */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                    <div className="flex flex-wrap justify-center gap-2">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${selectedCategory === cat
                                        ? 'bg-[#E10600] text-white shadow'
                                        : 'bg-white text-zinc-700 border border-zinc-300 hover:border-zinc-900'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full md:w-64">
                        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Cari nama item / SKU..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#E10600]"
                        />
                    </div>
                </div>

                {/* Grid Produk */}
                {loading ? (
                    <div className="text-center py-12 text-zinc-500 text-sm">Memuat koleksi katalog...</div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-zinc-200 text-zinc-500 text-sm">
                        Belum ada item pada kategori atau pencarian ini.
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map((product) => {
                            const isSold = product.status === 'sold'
                            return (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                                >
                                    <div
                                        onClick={() => setActiveProduct(product)}
                                        className="relative h-56 bg-zinc-100 cursor-pointer overflow-hidden group"
                                    >
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 text-xs p-4 text-center">
                                                <span className="font-bold text-zinc-500">{product.category}</span>
                                                <span>Foto belum diunggah admin</span>
                                            </div>
                                        )}

                                        <span
                                            className={`absolute top-3 right-3 text-[11px] font-extrabold px-2.5 py-1 rounded ${isSold
                                                    ? 'bg-[#E10600] text-white'
                                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                }`}
                                        >
                                            {isSold ? 'TERJUAL' : 'TERSEDIA / READY'}
                                        </span>
                                    </div>

                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
                                                <span>{product.category}</span>
                                                <span className="font-mono">{product.sku}</span>
                                            </div>
                                            <h3
                                                onClick={() => setActiveProduct(product)}
                                                className="font-bold text-base text-zinc-900 hover:text-[#E10600] cursor-pointer"
                                            >
                                                {product.name}
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                {product.size} • {product.condition_note}
                                            </p>
                                            {product.description && (
                                                <p className="text-xs text-zinc-500 mt-2 line-clamp-2">
                                                    {product.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                                            <span className="font-black text-base text-[#E10600]">
                                                {formatRupiah(product.price)}
                                            </span>

                                            <a
                                                href={generateWhatsAppLink(waNumber, product)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg transition ${isSold
                                                        ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300'
                                                        : 'bg-[#16A34A] hover:bg-green-700 text-white'
                                                    }`}
                                            >
                                                <MessageCircle className="w-3.5 h-3.5" />
                                                {isSold ? 'Tanya Item Serupa' : 'Chat WA / Tanya Detail'}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* PANDUAN PEMESANAN VIA WHATSAPP */}
            <section id="panduan" className="bg-[#0D0D0F] text-white py-14">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center max-w-xl mx-auto mb-10">
                        <h2 className="text-2xl sm:text-3xl font-black uppercase">
                            Panduan Pemesanan via WhatsApp
                        </h2>
                        <p className="text-sm text-zinc-400 mt-1">
                            4 langkah mudah untuk mengamankan barang thrift pilihanmu
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {orderSteps.map((s) => (
                            <div
                                key={s.step}
                                className="bg-[#18181B] border border-zinc-800 hover:border-[#E10600] rounded-xl p-5 transition"
                            >
                                <div className="text-[#E10600] font-black text-lg mb-2">[{s.step}]</div>
                                <h3 className="font-bold text-base mb-1.5">{s.title}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* DARI MEDIA SOSIAL KAMI */}
            <section id="sosmed" className="py-14 max-w-6xl mx-auto px-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
                    <div>
                        <h2 className="text-2xl font-black uppercase">Dari Media Sosial Kami</h2>
                        <p className="text-sm text-zinc-600">
                            Update restock harian & video detail kondisi di TikTok dan Instagram IDN Store ID
                        </p>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {socials.map((item) => (
                        <a
                            key={item.id}
                            href={item.post_url}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-white border border-zinc-200 hover:border-[#E10600] rounded-xl p-5 flex flex-col justify-between transition group"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase px-2.5 py-1 rounded bg-zinc-900 text-white">
                                        {item.platform === 'instagram' ? (
                                            <Instagram className="w-3.5 h-3.5 text-pink-400" />
                                        ) : (
                                            <Play className="w-3.5 h-3.5 text-cyan-400" />
                                        )}
                                        {item.platform}
                                    </span>
                                    <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-[#E10600]" />
                                </div>
                                <h3 className="font-bold text-base text-zinc-900">{item.title}</h3>
                                <p className="text-xs text-zinc-600 mt-1">{item.caption}</p>
                            </div>
                            <div className="mt-4 text-xs font-semibold text-[#E10600]">
                                Buka Postingan Asli →
                            </div>
                        </a>
                    ))}
                </div>
            </section>

            {/* FOOTER */}
            <footer className="bg-[#0D0D0F] text-white border-t-4 border-[#E10600] pt-12 pb-8">
                <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8 pb-8 border-b border-zinc-800">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <img
                                src="/logo-idn-store.jpeg"
                                alt="IDN Store ID"
                                className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div>
                                <div className="font-black text-base">IDN THRIFT / IDN STORE ID</div>
                                <div className="text-xs text-zinc-400">Curated Vintage & Streetwear</div>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Website katalog & galeri produk thrift terkurasi. Pemesanan personal dan cepat via
                            WhatsApp.
                        </p>
                    </div>

                    <div className="space-y-2 text-xs text-zinc-400">
                        <div className="font-bold text-white text-sm mb-2">Kontak & Dukungan SDG</div>
                        <p>WhatsApp: +{waNumber}</p>
                        <p>Instagram: {settings?.instagram_handle || '@idnstore.id'}</p>
                        <p>TikTok: {settings?.tiktok_handle || '@idnstore'}</p>
                        <p className="pt-2 text-zinc-300">
                            Mendukung SDG 8 (Pekerjaan Layak & Pertumbuhan Ekonomi UMKM) & SDG 9 (Inovasi &
                            Infrastruktur Digital).
                        </p>
                    </div>

                    <div className="flex flex-col justify-between">
                        <div className="bg-[#18181B] border border-[#E10600]/60 rounded-xl p-4">
                            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                                Designed & Developed by:
                            </div>
                            <div className="font-black text-sm text-white mt-0.5">
                                SYNTECH Digital • Kelompok 7 MPPL
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                                Manajemen Proyek Perangkat Lunak
                            </div>
                        </div>
                        <a
                            href="/admin"
                            className="text-[11px] text-zinc-500 hover:text-zinc-300 mt-3 self-end"
                        >
                            Login Panel Admin →
                        </a>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto px-4 pt-6 text-center text-xs text-zinc-500">
                    © 2026 IDN Store ID • Dikembangkan oleh SYNTECH Digital (Kelompok 7 MPPL).
                </div>
            </footer>

            {/* MODAL DETAIL PRODUK (PR-04) */}
            {activeProduct && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3.5 bg-[#0D0D0F] text-white">
                            <span className="font-bold text-sm">Detail Item • {activeProduct.sku}</span>
                            <button
                                onClick={() => setActiveProduct(null)}
                                className="text-zinc-400 hover:text-white cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            {activeProduct.image_url && (
                                <img
                                    src={activeProduct.image_url}
                                    alt={activeProduct.name}
                                    className="w-full h-64 object-cover rounded-xl bg-zinc-100"
                                />
                            )}

                            <div>
                                <span className="text-xs font-semibold text-[#E10600] uppercase">
                                    {activeProduct.category}
                                </span>
                                <h3 className="text-xl font-black text-zinc-900">{activeProduct.name}</h3>
                                <div className="text-lg font-extrabold text-zinc-900 mt-1">
                                    {formatRupiah(activeProduct.price)}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs bg-zinc-100 p-3 rounded-lg">
                                <div>
                                    <span className="text-zinc-500 block">Ukuran</span>
                                    <span className="font-bold">{activeProduct.size}</span>
                                </div>
                                <div>
                                    <span className="text-zinc-500 block">Kondisi</span>
                                    <span className="font-bold">{activeProduct.condition_note}</span>
                                </div>
                            </div>

                            <p className="text-sm text-zinc-600 leading-relaxed">
                                {activeProduct.description || 'Tidak ada catatan tambahan untuk item ini.'}
                            </p>

                            <a
                                href={generateWhatsAppLink(waNumber, activeProduct)}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 bg-[#16A34A] hover:bg-green-700 text-white font-bold text-sm py-3 rounded-xl transition"
                            >
                                <MessageCircle className="w-4 h-4" />
                                Lanjut Pesan & Tanya Detail via WhatsApp
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}