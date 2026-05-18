import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ResellerProductsList } from './products-list'

async function getResellerProducts() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Get reseller's catalog
  const { data: catalog } = await supabase
    .from('reseller_catalogs')
    .select(`
      *,
      catalog_model:catalog_models(id, name)
    `)
    .eq('reseller_id', user.id)
    .single()

  if (!catalog || !catalog.catalog_model_id) {
    return { catalog: null, products: [], settings: [] }
  }

  // Get products from the catalog model
  const { data: products } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(name)
    `)
    .eq('catalog_model_id', catalog.catalog_model_id)
    .eq('is_active', true)
    .order('order_index')

  // Get reseller's custom settings
  const { data: settings } = await supabase
    .from('reseller_product_settings')
    .select('*')
    .eq('reseller_catalog_id', catalog.id)

  return {
    catalog,
    products: products || [],
    settings: settings || [],
  }
}

export default async function ResellerProductsPage() {
  const { catalog, products, settings } = await getResellerProducts()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Meus Produtos</h1>
        <p className="text-muted-foreground mt-1">
          Personalize os preços e visibilidade dos produtos no seu catálogo
        </p>
      </div>

      {!catalog ? (
        <div className="text-center py-12 text-muted-foreground">
          Você ainda não tem um catálogo configurado. Entre em contato com o administrador.
        </div>
      ) : (
        <ResellerProductsList 
          products={products} 
          settings={settings}
          catalogId={catalog.id}
        />
      )}
    </div>
  )
}
