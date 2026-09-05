import { useCallback, useEffect, useState } from 'react'
import { KeyRound, Plus, Shield, Trash2, UserCog } from 'lucide-react'
import { toast } from 'sonner'
import { userService } from '@/services/userService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getInitials } from '@/utils/format'
import { ROLE_LABELS, ROLES } from '@/utils/constants'

const roleBadgeVariant = (role) => {
  if (role === ROLES.SUPER_ADMIN) return 'danger'
  if (role === ROLES.ADMIN) return 'secondary'
  return 'outline'
}

export default function AdminUsersPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [createOpen, setCreateOpen] = useState(false)
  const [resetTarget, setResetTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [tempPassword, setTempPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', role: ROLES.ADMIN, password: '' })

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const items = await userService.getAll()
      setUsers(items)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await userService.createAccount({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        role: form.role,
        password: form.password || '123456',
        mustChangePassword: Boolean(form.password),
      })
      toast.success('Compte créé')
      setCreateOpen(false)
      setForm({ firstName: '', lastName: '', email: '', role: ROLES.ADMIN, password: '' })
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleRoleChange = async (userId, role) => {
    try {
      await userService.updateAccount(userId, { role })
      toast.success(`Rôle mis à jour (${ROLE_LABELS[role]})`)
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleResetPassword = async () => {
    if (!resetTarget) return
    setBusy(true)
    try {
      const result = await userService.resetAccountPassword(resetTarget.id)
      setTempPassword(result.tempPassword)
      toast.success('Mot de passe temporaire généré et envoyé')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await userService.removeAccount(deleteTarget.id)
      toast.success('Compte supprimé')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Comptes & rôles"
        description="Gestion des comptes utilisateurs — réservé au Super Admin"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nouveau compte
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={u.avatar} />
                          <AvatarFallback>{getInitials(u.firstName, u.lastName)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={roleBadgeVariant(u.role)}>{ROLE_LABELS[u.role]}</Badge>
                        {u.role === ROLES.SUPER_ADMIN || u.role === ROLES.ADMIN ? (
                          <Select
                            value={u.role}
                            onValueChange={(v) => handleRoleChange(u.id, v)}
                          >
                            <SelectTrigger className="h-7 w-full sm:w-[120px] text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ROLES.SUPER_ADMIN}>Super Admin</SelectItem>
                              <SelectItem value={ROLES.ADMIN}>Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className="text-xs text-muted-foreground">(lié à un profil)</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1"
                          onClick={() => setResetTarget(u)}
                        >
                          <KeyRound className="h-4 w-4" /> Réinitialiser
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-destructive"
                          disabled={u.role === ROLES.SUPER_ADMIN}
                          onClick={() => setDeleteTarget(u)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-primary" /> Nouveau compte
            </DialogTitle>
            <DialogDescription>
              Créez un compte administrateur ou enseignant. Si un mot de passe est fourni,
              son changement sera exigé à la première connexion.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Prénom</Label>
                <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Rôle</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ROLES.SUPER_ADMIN}>Super Admin</SelectItem>
                    <SelectItem value={ROLES.ADMIN}>Admin</SelectItem>
                    <SelectItem value={ROLES.TEACHER}>Enseignant</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mot de passe (optionnel)</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="123456" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Création...' : 'Créer le compte'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resetTarget)} onOpenChange={(o) => !o && setResetTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" /> Réinitialiser le mot de passe
            </DialogTitle>
            <DialogDescription>
              Un mot de passe temporaire sera généré pour {resetTarget?.name} et envoyé par email
              (journal des communications). Son changement sera exigé à la prochaine connexion.
            </DialogDescription>
          </DialogHeader>
          {tempPassword && (
            <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-center">
              <p className="mb-1 text-xs text-muted-foreground">Mot de passe temporaire (démo)</p>
              <p className="font-mono text-2xl font-bold tracking-widest text-primary">{tempPassword}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setResetTarget(null); setTempPassword('') }}>
              Fermer
            </Button>
            {!tempPassword && (
              <Button onClick={handleResetPassword} disabled={busy}>
                <Shield className="h-4 w-4" /> {busy ? 'Génération...' : 'Générer'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Supprimer ce compte ?"
        description={`${deleteTarget?.name} perdra l'accès à la plateforme.`}
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        loading={busy}
      />
    </div>
  )
}