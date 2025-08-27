import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Card, CardContent } from '@/components/ui/card';

export default function DisclaimerPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-8 pt-12 md:pt-16">
        <Card className="w-full max-w-3xl shadow-retro border-2">
          <CardContent className="p-6 md:p-8">
            <div className="prose prose-sm md:prose-base dark:prose-invert space-y-4">
              <h1 className="mb-2">Disclaimer – VitaminCV</h1>
              <p><strong>Last updated:</strong> 27 Agustus 2025</p>

              <p>
                Informasi yang disediakan melalui layanan <strong>VitaminCV </strong> 
                hanya bersifat umum dan untuk tujuan informasi atau analisis awal saja. 
                Kami tidak memberikan jaminan bahwa hasil analisis CV akan menjamin 
                diterimanya lamaran kerja atau hasil tertentu.
              </p>

              <h2>1. Bukan Konsultasi Profesional</h2>
              <p>
                VitaminCV bukanlah layanan konsultan karier resmi. Hasil analisis 
                tidak dapat dianggap sebagai nasihat profesional dalam bidang rekrutmen 
                atau karier.
              </p>

              <h2>2. Keterbatasan Tanggung Jawab</h2>
              <p>
                Kami tidak bertanggung jawab atas keputusan, tindakan, atau konsekuensi 
                apa pun yang diambil oleh pengguna berdasarkan hasil analisis dari 
                layanan ini.
              </p>

              <h2>3. Ketersediaan Layanan</h2>
              <p>
                Kami berupaya menjaga layanan tetap berjalan dengan baik, namun tidak 
                menjamin bebas dari gangguan teknis, kesalahan, atau downtime.
              </p>

              <h2>4. Hak Kekayaan Intelektual</h2>
              <p>
                Seluruh konten, algoritma, dan desain dalam VitaminCV dilindungi 
                oleh hak cipta. Pengguna tidak diperkenankan menggandakan atau 
                menggunakan kembali sistem tanpa izin tertulis.
              </p>

              <h2>5. Kontak</h2>
              <p>
                Jika ada pertanyaan mengenai disclaimer ini, silakan hubungi kami 
                melalui email: <a href="mailto:sultanzaki3@gmail.com">sultanzaki3@gmail.com</a>.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
