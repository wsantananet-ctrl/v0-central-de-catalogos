import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CampaignForm } from '../campaign-form'

interface EditCampaignPageProps {
  params: Promise<{ id: string }>
}

export default async function EditCampaignPage({ params }: EditCampaignPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', id)
    .single()

  if (!campaign) {
    notFound()
  }

  // Buscar produtos associados à campanha
  const { data: campaignProducts } = await supabase
    .from('campaign_products')
    .select('product_id')
    .eq('campaign_id', id)

  const campaignProductIds = campaignProducts?.map(cp => cp.product_id) || []

  return (
    <CampaignForm
      campaign={campaign}
      campaignProductIds={campaignProductIds}
    />
  )
}
