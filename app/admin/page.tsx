import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Package, 
  Users, 
  ShoppingCart, 
  TrendingUp,
  Megaphone,
  BookOpen,
} from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  const supabase = await createClient()
  
  const [
    { count: productsCount },
    { count: resellersCount },
    { count: ordersCount },
    { count: campaignsCount },
    { count: modelsCount },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'reseller'),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('campaigns').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('catalog_models').select('*', { count: 'exact', head: true }),
    supabase.from('orders')
      .select(`
        *,
        reseller_catalog:reseller_catalogs(
          catalog_name,
          profile:profiles(name)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return {
    products: productsCount || 0,
    resellers: resellersCount || 0,
    orders: ordersCount || 0,
    campaigns: campaignsCount || 0,
    models: modelsCount || 0,
    recentOrders: recentOrders || [],
  }
}

export default async function AdminDashboard() {
  const stats = await getStats()

  const statCards = [
    {
      title: 'Produtos',
      value: stats.products,
      icon: Package,
      href: '/admin/produtos',
      color: 'text-primary',
    },
    {
      title: 'Revendedores',
      value: stats.resellers,
      icon: Users,
      href: '/admin/revendedores',
      color: 'text-emerald-500',
    },
    {
      title: 'Pedidos',
      value: stats.orders,
      icon: ShoppingCart,
      href: '/admin/pedidos',
      color: 'text-blue-500',
    },
    {
      title: 'Campanhas Ativas',
      value: stats.campaigns,
      icon: Megaphone,
      href: '/admin/campanhas',
      color: 'text-orange-500',
    },
    {
      title: 'Modelos de Catálogo',
      value: stats.models,
      icon: BookOpen,
      href: '/admin/modelos',
      color: 'text-purple-500',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Visão geral do sistema de catálogos
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="bg-card hover:bg-card/80 border-border transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">Pedidos Recentes</CardTitle>
            <Link 
              href="/admin/pedidos"
              className="text-sm text-primary hover:underline"
            >
              Ver todos
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {stats.recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum pedido registrado ainda
            </p>
          ) : (
            <div className="space-y-4">
              {stats.recentOrders.map((order: any) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-3 border-b border-border last:border-0"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {order.customer_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.reseller_catalog?.profile?.name || 'Catálogo removido'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-primary">
                      R$ {Number(order.total).toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString('pt-BR')}
                    </p>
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
