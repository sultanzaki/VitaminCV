
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-12 md:pt-16">
        <div className="w-full max-w-4xl space-y-8 prose dark:prose-invert">
          <h1>Privacy Policy</h1>
          <p>
            This is a placeholder for your Privacy Policy. You can edit this file at <code>src/app/privacy-policy/page.tsx</code> to add your own content.
          </p>
          <h2>Information We Collect</h2>
          <p>
            Our primary purpose in collecting information is to provide you with a secure, smooth, efficient, and customized experience.
          </p>
          <h2>How We Use Your Information</h2>
          <p>
            We use your information to provide and improve our services, for billing and payments, for identification and authentication, for targeted online and offline marketing, to contact members or interested parties, and for general research and aggregate reporting.
          </p>
          <h2>Changes to This Policy</h2>
          <p>
            We may amend this Privacy Policy from time to time. Use of information we collect now is subject to the Privacy Policy in effect at the time such information is used.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
