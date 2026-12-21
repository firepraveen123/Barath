import './globals.css';

export const metadata = {
  title: 'TN29 Computers — Quotation & Bill Generator',
  description: 'Quotation and Bill generator for TN29 Computers CCTV Sales & Services',
  icons: {
    icon: '/logo.jpg',
    apple: '/logo.jpg',
  },
  openGraph: {
    title: 'TN29 Computers — Quotation & Bill Generator',
    description: 'Quotation and Bill generator for TN29 Computers CCTV Sales & Services',
    images: ['/logo.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

