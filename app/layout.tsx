import "./globals.css"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "WebGL Shader Demo",
  description: "Integrated React component demo",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="relative text-white">{children}</body>
    </html>
  )
}
