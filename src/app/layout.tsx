import type { Metadata } from "next"
import { Geist, Geist_Mono, Syne } from "next/font/google"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], weight: ["700", "800"] })

export const metadata: Metadata = {
  title: "Hourli — Track Extra Hours",
  description: "Simple, beautiful time tracking for teams. Log the hours you work with ease.",
  openGraph: {
    title: "Hourli",
    description: "Simple, beautiful time tracking for teams.",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} h-full`}>
      <body className="min-h-full">{children}</body>
    </html>
  )
}
