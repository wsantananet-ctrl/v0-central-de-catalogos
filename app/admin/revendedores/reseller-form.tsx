'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile, CatalogModel } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Loader2, Save, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function ResellerForm() {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState<CatalogModel[]>([])
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    whatsapp: '',
    instagram: '',
    catalog_model_id: '',
    catalog_name: '',
    slug: '',
  })
  const router = useRouter()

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

  useEffect(() => {
    if (formData.name) {
      setFormData(prev => ({
        ...prev,
        catalog_name: `Catálogo ${formData.name}`,
        slug: generateSlug(formData.name),
      }))
    }
  }, [formData.name])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!formData.catalog_model_id) {
      toast.error('Selecione um modelo de catálogo')
      return
    }

    if (formData.password.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres')
      return
    }

    setLoading(true)
    const supabase = createClient()

    // Check if slug is available
    const { data: existingCatalog } = await supabase
      .from('reseller_catalogs')
      .select('id')
      .eq('slug', formData.slug)
      .single()

    if (existingCatalog) {
      toast.error('Este slug já está em uso. Escolha outro nome.')
      setLoading(false)
      return
    }

    // Create the user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? 
          `${window.location.origin}/auth/callback`,
        data: {
          name: formData.name,
          role: 'reseller',
        },
      },
    })

    if (authError) {
      toast.error('Erro ao criar usuário', { description: authError.message })
      setLoading(false)
      return
    }

    if (!authData.user) {
      toast.error('Erro ao criar usuário')
      setLoading(false)
      return
    }

    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        name: formData.name,
        role: 'reseller',
        whatsapp: formData.whatsapp || null,
        instagram: formData.instagram || null,
      })

    if (profileError) {
      toast.error('Erro ao criar perfil', { description: profileError.message })
      setLoading(false)
      return
    }

    // Create catalog
    const { error: catalogError } = await supabase
      .from('reseller_catalogs')
      .insert({
        reseller_id: authData.user.id,
        catalog_model_id: formData.catalog_model_id,
        catalog_name: formData.catalog_name,
        slug: formData.slug,
        is_active: true,
      })

    if (catalogError) {
      toast.error('Erro ao criar catálogo', { description: catalogError.message })
      setLoading(false)
      return
    }

    toast.success('Revendedor criado com sucesso!', {
      description: 'O revendedor receberá um email para confirmar o cadastro.',
    })
    router.push('/admin/revendedores')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/revendedores">
          <Button type="button" variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Novo Revendedor</h1>
          <p className="text-muted-foreground mt-1">
            Cadastre um novo revendedor e seu catálogo
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Dados do Revendedor</CardTitle>
            <CardDescription>Informações de acesso e contato</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Maria Silva"
                required
                className="bg-input border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="maria@email.com"
                required
                className="bg-input border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha Inicial</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
                className="bg-input border-border"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp</Label>
                <Input
                  id="whatsapp"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="(11) 99999-9999"
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram</Label>
                <Input
                  id="instagram"
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  placeholder="@usuario"
                  className="bg-input border-border"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Catálogo</CardTitle>
            <CardDescription>Configurações do catálogo do revendedor</CardDescription>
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
              <Label htmlFor="catalog_name">Nome do Catálogo</Label>
              <Input
                id="catalog_name"
                value={formData.catalog_name}
                onChange={(e) => setFormData({ ...formData, catalog_name: e.target.value })}
                placeholder="Catálogo Maria"
                required
                className="bg-input border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">URL do Catálogo</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">/catalogo/</span>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: generateSlug(e.target.value) })}
                  placeholder="maria-silva"
                  required
                  className="bg-input border-border"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Este será o link público do catálogo
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Link href="/admin/revendedores">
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
              Criando...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Criar Revendedor
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
