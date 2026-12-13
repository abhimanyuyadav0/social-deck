import { Link } from 'react-router-dom';
import { Share2, ArrowLeft } from 'lucide-react';

export default function LegalPageShell({
  title,
  lastUpdated,
  otherLink,
  children,
}: {
  title: string;
  lastUpdated: string;
  otherLink: { to: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--sd-bg)] text-[var(--sd-ink)]">
      <header className="border-b border-purple-100/80 bg-white/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Share2 className="w-4 h-4" />
            </span>
            <span className="sd-display text-lg font-bold tracking-tight text-[var(--sd-ink)]">
              Social Deck
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link to={otherLink.to} className="text-purple-600 hover:underline">
              {otherLink.label}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[var(--sd-muted)] hover:text-[var(--sd-ink)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <article className="rounded-2xl border border-purple-100/80 bg-white p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
              Social Deck · Time To Future Pvt. Ltd.
            </p>
            <h1 className="sd-display text-2xl sm:text-3xl font-bold text-[var(--sd-ink)] mt-1">
              {title}
            </h1>
            <p className="text-xs text-[var(--sd-muted)] mt-2">Last updated: {lastUpdated}</p>
          </div>

          <div className="space-y-6 text-sm text-slate-700 leading-relaxed">{children}</div>
        </article>
      </main>

      <footer className="max-w-4xl mx-auto px-4 sm:px-8 pb-10 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--sd-muted)]">
        <span>© {new Date().getFullYear()} Time To Future Pvt. Ltd. · Social Deck</span>
        <div className="flex items-center gap-3">
          <Link to="/privacy-policy" className="text-purple-600 hover:underline">
            Privacy Policy
          </Link>
          <span>·</span>
          <Link to="/terms-of-service" className="text-purple-600 hover:underline">
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
}
