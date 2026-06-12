import { Sidebar } from "@/components/Sidebar";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SkipToContent } from "@/components/SkipToContent";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-forest-950 text-white/90">
      {/* Accessibility: Skip to main content */}
      <SkipToContent />

      {/* Ambient background effects (decorative) */}
      <div className="ambient-bg" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />

      {/* Sidebar Navigation */}
      <nav aria-label="Primary navigation">
        <Sidebar />
      </nav>

      {/* Main content area */}
      <main
        id="main-content"
        className="lg:pl-[240px] min-h-screen relative z-10"
        role="main"
        tabIndex={-1}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pt-16 lg:pt-6">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
