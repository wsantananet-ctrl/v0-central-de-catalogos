import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Package, ExternalLink, Copy, Share2 } from 'lucide-react'
import Link from 'next/link'
import { CopyLinkButton } from './copy-link-button'

async function getResellerData() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/auth/login')

  const { data: catalogs } = await supabase
    .from('reseller_catalogs')
    .select(`
      *,
      catalog_model:catalog_models(name, banner_url)
    `)
    .eq('reseller_id', user.id)

  const catalogIds = catalogs?.map(c => c.id) || []
  
  let ordersCount = 0
  let pendingOrdersCount = 0
  
  if (catalogIds.length > 0) {
    const { count: total } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .in('reseller_catalog_id', catalogIds)
    
    const { count: pending } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .in('reseller_catalog_id', catalogIds)
      .eq('status', 'new')

    ordersCount = total || 0
    pendingOrdersCount = pending || 0
  }

  return {
    profile,
    catalogs: catalogs || [],
    ordersCount,
    pendingOrdersCount,
  }
}

export default async function ResellerDashboard() {
  const { profile, catalogs, ordersCount, pendingOrdersCount } = await getResellerData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Olá, {profile.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Bem-vindo à sua área de revendedor
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Pedidos
            </CardTitle>
            <ShoppingCart className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{ordersCount}</div>
          </CardContent>
        </Card>

        <Link href="/revendedor/pedidos">
          <Card className="bg-card border-border hover:bg-card/80 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pedidos Novos
              </CardTitle>
              <Package className="h-5 w-5 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-500">
                {pendingOrdersCount}
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Catalogs */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Meus Catálogos</CardTitle>
        </CardHeader>
        <CardContent>
          {catalogs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Você ainda não tem nenhum catálogo. Entre em contato com o administrador.
            </p>
          ) : (
            <div className="space-y-4">
              {catalogs.map((catalog: any) => (
                <div
                  key={catalog.id}
                  className="p-4 rounded-lg bg-secondary/50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {catalog.catalog_name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Modelo: {catalog.catalog_model?.name || 'Não definido'}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <code className="text-xs bg-background px-2 py-1 rounded text-primary">
                          /catalogo/{catalog.slug}
                        </code>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            catalog.is_active
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {catalog.is_active ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <CopyLinkButton slug={catalog.slug} />
                      <a
                        href={`/catalogo/${catalog.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver Catálogo
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
