import Providers from '@/components/Providers';
import NavbarWrapper from '@/components/NavbarWrapper';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata = {
  title: {
    default: 'Glamstreet',
    template: '%s | Glamstreet',
  },
  description: 'Discover premium beauty, skincare, haircare and wellness products at Glamstreet.',
  icons: {
    icon: '/logo.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <NavbarWrapper />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
