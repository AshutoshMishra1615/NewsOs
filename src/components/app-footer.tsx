"use client";

export function AppFooter() {
  return (
    <footer className="docked fixed bottom-0 right-0 w-full md:w-[calc(100%-theme(spacing.sidebar-width))] h-8 bg-surface-container-low border-t border-outline-variant flex justify-between items-center px-4 z-40">
      <span className="font-mono-technical text-mono-technical text-on-surface-variant">© 2024 NewsPress OS • AI-Assisted Editorial Suite</span>
      <div className="flex gap-4">
        <a href="#" className="font-mono-technical text-mono-technical text-on-surface-variant hover:text-secondary transition-colors cursor-default">Terms</a>
        <a href="#" className="font-mono-technical text-mono-technical text-on-surface-variant hover:text-secondary transition-colors cursor-default">Support</a>
        <a href="#" className="font-mono-technical text-mono-technical text-on-surface-variant hover:text-secondary transition-colors cursor-default">API Status</a>
      </div>
    </footer>
  );
}
