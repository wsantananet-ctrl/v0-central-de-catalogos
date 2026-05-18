import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ModelForm } from '../model-form'
import { CatalogModel } from '@/lib/types'

interface EditModelPageProps {
  params: Promise<{ id: string }>
}

export default async function EditModelPage({ params }: EditModelPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: model, error } = await supabase
    .from('catalog_models')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !model) {
    notFound()
  }

  return <ModelForm model={model as CatalogModel} />
}
