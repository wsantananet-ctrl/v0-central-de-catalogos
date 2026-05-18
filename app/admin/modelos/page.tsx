import { createClient } from '@/lib/supabase/server'
import { CatalogModel } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { DeleteModelButton } from './delete-button'

async function getModels() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('catalog_models')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as CatalogModel[]
}

export default async function ModelsPage() {
  const models = await getModels()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Modelos de Catálogo</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os modelos base para catálogos de revendedores
          </p>
        </div>
        <Link href="/admin/modelos/novo">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Novo Modelo
          </Button>
        </Link>
      </div>

      {models.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhum modelo cadastrado ainda.
            </p>
            <Link href="/admin/modelos/novo" className="mt-4">
              <Button variant="outline">
                Criar primeiro modelo
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {models.map((model) => (
            <Card key={model.id} className="bg-card border-border overflow-hidden">
              {model.banner_url && (
                <div 
                  className="h-32 bg-cover bg-center"
                  style={{ backgroundImage: `url(${model.banner_url})` }}
                />
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-foreground">{model.name}</CardTitle>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      model.is_active
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {model.is_active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <div
                    className="w-6 h-6 rounded border border-border"
                    style={{ backgroundColor: model.theme_primary_color }}
                    title="Cor primária"
                  />
                  <div
                    className="w-6 h-6 rounded border border-border"
                    style={{ backgroundColor: model.theme_secondary_color }}
                    title="Cor secundária"
                  />
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/modelos/${model.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Pencil className="mr-2 h-4 w-4" />
                      Editar
                    </Button>
                  </Link>
                  <DeleteModelButton modelId={model.id} modelName={model.name} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
