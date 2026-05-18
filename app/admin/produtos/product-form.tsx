'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Product, CatalogModel, Category } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Loader2, Save, Package } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'

interface ProductFormProps {
  product?: Product
}

export function ProductForm({ product }: ProductFormProps) {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState<CatalogModel[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    image_url: product?.image_url || '',
    suggested_price: product?.suggested_price?.toString() || '',
    catalog_model_id: product?.catalog_model_id || '',
    category_id: product?.category_id || '',
    is_featured: product?.is_featured ?? false,
    is_active: product?.is_active ?? true,
    order_index: product?.order_index || 0,
  })
  const router = useRouter()
  const isEditing = !!product

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      const { data: modelsData } = await supabase
        .from('catalog_models')
        .select('*')
        .eq('is_active', true)
        .order('name')
      setModels(modelsData || [])
    }
    fetchData()
  }, [])

  useEffect(() => {
    async function fetchCategories() {
      if (!formData.catalog_model_id) {
        setCategories([])
        return
      }
      const supabase = createClient()
      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('catalog_model_id', formData.catalog_model_id)
        .order('order_index')
      setCategories(data || [])
    }
    fetchCategories()
  }, [formData.catalog_model_id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!formData.catalog_model_id) {
      toast.error('Selecione um modelo de catálogo')
      return
    }

    if (!formData.suggested_price || parseFloat(formData.suggested_price) <= 0) {
      toast.error('Informe um preço válido')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const dataToSave = {
      ...formData,
      suggested_price: parseFloat(formData.suggested_price),
      category_id: formData.category_id || null,
    }

    if (isEditing) {
      const { error } = await supabase
        .from('products')
        .update(dataToSave)
        .eq('id', product.id)

      if (error) {
        toast.error('Erro ao atualizar produto', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Produto atualizado com sucesso')
    } else {
      const { error } = await supabase
        .from('products')
        .insert(dataToSave)

      if (error) {
        toast.error('Erro ao criar produto', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Produto criado com sucesso')
    }

    router.push('/admin/produtos')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/produtos">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEditing ? 'Editar Produto' : 'Novo Produto'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Atualize as informações do produto' : 'Preencha os dados do novo produto'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="catalog_model_id">Modelo de Catálogo</Label>
                  <Select
                    value={formData.catalog_model_id}
                    onValueChange={(value) => setFormData({ ...formData, catalog_model_id: value, category_id: '' })}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Selecione um modelo" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {models.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category_id">Categoria</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                    disabled={!formData.catalog_model_id}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder={formData.catalog_model_id ? 'Selecione uma categoria' : 'Selecione o modelo primeiro'} />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nome do Produto</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Perfume Elegance 100ml"
                  required
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição detalhada do produto..."
                  rows={4}
                  className="bg-input border-border"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="suggested_price">Preço Sugerido (R$)</Label>
                  <Input
                    id="suggested_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.suggested_price}
                    onChange={(e) => setFormData({ ...formData, suggested_price: e.target.value })}
                    placeholder="0,00"
                    required
                    className="bg-input border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="order_index">Ordem de Exibição</Label>
                  <Input
                    id="order_index"
                    type="number"
                    min="0"
                    value={formData.order_index}
                    onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 })}
                    className="bg-input border-border"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Imagem do Produto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="image_url">URL da Imagem</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://..."
                  className="bg-input border-border"
                />
              </div>
              {formData.image_url && (
                <div className="relative aspect-square max-w-xs rounded-lg overflow-hidden bg-secondary">
                  <Image
                    src={formData.image_url}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Configurações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="is_active">Produto Ativo</Label>
                  <p className="text-xs text-muted-foreground">
                    Produtos inativos não aparecem no catálogo
                  </p>
                </div>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="is_featured">Produto em Destaque</Label>
                  <p className="text-xs text-muted-foreground">
                    Aparece em posição de destaque
                  </p>
                </div>
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="relative aspect-square bg-secondary">
                  {formData.image_url ? (
                    <Image
                      src={formData.image_url}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Package className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-medium text-foreground line-clamp-1">
                    {formData.name || 'Nome do produto'}
                  </p>
                  <p className="text-lg font-bold text-primary mt-1">
                    R$ {formData.suggested_price ? parseFloat(formData.suggested_price).toFixed(2).replace('.', ',') : '0,00'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <Link href="/admin/produtos">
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
              {isEditing ? 'Atualizar Produto' : 'Criar Produto'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
