'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Loader2, CheckCircle2, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'

interface CartItem {
  product: Product
  quantity: number
  price: number
}

interface CheckoutFormProps {
  cart: CartItem[]
  total: number
  primaryColor: string
  catalogId: string
  resellerWhatsapp: string
  resellerName: string
  onBack: () => void
  onSuccess: () => void
}

export function CheckoutForm({
  cart,
  total,
  primaryColor,
  catalogId,
  resellerWhatsapp,
  resellerName,
  onBack,
  onSuccess,
}: CheckoutFormProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    neighborhood: '',
    observation: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Informe seu nome')
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()

      // Criar o pedido
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          reseller_catalog_id: catalogId,
          customer_name: formData.name.trim(),
          customer_phone: formData.phone.trim() || null,
          customer_neighborhood: formData.neighborhood.trim() || null,
          observation: formData.observation.trim() || null,
          status: 'new',
          total: total,
        })
        .select('id')
        .single()

      if (orderError) throw orderError

      // Criar os itens do pedido
      const orderItems = cart.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.price,
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw itemsError

      setSuccess(true)
      toast.success('Pedido enviado com sucesso!')
    } catch (error: any) {
      toast.error('Erro ao enviar pedido', {
        description: error.message || 'Tente novamente',
      })
    } finally {
      setLoading(false)
    }
  }

  function generateWhatsAppMessage() {
    let message = `🛍️ *Novo Pedido - Amei Cosméticos*\n\n`
    message += `👤 *Cliente:* ${formData.name}\n`
    if (formData.phone) message += `📱 *Telefone:* ${formData.phone}\n`
    if (formData.neighborhood) message += `📍 *Bairro:* ${formData.neighborhood}\n`
    message += `\n📦 *Itens do Pedido:*\n`

    cart.forEach(item => {
      message += `• ${item.product.name} (x${item.quantity}) — R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n`
    })

    message += `\n💰 *Total: R$ ${total.toFixed(2).replace('.', ',')}*`

    if (formData.observation) {
      message += `\n\n📝 *Observação:* ${formData.observation}`
    }

    return encodeURIComponent(message)
  }

  if (success) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: `${primaryColor}20` }}
        >
          <CheckCircle2 className="h-10 w-10" style={{ color: primaryColor }} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Pedido Enviado!
        </h2>
        <p className="text-gray-500 mb-8">
          Seu pedido foi registrado com sucesso. {resellerName} irá entrar em contato.
        </p>

        {resellerWhatsapp && (
          <a
            href={`https://wa.me/55${resellerWhatsapp.replace(/\D/g, '')}?text=${generateWhatsAppMessage()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button
              className="w-full py-6 text-white font-semibold rounded-xl bg-emerald-500 hover:bg-emerald-600"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Enviar pelo WhatsApp
            </Button>
          </a>
        )}

        <Button
          variant="outline"
          className="w-full mt-3 py-5 rounded-xl"
          onClick={onSuccess}
        >
          Continuar Comprando
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
      {/* Back button + Summary */}
      <div className="p-4 border-b border-gray-100">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao carrinho
        </button>
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} itens
            </span>
            <span className="font-bold text-gray-900">
              R$ {total.toFixed(2).replace('.', ',')}
            </span>
          </div>
        </div>
      </div>

      {/* Form Fields */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-gray-700">
            Seu Nome <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Como quer ser chamado(a)?"
            required
            className="bg-white border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-gray-700">
            Telefone / WhatsApp
          </Label>
          <Input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="(00) 00000-0000"
            className="bg-white border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="neighborhood" className="text-gray-700">
            Bairro
          </Label>
          <Input
            id="neighborhood"
            value={formData.neighborhood}
            onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
            placeholder="Seu bairro para entrega"
            className="bg-white border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="observation" className="text-gray-700">
            Observação
          </Label>
          <Textarea
            id="observation"
            value={formData.observation}
            onChange={(e) => setFormData({ ...formData, observation: e.target.value })}
            placeholder="Alguma observação sobre o pedido?"
            rows={3}
            className="bg-white border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="p-4 border-t border-gray-200">
        <Button
          type="submit"
          disabled={loading}
          className="w-full py-6 text-lg text-white font-semibold rounded-xl"
          style={{ backgroundColor: primaryColor }}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Enviando...
            </>
          ) : (
            `Confirmar Pedido — R$ ${total.toFixed(2).replace('.', ',')}`
          )}
        </Button>
      </div>
    </form>
  )
}
