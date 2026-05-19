import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Order } from '@/lib/types'
import { UpdateOrderStatus } from './update-status'
import { ShoppingCart } from 'lucide-react'

async function getOrders() {
  const supabase = await createClient()
  
  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(*),
      reseller_catalog:reseller_catalogs(
        catalog_name,
        profile:profiles(name)
      )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return orders || []
}

const statusLabels: Record<string, { label: string; color: string }> = {
  new: { label: 'Novo', color: 'bg-blue-500/20 text-blue-500' },
  attended: { label: 'Atendido', color: 'bg-yellow-500/20 text-yellow-500' },
  finished: { label: 'Finalizado', color: 'bg-emerald-500/20 text-emerald-500' },
}

export default async function AdminOrdersPage() {
  const orders = await getOrders()

  const totalNew = orders.filter((o: any) => o.status === 'new').length
  const totalAttended = orders.filter((o: any) => o.status === 'attended').length
  const totalFinished = orders.filter((o: any) => o.status === 'finished').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Pedidos</h1>
        <p className="text-muted-foreground mt-1">
          Todos os pedidos recebidos no sistema
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm text-muted-foreground">Novos</p>
              <p className="text-2xl font-bold text-blue-500">{totalNew}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm text-muted-foreground">Atendidos</p>
              <p className="text-2xl font-bold text-yellow-500">{totalAttended}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm text-muted-foreground">Finalizados</p>
              <p className="text-2xl font-bold text-emerald-500">{totalFinished}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhum pedido registrado ainda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Card key={order.id} className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg text-foreground">
                      {order.customer_name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {order.customer_phone && `${order.customer_phone} • `}
                      {order.customer_neighborhood && `${order.customer_neighborhood} • `}
                      {new Date(order.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="text-xs text-primary mt-1">
                      Revendedor: {order.reseller_catalog?.profile?.name || 'N/A'}
                      {order.reseller_catalog?.catalog_name && ` — ${order.reseller_catalog.catalog_name}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${statusLabels[order.status]?.color || ''}`}>
                      {statusLabels[order.status]?.label || order.status}
                    </span>
                    <UpdateOrderStatus orderId={order.id} currentStatus={order.status} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.order_items?.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2 border-b border-border last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qtd: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm text-primary font-medium">
                        R$ {(Number(item.unit_price) * item.quantity).toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                  ))}
                </div>

                {order.observation && (
                  <div className="mt-4 p-3 rounded bg-secondary/50">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      Observação
                    </p>
                    <p className="text-sm text-foreground">{order.observation}</p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="text-xl font-bold text-primary">
                    R$ {Number(order.total).toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
