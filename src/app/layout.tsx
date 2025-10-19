import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { APP_CONFIG } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_CONFIG.name} - AI-Powered Coaching Platform`,
    template: `%s | ${APP_CONFIG.name}`,
  },
  description:
    "Transform how you track client progress, leverage AI insights, and build your coaching brand. The all-in-one platform for modern coaches.",
  keywords: [
    "coaching platform",
    "fitness coaching",
    "client tracking",
    "AI coaching",
    "personal training software",
    "nutrition coaching",
    "wellness coaching",
  ],
  authors: [{ name: APP_CONFIG.companyName }],
  creator: APP_CONFIG.companyName,
  publisher: APP_CONFIG.companyName,
  metadataBase: new URL(APP_CONFIG.url),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_CONFIG.url,
    title: `${APP_CONFIG.name} - AI-Powered Coaching Platform`,
    description:
      "Transform how you track client progress, leverage AI insights, and build your coaching brand.",
    siteName: APP_CONFIG.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_CONFIG.name} - AI-Powered Coaching Platform`,
    description:
      "Transform how you track client progress, leverage AI insights, and build your coaching brand.",
    creator: APP_CONFIG.social.twitter,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
