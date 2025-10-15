import QueryProvider from '@/provider/QueryProvider';
import './globals.css';

export const metadata = {
  title: 'CreditSea Dashboard',
  description: 'Credit report viewer app',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
