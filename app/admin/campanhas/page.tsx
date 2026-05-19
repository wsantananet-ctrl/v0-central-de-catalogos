import { createClient } from '@/lib/supabase/server'
import { Campaign } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Megaphone, Calendar } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { DeleteCampaignButton } from './delete-button'

async function getCampaigns() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Campaign[]
}

export default async function CampaignsPage() {
  const campaigns = await getCampaigns()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Campanhas</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie campanhas promocionais do catálogo
          </p>
        </div>
        <Link href="/admin/campanhas/nova">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Nova Campanha
          </Button>
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Nenhuma campanha cadastrada ainda.
            </p>
            <Link href="/admin/campanhas/nova" className="mt-4">
              <Button variant="outline">
                Criar primeira campanha
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => {
            const now = new Date()
            const start = new Date(campaign.start_date)
            const end = new Date(campaign.end_date)
            const isOngoing = campaign.is_active && now >= start && now <= end
            const isExpired = now > end
            const isUpcoming = now < start

            return (
              <Card key={campaign.id} className="bg-card border-border overflow-hidden group">
                <div className="relative h-40 bg-secondary">
                  {campaign.banner_url ? (
                    <Image
                      src={campaign.banner_url}
                      alt={campaign.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Megaphone className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      !campaign.is_active
                        ? 'bg-muted text-muted-foreground'
                        : isOngoing
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : isExpired
                            ? 'bg-red-500/20 text-red-500'
                            : 'bg-blue-500/20 text-blue-500'
                    }`}>
                      {!campaign.is_active
                        ? 'Inativa'
                        : isOngoing
                          ? 'Ativa'
                          : isExpired
                            ? 'Encerrada'
                            : 'Programada'
                      }
                    </span>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground line-clamp-1">
                      {campaign.name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(campaign.start_date).toLocaleDateString('pt-BR')}
                        {' — '}
                        {new Date(campaign.end_date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Link href={`/admin/campanhas/${campaign.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </Button>
                      </Link>
                      <DeleteCampaignButton
                        campaignId={campaign.id}
                        campaignName={campaign.name}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
