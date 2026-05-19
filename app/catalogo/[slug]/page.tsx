import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CatalogView } from './catalog-view'

interface CatalogPageProps {
  params: Promise<{ slug: string }>
}

async function getCatalogData(slug: string) {
  const supabase = await createClient()

  // Buscar catálogo pelo slug
  const { data: catalog } = await supabase
    .from('reseller_catalogs')
    .select(`
      *,
      profile:profiles(name, whatsapp, instagram, avatar_url),
      catalog_model:catalog_models(*)
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (!catalog) return null

  // Buscar categorias do modelo
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('catalog_model_id', catalog.catalog_model_id)
    .order('order_index', { ascending: true })

  // Buscar produtos ativos do modelo
  const { data: products } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(name)
    `)
    .eq('catalog_model_id', catalog.catalog_model_id)
    .eq('is_active', true)
    .order('order_index', { ascending: true })

  // Buscar configurações de preço do revendedor
  const { data: priceSettings } = await supabase
    .from('reseller_product_settings')
    .select('*')
    .eq('reseller_catalog_id', catalog.id)

  return {
    catalog,
    categories: categories || [],
    products: products || [],
    priceSettings: priceSettings || [],
  }
}

export async function generateMetadata({ params }: CatalogPageProps) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: catalog } = await supabase
    .from('reseller_catalogs')
    .select('catalog_name, profile:profiles(name)')
    .eq('slug', slug)
    .single()

  if (!catalog) {
    return { title: 'Catálogo não encontrado' }
  }

  return {
    title: `${catalog.catalog_name} - Amei Cosméticos`,
    description: `Catálogo de produtos ${catalog.catalog_name} por ${(catalog.profile as any)?.name}`,
  }
}

export default async function CatalogPage({ params }: CatalogPageProps) {
  const { slug } = await params
  const data = await getCatalogData(slug)

  if (!data) {
    notFound()
  }

  return (
    <CatalogView
      catalog={data.catalog}
      categories={data.categories}
      products={data.products}
      priceSettings={data.priceSettings}
    />
  )
}
