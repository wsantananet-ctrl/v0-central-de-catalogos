'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDown, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { OrderStatus } from '@/lib/types'

interface UpdateOrderStatusProps {
  orderId: string
  currentStatus: OrderStatus
}

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: 'new', label: 'Novo' },
  { value: 'attended', label: 'Atendido' },
  { value: 'finished', label: 'Finalizado' },
]

export function UpdateOrderStatus({ orderId, currentStatus }: UpdateOrderStatusProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleUpdateStatus(newStatus: OrderStatus) {
    if (newStatus === currentStatus) return
    
    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (error) {
      toast.error('Erro ao atualizar status', { description: error.message })
      setLoading(false)
      return
    }

    toast.success('Status atualizado')
    router.refresh()
    setLoading(false)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Alterar
              <ChevronDown className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-card border-border">
        {statusOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleUpdateStatus(option.value)}
            className={option.value === currentStatus ? 'bg-secondary' : ''}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
