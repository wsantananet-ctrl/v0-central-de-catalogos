import { createClient } from '@/lib/supabase/server'
import { Profile, ResellerCatalog } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Users, ExternalLink, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { DeleteResellerButton } from './delete-button'

async function getResellers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      reseller_catalogs(
        id,
        catalog_name,
        slug,
        is_active,
        catalog_model:catalog_models(name)
      )
    `)
    .eq('role', 'reseller')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as (Profile & { reseller_catalogs: (ResellerCatalog & { catalog_model: { name: string } | null })[] })[]
}

export default async function ResellersPage() {
  const resellers = await getResellers()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Revendedores</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os revendedores e seus catálogos
          </p>
        </div>
        <Link href="/admin/revendedores/novo">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Novo Revendedor
          </Button>
        </Link>
      </div>

      {resellers.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhum revendedor cadastrado ainda.
            </p>
            <Link href="/admin/revendedores/novo" className="mt-4">
              <Button variant="outline">
                Cadastrar primeiro revendedor
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resellers.map((reseller) => (
            <Card key={reseller.id} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {reseller.name}
                    </h3>
                    {reseller.whatsapp && (
                      <a
                        href={`https://wa.me/55${reseller.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mt-1"
                      >
                        <MessageCircle className="h-3 w-3" />
                        {reseller.whatsapp}
                      </a>
                    )}
                  </div>
                  <DeleteResellerButton 
                    resellerId={reseller.id} 
                    resellerName={reseller.name} 
                  />
                </div>

                {reseller.reseller_catalogs.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      Catálogos
                    </p>
                    {reseller.reseller_catalogs.map((catalog) => (
                      <div
                        key={catalog.id}
                        className="flex items-center justify-between p-2 rounded bg-secondary/50"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {catalog.catalog_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {catalog.catalog_model?.name || 'Sem modelo'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              catalog.is_active
                                ? 'bg-emerald-500/20 text-emerald-500'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {catalog.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                          <a
                            href={`/catalogo/${catalog.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-primary"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nenhum catálogo criado
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-border">
                  <Link href={`/admin/revendedores/${reseller.id}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      Gerenciar
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
