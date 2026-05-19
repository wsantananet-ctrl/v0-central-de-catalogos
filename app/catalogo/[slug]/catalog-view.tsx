'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import { Product, Category, ResellerCatalog, ResellerProductSetting, CatalogModel, Profile } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Plus, Minus, Star, Search, Instagram, Phone } from 'lucide-react'
import { CartDrawer } from './cart-drawer'

interface CartItem {
  product: Product
  quantity: number
  price: number
}

interface CatalogViewProps {
  catalog: ResellerCatalog & {
    profile: Profile
    catalog_model: CatalogModel
  }
  categories: Category[]
  products: (Product & { category: { name: string } | null })[]
  priceSettings: ResellerProductSetting[]
}

export function CatalogView({ catalog, categories, products, priceSettings }: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)

  const model = catalog.catalog_model
  const reseller = catalog.profile

  // Calcular preços customizados
  const getProductPrice = (product: Product): number => {
    const setting = priceSettings.find(s => s.product_id === product.id)
    if (setting?.custom_price !== null && setting?.custom_price !== undefined) {
      return setting.custom_price
    }
    return product.suggested_price
  }

  // Filtrar produtos ocultos pelo revendedor
  const visibleProducts = useMemo(() => {
    const hiddenIds = priceSettings
      .filter(s => s.is_hidden)
      .map(s => s.product_id)

    return products.filter(p => !hiddenIds.includes(p.id))
  }, [products, priceSettings])

  // Filtrar por categoria e busca
  const filteredProducts = useMemo(() => {
    return visibleProducts.filter(product => {
      const matchCategory = !selectedCategory || product.category_id === selectedCategory
      const matchSearch = !searchQuery ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCategory && matchSearch
    })
  }, [visibleProducts, selectedCategory, searchQuery])

  // Produtos em destaque
  const featuredProducts = visibleProducts.filter(p => p.is_featured)

  // Cart functions
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id)
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { product, quantity: 1, price: getProductPrice(product) }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === productId)
      if (existing && existing.quantity > 1) {
        return prev.map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      }
      return prev.filter(item => item.product.id !== productId)
    })
  }

  const clearCart = () => setCart([])

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const getCartQuantity = (productId: string) => {
    return cart.find(item => item.product.id === productId)?.quantity || 0
  }

  const bannerUrl = catalog.custom_banner_url || model?.banner_url
  const logoUrl = catalog.custom_logo_url || model?.logo_url
  const primaryColor = model?.theme_primary_color || '#D4AF37'
  const secondaryColor = model?.theme_secondary_color || '#000000'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header / Banner */}
      <header
        className="relative"
        style={{ backgroundColor: secondaryColor }}
      >
        {bannerUrl ? (
          <div className="relative h-48 sm:h-64">
            <Image
              src={bannerUrl}
              alt={catalog.catalog_name}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>
        ) : (
          <div className="h-32 sm:h-48" />
        )}

        <div className="absolute bottom-0 left-0 right-0 transform translate-y-1/2 flex justify-center">
          {logoUrl ? (
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-xl bg-white">
              <Image src={logoUrl} alt="Logo" fill className="object-cover" />
            </div>
          ) : (
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-white text-2xl font-bold"
              style={{ backgroundColor: primaryColor }}
            >
              {catalog.catalog_name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </header>

      {/* Store Info */}
      <div className="text-center pt-16 pb-6 px-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {catalog.catalog_name}
        </h1>
        <p className="text-gray-500 mt-1">por {reseller?.name}</p>
        <div className="flex justify-center gap-3 mt-3">
          {reseller?.whatsapp && (
            <a
              href={`https://wa.me/55${reseller.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700"
            >
              <Phone className="h-4 w-4" />
              WhatsApp
            </a>
          )}
          {reseller?.instagram && (
            <a
              href={`https://instagram.com/${reseller.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-pink-600 hover:text-pink-700"
            >
              <Instagram className="h-4 w-4" />
              Instagram
            </a>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="max-w-5xl mx-auto px-4 pb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar produtos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
          />
        </div>
      </div>

      {/* Categories Filter */}
      {categories.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 pb-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory
                  ? 'text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
              style={!selectedCategory ? { backgroundColor: primaryColor } : {}}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
                style={selectedCategory === cat.id ? { backgroundColor: primaryColor } : {}}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Featured Products */}
      {!selectedCategory && !searchQuery && featuredProducts.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 pb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="h-5 w-5" style={{ color: primaryColor }} fill={primaryColor} />
            Destaques
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {featuredProducts.map(product => {
              const price = getProductPrice(product)
              const qty = getCartQuantity(product.id)

              return (
                <Card key={product.id} className="overflow-hidden border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-square bg-gray-100">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-300">
                        <ShoppingCart className="h-12 w-12" />
                      </div>
                    )}
                    <div
                      className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white flex items-center gap-1"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <Star className="h-3 w-3" fill="white" />
                      Destaque
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{product.name}</h3>
                    <p className="text-lg font-bold mt-1" style={{ color: primaryColor }}>
                      R$ {price.toFixed(2).replace('.', ',')}
                    </p>
                    <div className="mt-2">
                      {qty > 0 ? (
                        <div className="flex items-center justify-between gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="font-semibold text-gray-900">{qty}</span>
                          <Button
                            size="icon"
                            className="h-8 w-8 shrink-0 text-white"
                            style={{ backgroundColor: primaryColor }}
                            onClick={() => addToCart(product)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          className="w-full text-white text-sm"
                          style={{ backgroundColor: primaryColor }}
                          onClick={() => addToCart(product)}
                        >
                          <Plus className="mr-1 h-4 w-4" />
                          Adicionar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* All Products */}
      <div className="max-w-5xl mx-auto px-4 pb-32">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {selectedCategory
            ? categories.find(c => c.id === selectedCategory)?.name || 'Produtos'
            : 'Todos os Produtos'
          }
          <span className="text-sm font-normal text-gray-400 ml-2">
            ({filteredProducts.length})
          </span>
        </h2>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Nenhum produto encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredProducts.map(product => {
              const price = getProductPrice(product)
              const qty = getCartQuantity(product.id)

              return (
                <Card key={product.id} className="overflow-hidden border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-square bg-gray-100">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-300">
                        <ShoppingCart className="h-12 w-12" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <p className="text-[11px] text-gray-400 mb-0.5">{product.category?.name}</p>
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{product.name}</h3>
                    <p className="text-lg font-bold mt-1" style={{ color: primaryColor }}>
                      R$ {price.toFixed(2).replace('.', ',')}
                    </p>
                    <div className="mt-2">
                      {qty > 0 ? (
                        <div className="flex items-center justify-between gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="font-semibold text-gray-900">{qty}</span>
                          <Button
                            size="icon"
                            className="h-8 w-8 shrink-0 text-white"
                            style={{ backgroundColor: primaryColor }}
                            onClick={() => addToCart(product)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          className="w-full text-white text-sm"
                          style={{ backgroundColor: primaryColor }}
                          onClick={() => addToCart(product)}
                        >
                          <Plus className="mr-1 h-4 w-4" />
                          Adicionar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-40 max-w-lg mx-auto">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full flex items-center justify-between px-6 py-4 rounded-2xl shadow-2xl text-white font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
            style={{ backgroundColor: primaryColor }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart className="h-6 w-6" />
                <span className="absolute -top-2 -right-2 bg-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ color: primaryColor }}
                >
                  {cartItemCount}
                </span>
              </div>
              <span>Ver Carrinho</span>
            </div>
            <span className="text-lg font-bold">
              R$ {cartTotal.toFixed(2).replace('.', ',')}
            </span>
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        primaryColor={primaryColor}
        catalogId={catalog.id}
        resellerWhatsapp={reseller?.whatsapp || ''}
        resellerName={reseller?.name || ''}
        onAddItem={addToCart}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
      />
    </div>
  )
}
