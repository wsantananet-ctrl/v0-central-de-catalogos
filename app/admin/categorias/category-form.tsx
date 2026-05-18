'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Category, CatalogModel } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface CategoryFormProps {
  category?: Category
}

export function CategoryForm({ category }: CategoryFormProps) {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState<CatalogModel[]>([])
  const [formData, setFormData] = useState({
    name: category?.name || '',
    catalog_model_id: category?.catalog_model_id || '',
    order_index: category?.order_index || 0,
  })
  const router = useRouter()
  const isEditing = !!category

  useEffect(() => {
    async function fetchModels() {
      const supabase = createClient()
      const { data } = await supabase
        .from('catalog_models')
        .select('*')
        .eq('is_active', true)
        .order('name')
      setModels(data || [])
    }
    fetchModels()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!formData.catalog_model_id) {
      toast.error('Selecione um modelo de catálogo')
      return
    }

    setLoading(true)
    const supabase = createClient()

    if (isEditing) {
      const { error } = await supabase
        .from('categories')
        .update(formData)
        .eq('id', category.id)

      if (error) {
        toast.error('Erro ao atualizar categoria', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Categoria atualizada com sucesso')
    } else {
      const { error } = await supabase
        .from('categories')
        .insert(formData)

      if (error) {
        toast.error('Erro ao criar categoria', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Categoria criada com sucesso')
    }

    router.push('/admin/categorias')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/categorias">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEditing ? 'Editar Categoria' : 'Nova Categoria'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Atualize as informações da categoria' : 'Preencha os dados da nova categoria'}
          </p>
        </div>
      </div>

      <Card className="bg-card border-border max-w-xl">
        <CardHeader>
          <CardTitle className="text-foreground">Informações da Categoria</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="catalog_model_id">Modelo de Catálogo</Label>
            <Select
              value={formData.catalog_model_id}
              onValueChange={(value) => setFormData({ ...formData, catalog_model_id: value })}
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
            <Label htmlFor="name">Nome da Categoria</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Perfumes"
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
            <p className="text-xs text-muted-foreground">
              Categorias com menor número aparecem primeiro
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Link href="/admin/categorias">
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
              {isEditing ? 'Atualizar Categoria' : 'Criar Categoria'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
