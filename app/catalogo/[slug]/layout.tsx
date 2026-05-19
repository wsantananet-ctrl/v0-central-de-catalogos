import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Catálogo - Amei Cosméticos',
  description: 'Catálogo de produtos Amei Cosméticos',
}

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="light min-h-screen bg-background text-foreground">
      {children}
    </div>
  )
}
