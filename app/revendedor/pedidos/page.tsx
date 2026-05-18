import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Order } from '@/lib/types'
import { UpdateOrderStatus } from './update-status'

async function getOrders() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: catalogs } = await supabase
    .from('reseller_catalogs')
    .select('id')
    .eq('reseller_id', user.id)

  const catalogIds = catalogs?.map(c => c.id) || []
  
  if (catalogIds.length === 0) return []

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(*)
    `)
    .in('reseller_catalog_id', catalogIds)
    .order('created_at', { ascending: false })

  return orders || []
}

const statusLabels: Record<string, { label: string; color: string }> = {
  new: { label: 'Novo', color: 'bg-blue-500/20 text-blue-500' },
  attended: { label: 'Atendido', color: 'bg-yellow-500/20 text-yellow-500' },
  finished: { label: 'Finalizado', color: 'bg-emerald-500/20 text-emerald-500' },
}

export default async function ResellerOrdersPage() {
  const orders = await getOrders()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Meus Pedidos</h1>
        <p className="text-muted-foreground mt-1">
          Acompanhe os pedidos recebidos no seu catálogo
        </p>
      </div>

      {orders.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              Nenhum pedido recebido ainda. Compartilhe o link do seu catálogo para começar a receber pedidos!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order: Order & { order_items: any[] }) => (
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
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${statusLabels[order.status].color}`}>
                      {statusLabels[order.status].label}
                    </span>
                    <UpdateOrderStatus orderId={order.id} currentStatus={order.status} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.order_items.map((item: any) => (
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
