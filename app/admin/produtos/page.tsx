import { createClient } from '@/lib/supabase/server'
import { Product } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Package, Star } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { DeleteProductButton } from './delete-button'

async function getProducts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(name),
      catalog_model:catalog_models(name)
    `)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data as (Product & { category: { name: string } | null, catalog_model: { name: string } | null })[]
}

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Produtos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie todos os produtos do catálogo
          </p>
        </div>
        <Link href="/admin/produtos/novo">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Novo Produto
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhum produto cadastrado ainda.
            </p>
            <Link href="/admin/produtos/novo" className="mt-4">
              <Button variant="outline">
                Cadastrar primeiro produto
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card key={product.id} className="bg-card border-border overflow-hidden group">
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
                {product.is_featured && (
                  <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs flex items-center gap-1">
                    <Star className="h-3 w-3" fill="currentColor" />
                    Destaque
                  </div>
                )}
                {!product.is_active && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-medium">Inativo</span>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div>
                    <h3 className="font-semibold text-foreground line-clamp-1">
                      {product.name}
                    </h3>
                    {product.category && (
                      <p className="text-xs text-muted-foreground">
                        {product.category.name}
                      </p>
                    )}
                  </div>
                  <p className="text-lg font-bold text-primary">
                    R$ {Number(product.suggested_price).toFixed(2).replace('.', ',')}
                  </p>
                  <div className="flex gap-2 pt-2">
                    <Link href={`/admin/produtos/${product.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </Link>
                    <DeleteProductButton 
                      productId={product.id} 
                      productName={product.name} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
