import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const spectral = localFont({
  variable: "--font-spectral", display: "swap",
  src: [{ path: "../node_modules/@fontsource/spectral/files/spectral-latin-400-normal.woff2", weight: "400" }],
});
const poppins = localFont({
  variable: "--font-poppins", display: "swap",
  src: [
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2", weight: "500" },
  ],
});

const description = "Considered trips across India and abroad, planned day by day and looked after from the first call to the flight home.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Luxpackers | Unforgettable journeys", template: "%s | Luxpackers" },
  description,
  openGraph: { siteName: "Luxpackers", type: "website", locale: "en_IN", description, images: ["/photos/komodo-1280.webp"] },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${spectral.variable} ${poppins.variable}`}><body>{children}</body></html>;
}
