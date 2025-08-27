import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Card, CardContent } from '@/components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-8 pt-12 md:pt-16">
        <Card className="w-full max-w-3xl shadow-retro border-2">
            <CardContent className="p-6 md:p-8">
                <div className="prose prose-sm md:prose-base dark:prose-invert space-y-4">
                    <h1 className="mb-2">Syarat dan Ketentuan – VitaminCV</h1>
                    <p><strong>Last updated:</strong> 27 Agustus 2025</p>
                    <p>
                        Selamat datang di <strong>VitaminCV</strong>. Dengan menggunakan layanan ini, 
                        Anda menyetujui syarat dan ketentuan berikut.
                    </p>

                    <h2>1. Deskripsi Layanan</h2>
                    <p>
                        VitaminCV adalah layanan berbasis web (SaaS) yang menyediakan edukasi dan tools 
                        produktivitas untuk membantu pengguna dalam pengelolaan dan analisis Curriculum Vitae (CV).
                    </p>

                    <h2>2. Akses dan Penggunaan</h2>
                    <p>
                        Pengguna wajib menggunakan layanan sesuai dengan hukum yang berlaku di Indonesia. 
                        Dilarang melakukan spam atau mengunggah file ilegal ke dalam layanan. 
                        Pelanggaran terhadap ketentuan ini dapat mengakibatkan penghentian akses (blacklist).
                    </p>

                    <h2>3. Model Bisnis dan Pembayaran</h2>
                    <p>
                        VitaminCV menyediakan model <strong>freemium</strong>, di mana beberapa fitur dapat diakses gratis 
                        dan fitur lanjutan membutuhkan biaya. Pembayaran dilakukan menggunakan sistem voucher. 
                        Jika pengguna ingin mengajukan <strong>refund</strong>, dapat menghubungi kami melalui email:{" "}
                        <a href="mailto:sultanzaki3@gmail.com">sultanzaki3@gmail.com</a>.
                    </p>

                    <h2>4. Batasan Tanggung Jawab</h2>
                    <p>
                        VitaminCV tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari 
                        penggunaan layanan. Pengguna bertanggung jawab penuh atas isi CV atau file yang diunggah.
                    </p>

                    <h2>5. Perubahan Layanan dan Ketentuan</h2>
                    <p>
                        VitaminCV berhak melakukan perubahan fitur, pembaruan sistem, atau modifikasi ketentuan 
                        tanpa pemberitahuan sebelumnya. Pengguna dianggap menyetujui perubahan setelah tetap 
                        menggunakan layanan.
                    </p>

                    <h2>6. Hukum yang Berlaku</h2>
                    <p>
                        Syarat dan ketentuan ini diatur dan ditafsirkan sesuai dengan hukum Republik Indonesia.
                    </p>

                    <h2>7. Kontak</h2>
                    <p>
                        Untuk pertanyaan atau masalah terkait layanan, hubungi kami melalui email:{" "}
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
