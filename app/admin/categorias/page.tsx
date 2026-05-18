import { createClient } from '@/lib/supabase/server'
import { Category, CatalogModel } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react'
import Link from 'next/link'
import { DeleteCategoryButton } from './delete-button'

async function getCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select(`
      *,
      catalog_model:catalog_models(name)
    `)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data as (Category & { catalog_model: { name: string } | null })[]
}

async function getModels() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('catalog_models')
    .select('id, name')
    .eq('is_active', true)
    .order('name')
  return data as CatalogModel[] || []
}

export default async function CategoriesPage() {
  const [categories, models] = await Promise.all([getCategories(), getModels()])

  // Group categories by model
  const categoriesByModel = categories.reduce((acc, cat) => {
    const modelName = cat.catalog_model?.name || 'Sem modelo'
    if (!acc[modelName]) acc[modelName] = []
    acc[modelName].push(cat)
    return acc
  }, {} as Record<string, typeof categories>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Categorias</h1>
          <p className="text-muted-foreground mt-1">
            Organize os produtos em categorias por modelo de catálogo
          </p>
        </div>
        <Link href="/admin/categorias/nova">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Nova Categoria
          </Button>
        </Link>
      </div>

      {categories.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderTree className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhuma categoria cadastrada ainda.
            </p>
            {models.length === 0 ? (
              <p className="text-sm text-muted-foreground mt-2">
                Você precisa criar um modelo de catálogo antes.
              </p>
            ) : (
              <Link href="/admin/categorias/nova" className="mt-4">
                <Button variant="outline">
                  Criar primeira categoria
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(categoriesByModel).map(([modelName, cats]) => (
            <Card key={modelName} className="bg-card border-border">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">{modelName}</h2>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  {cats.map((category, index) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground text-sm w-6">
                          #{index + 1}
                        </span>
                        <span className="font-medium text-foreground">
                          {category.name}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/admin/categorias/${category.id}`}>
                          <Button variant="ghost" size="sm">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <DeleteCategoryButton 
                          categoryId={category.id} 
                          categoryName={category.name} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
