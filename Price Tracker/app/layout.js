import './globals.css';

export const metadata = {
  title: 'PriceTracker – Einkaufs-Dashboard',
  description: 'Preisvergleich und Einkaufs-Dashboard mit automatischer Google-Shopping-Recherche.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-200 antialiased">
        {children}
      </body>
    </html>
  );
}
