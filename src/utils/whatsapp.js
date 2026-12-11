export function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(angka)
}

export function generateWhatsAppLink(phoneNumber, product = null) {
    const cleanPhone = (phoneNumber || '6289522809056').replace(/[^0-9]/g, '')

    if (!product) {
        const generalMsg =
            'Halo Admin IDN Store ID! Saya ingin bertanya mengenai koleksi katalog thrift yang tersedia.'
        return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(generalMsg)}`
    }

    const text =
        product.status === 'sold'
            ? `Halo Admin IDN Store ID! Saya melihat *${product.name} (${product.sku})* sudah terjual. Apakah ada stok item serupa?`
            : `Halo Admin IDN Store ID! Saya tertarik dengan item di katalog:\n\n` +
            `• Produk: ${product.name} (${product.sku})\n` +
            `• Ukuran: ${product.size}\n` +
            `• Harga: ${formatRupiah(product.price)}\n\n` +
            `Apakah barang ini masih ready?`

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
}