'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CatalogModel } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface ModelFormProps {
  model?: CatalogModel
}

export function ModelForm({ model }: ModelFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: model?.name || '',
    banner_url: model?.banner_url || '',
    logo_url: model?.logo_url || '',
    theme_primary_color: model?.theme_primary_color || '#D4AF37',
    theme_secondary_color: model?.theme_secondary_color || '#000000',
    is_active: model?.is_active ?? true,
  })
  const router = useRouter()
  const isEditing = !!model

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()

    if (isEditing) {
      const { error } = await supabase
        .from('catalog_models')
        .update(formData)
        .eq('id', model.id)

      if (error) {
        toast.error('Erro ao atualizar modelo', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Modelo atualizado com sucesso')
    } else {
      const { error } = await supabase
        .from('catalog_models')
        .insert(formData)

      if (error) {
        toast.error('Erro ao criar modelo', { description: error.message })
        setLoading(false)
        return
      }

      toast.success('Modelo criado com sucesso')
    }

    router.push('/admin/modelos')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/modelos">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEditing ? 'Editar Modelo' : 'Novo Modelo'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Atualize as informações do modelo' : 'Preencha os dados do novo modelo'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Modelo</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Catálogo Premium"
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

            <div className="space-y-2">
              <Label htmlFor="logo_url">URL do Logo</Label>
              <Input
                id="logo_url"
                type="url"
                value={formData.logo_url}
                onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                placeholder="https://..."
                className="bg-input border-border"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="is_active">Modelo Ativo</Label>
                <p className="text-sm text-muted-foreground">
                  Modelos inativos não ficam disponíveis para novos catálogos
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

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Tema de Cores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="theme_primary_color">Cor Primária</Label>
              <div className="flex gap-2">
                <Input
                  id="theme_primary_color"
                  type="color"
                  value={formData.theme_primary_color}
                  onChange={(e) => setFormData({ ...formData, theme_primary_color: e.target.value })}
                  className="w-16 h-10 p-1 bg-input border-border"
                />
                <Input
                  value={formData.theme_primary_color}
                  onChange={(e) => setFormData({ ...formData, theme_primary_color: e.target.value })}
                  placeholder="#D4AF37"
                  className="flex-1 bg-input border-border"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="theme_secondary_color">Cor Secundária</Label>
              <div className="flex gap-2">
                <Input
                  id="theme_secondary_color"
                  type="color"
                  value={formData.theme_secondary_color}
                  onChange={(e) => setFormData({ ...formData, theme_secondary_color: e.target.value })}
                  className="w-16 h-10 p-1 bg-input border-border"
                />
                <Input
                  value={formData.theme_secondary_color}
                  onChange={(e) => setFormData({ ...formData, theme_secondary_color: e.target.value })}
                  placeholder="#000000"
                  className="flex-1 bg-input border-border"
                />
              </div>
            </div>

            <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: formData.theme_secondary_color }}>
              <p className="text-center font-medium" style={{ color: formData.theme_primary_color }}>
                Visualização do tema
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Link href="/admin/modelos">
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
              {isEditing ? 'Atualizar Modelo' : 'Criar Modelo'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
