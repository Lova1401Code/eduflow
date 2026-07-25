import { Link } from 'react-router-dom'
import { Construction } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function PortalSoonPage({ role = 'Parent' }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4 py-20">
      <Card className="w-full border-0 text-center shadow-sm">
        <CardContent className="p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
            <Construction className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">Portail {role}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Cet espace sera bientôt disponible. En attendant, les familles peuvent nous contacter
            ou consulter les ressources en ligne.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/contact">Nous contacter</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/login">Connexion staff</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
