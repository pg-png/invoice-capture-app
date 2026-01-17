import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invoice Capture | Pamika Group",
  description: "Capture and digitize supplier invoices with AI",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Invoice Capture",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-background text-foreground">
        <header className="border-b border-border bg-card-bg sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="font-semibold text-base sm:text-lg">Invoice Capture</h1>
                <p className="text-xs sm:text-sm text-foreground/60 hidden sm:block">Pamika Group</p>
              </div>
            </div>
            <nav className="flex gap-1 sm:gap-4">
              <a href="/" className="px-3 sm:px-4 py-2 rounded-lg hover:bg-primary/10 active:bg-primary/20 transition-colors font-medium text-sm sm:text-base">
                Upload
              </a>
              <a href="/history" className="px-3 sm:px-4 py-2 rounded-lg hover:bg-primary/10 active:bg-primary/20 transition-colors font-medium text-sm sm:text-base">
                History
              </a>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8 pb-20">
          {children}
        </main>
      </body>
    </html>
  );
}
