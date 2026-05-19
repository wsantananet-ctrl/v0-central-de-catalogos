'use client'

import { useState } from 'react'
import { Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react'
import { CheckoutForm } from './checkout-form'

interface CartItem {
  product: Product
  quantity: number
  price: number
}

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  cart: CartItem[]
  primaryColor: string
  catalogId: string
  resellerWhatsapp: string
  resellerName: string
  onAddItem: (product: Product) => void
  onRemoveItem: (productId: string) => void
  onClearCart: () => void
}

export function CartDrawer({
  open,
  onClose,
  cart,
  primaryColor,
  catalogId,
  resellerWhatsapp,
  resellerName,
  onAddItem,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [showCheckout, setShowCheckout] = useState(false)

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  if (!open) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" style={{ color: primaryColor }} />
            <h2 className="text-lg font-bold text-gray-900">
              {showCheckout ? 'Finalizar Pedido' : 'Meu Carrinho'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!showCheckout && cart.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={onClearCart}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
            <button
              onClick={() => {
                setShowCheckout(false)
                onClose()
              }}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {showCheckout ? (
          <CheckoutForm
            cart={cart}
            total={total}
            primaryColor={primaryColor}
            catalogId={catalogId}
            resellerWhatsapp={resellerWhatsapp}
            resellerName={resellerName}
            onBack={() => setShowCheckout(false)}
            onSuccess={() => {
              onClearCart()
              setShowCheckout(false)
              onClose()
            }}
          />
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-200" />
                  <p className="text-lg font-medium">Carrinho vazio</p>
                  <p className="text-sm mt-1">Adicione produtos do catálogo</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {item.product.name}
                        </p>
                        <p className="text-sm font-semibold mt-0.5" style={{ color: primaryColor }}>
                          R$ {item.price.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onRemoveItem(item.product.id)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 text-center font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          className="h-8 w-8 text-white"
                          style={{ backgroundColor: primaryColor }}
                          onClick={() => onAddItem(item.product)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm font-bold text-gray-900 w-20 text-right shrink-0">
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-200 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Total</span>
                  <span className="text-2xl font-bold text-gray-900">
                    R$ {total.toFixed(2).replace('.', ',')}
                  </span>
                </div>
                <Button
                  className="w-full py-6 text-lg text-white font-semibold rounded-xl"
                  style={{ backgroundColor: primaryColor }}
                  onClick={() => setShowCheckout(true)}
                >
                  Finalizar Pedido
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
