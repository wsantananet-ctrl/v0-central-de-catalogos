import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CategoryForm } from '../category-form'
import { Category } from '@/lib/types'

interface EditCategoryPageProps {
  params: Promise<{ id: string }>
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: category, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !category) {
    notFound()
  }

  return <CategoryForm category={category as Category} />
}
