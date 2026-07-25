import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const empty = {
  classId: '',
  subjectId: '',
  title: '',
  description: '',
  dueDate: '',
}

export function HomeworkForm({ classes = [], subjects = [], onSubmit, submitting }) {
  const [form, setForm] = useState(empty)
  const [file, setFile] = useState(null)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await onSubmit(
      {
        classId: form.classId,
        subjectId: form.subjectId || null,
        title: form.title.trim(),
        description: form.description.trim(),
        dueDate: form.dueDate,
      },
      file
    )
    setForm(empty)
    setFile(null)
    e.target.reset?.()
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Envoyer un devoir</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Classe</Label>
              <Select
                value={form.classId}
                onValueChange={(v) => handleChange('classId', v)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une classe" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Matière (optionnel)</Label>
              <Select
                value={form.subjectId || undefined}
                onValueChange={(v) => handleChange('subjectId', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une matière" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hw-title">Titre</Label>
            <Input
              id="hw-title"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              placeholder="Ex. Exercices page 42"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hw-desc">Description / consignes</Label>
            <Textarea
              id="hw-desc"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
              placeholder="Décrivez le devoir. Sans fichier, cela sert de signal aux familles."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="hw-due">Date limite</Label>
              <Input
                id="hw-due"
                type="date"
                value={form.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hw-file">Fichier (optionnel)</Label>
              <Input
                id="hw-file"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <p className="text-xs text-muted-foreground">
                Sans fichier, un badge « Signal » informe parents et élèves.
              </p>
            </div>
          </div>

          <Button type="submit" disabled={submitting || !form.classId}>
            {submitting ? 'Envoi...' : 'Publier le devoir'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
