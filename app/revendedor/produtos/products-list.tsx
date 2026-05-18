'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Product, ResellerProductSetting } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Package, Save, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'

interface ResellerProductsListProps {
  products: (Product & { category: { name: string } | null })[]
  settings: ResellerProductSetting[]
  catalogId: string
}

export function ResellerProductsList({ products, settings, catalogId }: ResellerProductsListProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [localSettings, setLocalSettings] = useState<Record<string, { customPrice: string; isHidden: boolean }>>(
    () => {
      const initial: Record<string, { customPrice: string; isHidden: boolean }> = {}
      products.forEach(product => {
        const setting = settings.find(s => s.product_id === product.id)
        initial[product.id] = {
          customPrice: setting?.custom_price?.toString() || '',
          isHidden: setting?.is_hidden || false,
        }
      })
      return initial
    }
  )
  const router = useRouter()

  async function handleSave(productId: string) {
    setLoading(productId)
    const supabase = createClient()
    const { customPrice, isHidden } = localSettings[productId]

    const existingSetting = settings.find(s => s.product_id === productId)

    if (existingSetting) {
      const { error } = await supabase
        .from('reseller_product_settings')
        .update({
          custom_price: customPrice ? parseFloat(customPrice) : null,
          is_hidden: isHidden,
        })
        .eq('id', existingSetting.id)

      if (error) {
        toast.error('Erro ao salvar', { description: error.message })
        setLoading(null)
        return
      }
    } else {
      const { error } = await supabase
        .from('reseller_product_settings')
        .insert({
          reseller_catalog_id: catalogId,
          product_id: productId,
          custom_price: customPrice ? parseFloat(customPrice) : null,
          is_hidden: isHidden,
        })

      if (error) {
        toast.error('Erro ao salvar', { description: error.message })
        setLoading(null)
        return
      }
    }

    toast.success('Configuração salva')
    router.refresh()
    setLoading(null)
  }

  if (products.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="py-12 text-center">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Nenhum produto disponível no modelo do seu catálogo.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const setting = localSettings[product.id]
        const isSaving = loading === product.id

        return (
          <Card key={product.id} className={`bg-card border-border ${setting.isHidden ? 'opacity-60' : ''}`}>
            <div className="relative aspect-square bg-secondary">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Package className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              {setting.isHidden && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-white font-medium text-sm">Oculto</span>
                </div>
              )}
            </div>
            <CardContent className="p-4 space-y-4">
              <div>
                <h3 className="font-semibold text-foreground line-clamp-1">
                  {product.name}
                </h3>
                {product.category && (
                  <p className="text-xs text-muted-foreground">
                    {product.category.name}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-1">
                  Sugerido: R$ {Number(product.suggested_price).toFixed(2).replace('.', ',')}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground">
                    Meu preço (deixe vazio para usar o sugerido)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={setting.customPrice}
                    onChange={(e) => setLocalSettings({
                      ...localSettings,
                      [product.id]: { ...setting, customPrice: e.target.value }
                    })}
                    placeholder={Number(product.suggested_price).toFixed(2)}
                    className="bg-input border-border mt-1"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs text-muted-foreground">
                    Ocultar produto
                  </label>
                  <Switch
                    checked={setting.isHidden}
                    onCheckedChange={(checked) => setLocalSettings({
                      ...localSettings,
                      [product.id]: { ...setting, isHidden: checked }
                    })}
                  />
                </div>

                <Button
                  size="sm"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => handleSave(product.id)}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Salvar
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
