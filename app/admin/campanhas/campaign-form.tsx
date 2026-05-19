'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Campaign, Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2, Save, Package } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'

interface CampaignFormProps {
  campaign?: Campaign
  campaignProductIds?: string[]
}

export function CampaignForm({ campaign, campaignProductIds = [] }: CampaignFormProps) {
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProducts, setSelectedProducts] = useState<string[]>(campaignProductIds)
  const [formData, setFormData] = useState({
    name: campaign?.name || '',
    banner_url: campaign?.banner_url || '',
    start_date: campaign?.start_date
      ? new Date(campaign.start_date).toISOString().slice(0, 16)
      : '',
    end_date: campaign?.end_date
      ? new Date(campaign.end_date).toISOString().slice(0, 16)
      : '',
    is_active: campaign?.is_active ?? true,
  })
  const router = useRouter()
  const isEditing = !!campaign

  useEffect(() => {
    async function fetchProducts() {
      const supabase = createClient()
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('name')
      setProducts(data || [])
    }
    fetchProducts()
  }, [])

  function toggleProduct(productId: string) {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!formData.start_date || !formData.end_date) {
      toast.error('Informe as datas de início e fim')
      return
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      toast.error('A data de fim deve ser posterior à data de início')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const dataToSave = {
      name: formData.name,
      banner_url: formData.banner_url || null,
      start_date: new Date(formData.start_date).toISOString(),
      end_date: new Date(formData.end_date).toISOString(),
      is_active: formData.is_active,
    }

    let campaignId = campaign?.id

    if (isEditing) {
      const { error } = await supabase
        .from('campaigns')
        .update(dataToSave)
        .eq('id', campaign.id)

      if (error) {
        toast.error('Erro ao atualizar campanha', { description: error.message })
        setLoading(false)
        return
      }
    } else {
      const { data, error } = await supabase
        .from('campaigns')
        .insert(dataToSave)
        .select('id')
        .single()

      if (error) {
        toast.error('Erro ao criar campanha', { description: error.message })
        setLoading(false)
        return
      }

      campaignId = data.id
    }

    // Atualizar produtos da campanha
    if (campaignId) {
      // Remover associações existentes
      await supabase
        .from('campaign_products')
        .delete()
        .eq('campaign_id', campaignId)

      // Inserir novas associações
      if (selectedProducts.length > 0) {
        const campaignProducts = selectedProducts.map(productId => ({
          campaign_id: campaignId!,
          product_id: productId,
        }))

        await supabase
          .from('campaign_products')
          .insert(campaignProducts)
      }
    }

    toast.success(isEditing ? 'Campanha atualizada com sucesso' : 'Campanha criada com sucesso')
    router.push('/admin/campanhas')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/campanhas">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEditing ? 'Editar Campanha' : 'Nova Campanha'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Atualize as informações da campanha' : 'Preencha os dados da nova campanha'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Campanha</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Promoção de Verão"
                  required
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner_url">URL do Banner</Label>
                <Input
                  id="banner_url"
                  type="url"
                  value={formData.banner_url}
                  onChange={(e) => setFormData({ ...formData, banner_url: e.target.value })}
                  placeholder="https://..."
                  className="bg-input border-border"
                />
                {formData.banner_url && (
                  <div
                    className="h-32 rounded-lg bg-cover bg-center mt-2"
                    style={{ backgroundImage: `url(${formData.banner_url})` }}
                  />
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Data de Início</Label>
                  <Input
                    id="start_date"
                    type="datetime-local"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    className="bg-input border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">Data de Fim</Label>
                  <Input
                    id="end_date"
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                    className="bg-input border-border"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="is_active">Campanha Ativa</Label>
                  <p className="text-xs text-muted-foreground">
                    Campanhas inativas não são exibidas
                  </p>
                </div>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">
              Produtos da Campanha ({selectedProducts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhum produto ativo cadastrado
              </p>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {products.map(product => (
                  <label
                    key={product.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={selectedProducts.includes(product.id)}
                      onCheckedChange={() => toggleProduct(product.id)}
                    />
                    {product.image_url ? (
                      <div className="relative w-10 h-10 rounded overflow-hidden bg-secondary shrink-0">
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center shrink-0">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-primary">
                        R$ {Number(product.suggested_price).toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Link href="/admin/campanhas">
          <Button type="button" variant="outline">
            Cancelar
          </Button>
        </Link>
        <Button
          type="submit"
          disabled={loading}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {isEditing ? 'Atualizar Campanha' : 'Criar Campanha'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
