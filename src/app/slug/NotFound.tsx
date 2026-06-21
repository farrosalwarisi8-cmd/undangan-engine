import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-sage/5 mb-6">
        <span className="text-3xl">💌</span>
      </div>
      <h2 className="font-display text-2xl text-charcoal mb-2">
        Undangan Tidak Ditemukan
      </h2>
      <p className="font-body text-sm text-charcoal/50 mb-6 max-w-sm">
        Halaman undangan ini tidak tersedia. Mungkin alamat link salah, atau undangan belum dipublikasi.
      </p>
      <Link href="/" className="btn-ghost">
        ← Kembali ke Beranda
      </Link>
    </div>
  );
}