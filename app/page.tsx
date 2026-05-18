import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <Image
        src="/logo-amei.png"
        alt="Amei Cosméticos"
        width={280}
        height={140}
        priority
        className="mb-12"
      />
      
      <h1 className="text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
        Central de Catálogos
      </h1>
      
      <p className="text-muted-foreground text-center max-w-md mb-8">
        Sistema de gestão de catálogos personalizados para revendedores Amei Cosméticos
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/auth/login">
          <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[200px]">
            Acessar Sistema
          </Button>
        </Link>
      </div>

      <p className="text-sm text-muted-foreground mt-12">
        Problemas para acessar? Entre em contato com o suporte.
      </p>
    </div>
  )
}
