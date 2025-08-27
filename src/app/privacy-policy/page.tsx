import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Card, CardContent } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-8 pt-12 md:pt-16">
        <Card className="w-full max-w-3xl shadow-retro border-2">
            <CardContent className="p-6 md:p-8">
                <div className="prose prose-sm md:prose-base dark:prose-invert space-y-4">
                <h1 className="mb-2">Kebijakan Privasi – VitaminCV</h1>
                <p><strong>Last updated:</strong> 27 Agustus 2025</p>
                <p>
                    VitaminCV menghormati privasi pengguna. Kebijakan privasi ini menjelaskan
                    bagaimana layanan kami mengelola data.
                </p>

                <h2>1. Data yang Dikumpulkan</h2>
                <p>
                    VitaminCV tidak mengumpulkan data pribadi pengguna. Pengguna hanya
                    mengunggah file CV untuk dianalisis, dan file tersebut tidak disimpan
                    setelah proses selesai.
                </p>

                <h2>2. Penggunaan Data</h2>
                <p>
                    VitaminCV tidak menggunakan data untuk keperluan lain di luar proses
                    analisis CV.
                </p>

                <h2>3. Pihak Ketiga</h2>
                <p>
                    Proses analisis CV dilakukan dengan bantuan <strong>Gemini AI</strong>.
                    File yang diunggah dapat diproses sementara oleh sistem pihak ketiga
                    tersebut, sesuai dengan kebijakan mereka.
                </p>

                <h2>4. Keamanan Data</h2>
                <p>
                    Data yang diunggah dienkripsi selama proses berlangsung. Tidak ada data
                    yang disimpan setelah proses analisis selesai.
                </p>

                <h2>5. Hak Pengguna</h2>
                <p>
                    Karena tidak ada data yang disimpan, pengguna tidak perlu mengajukan
                    penghapusan atau koreksi data.
                </p>

                <h2>6. Retensi Data</h2>
                <p>
                    File yang diunggah tidak disimpan oleh sistem VitaminCV.
                </p>

                <h2>7. Kontak</h2>
                <p>
                    Jika ada pertanyaan terkait privasi, hubungi kami melalui email:{' '}
                    <a href="mailto:sultanzaki3@gmail.com">sultanzaki3@gmail.com</a>.
                </p>
                </div>
            </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
