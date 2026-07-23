import { useCallback, useEffect, useState } from 'react'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function TeacherClassesPage() {
  const { user } = useAuth()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [room, setRoom] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const teacherId = user?.teacherId
    if (!teacherId) {
      setClasses([])
      setLoading(false)
      return
    }
    const data = await classService.getByTeacherId(teacherId)
    setClasses(data)
    setLoading(false)
  }, [user])

  useEffect(() => { load() }, [load])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      await classService.updateRoom(editing.id, room)
      toast.success('Salle mise à jour')
      setEditing(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const columns = [
    { key: 'name', header: 'Classe' },
    { key: 'level', header: 'Niveau' },
    { key: 'studentCount', header: 'Élèves' },
    { key: 'room', header: 'Salle' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          size="icon"
          variant="ghost"
          onClick={() => {
            setEditing(row)
            setRoom(row.room)
          }}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Mes classes" description="Classes dont vous êtes responsable" />
      <DataTable columns={columns} data={classes} total={classes.length} />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la salle — {editing?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Salle</Label>
              <Input value={room} onChange={(e) => setRoom(e.target.value)} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
