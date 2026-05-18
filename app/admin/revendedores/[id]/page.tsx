import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Profile, ResellerCatalog, CatalogModel } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ExternalLink, MessageCircle, Instagram } from 'lucide-react'
import Link from 'next/link'
import { EditResellerForm } from './edit-form'

interface ResellerDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ResellerDetailPage({ params }: ResellerDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: reseller, error } = await supabase
    .from('profiles')
    .select(`
      *,
      reseller_catalogs(
        *,
        catalog_model:catalog_models(*)
      )
    `)
    .eq('id', id)
    .eq('role', 'reseller')
    .single()

  if (error || !reseller) {
    notFound()
  }

  const { data: models } = await supabase
    .from('catalog_models')
    .select('*')
    .eq('is_active', true)
    .order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/revendedores">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{reseller.name}</h1>
          <div className="flex items-center gap-4 mt-1">
            {reseller.whatsapp && (
              <a
                href={`https://wa.me/55${reseller.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1"
              >
                <MessageCircle className="h-4 w-4" />
                {reseller.whatsapp}
              </a>
            )}
            {reseller.instagram && (
              <a
                href={`https://instagram.com/${reseller.instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1"
              >
                <Instagram className="h-4 w-4" />
                {reseller.instagram}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <EditResellerForm 
          reseller={reseller as Profile} 
          catalogs={reseller.reseller_catalogs as (ResellerCatalog & { catalog_model: CatalogModel | null })[]}
          models={models as CatalogModel[] || []}
        />

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Catálogos</CardTitle>
          </CardHeader>
          <CardContent>
            {reseller.reseller_catalogs.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhum catálogo criado para este revendedor.
              </p>
            ) : (
              <div className="space-y-4">
                {reseller.reseller_catalogs.map((catalog: any) => (
                  <div
                    key={catalog.id}
                    className="p-4 rounded-lg bg-secondary/50 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">
                          {catalog.catalog_name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Modelo: {catalog.catalog_model?.name || 'Não definido'}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          catalog.is_active
                            ? 'bg-emerald-500/20 text-emerald-500'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {catalog.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">URL:</span>
                      <code className="bg-background px-2 py-1 rounded text-primary">
                        /catalogo/{catalog.slug}
                      </code>
                      <a
                        href={`/catalogo/${catalog.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
