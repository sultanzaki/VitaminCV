
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

export default function TermsOfServicePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-12 md:pt-16">
        <div className="w-full max-w-4xl space-y-8 prose dark:prose-invert">
          <h1>Terms of Service</h1>
          <p>
            This is a placeholder for your Terms of Service. You can edit this file at <code>src/app/tos/page.tsx</code> to add your own content.
          </p>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using our service, you accept and agree to be bound by the terms and provision of this agreement.
          </p>
          <h2>2. Service Description</h2>
          <p>
            Our service provides AI-powered resume analysis. You agree to use the service for its intended purposes and not to misuse it.
          </p>
          <h2>3. Termination</h2>
          <p>
            We may terminate your access to the site, without cause or notice, which may result in the forfeiture and destruction of all information associated with your account.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
