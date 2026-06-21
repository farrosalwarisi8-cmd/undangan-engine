import Link from "next/link";

/**
 * Root page — just a redirect hint for the agency.
 * In production you might make this a landing page.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-4xl font-bold text-charcoal mb-4">
          Undangan Engine
        </h1>
        <p className="font-body text-charcoal-light mb-8">
          Platform undangan pernikahan digital multi-tenant untuk agensi.
        </p>
        <Link href="/admin" className="btn-primary">
          Buka Dashboard Admin
        </Link>
      </div>
    </div>
  );
}