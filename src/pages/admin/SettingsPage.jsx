import { useCallback, useEffect, useState } from 'react'
import { Plus, Save, School, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { academicConfigService } from '@/services/academicConfigService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const newPeriod = () => ({
  id: `P-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  label: '',
  start: '',
  end: '',
})

const newMention = () => ({ min: 0, label: '' })

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [config, setConfig] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await academicConfigService.getConfig()
    setConfig({
      ...data,
      periods: (data.periods || []).map((p) => ({ ...p })),
      mentions: (data.mentions || []).map((m) => ({ ...m })),
    })
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const update = (patch) => setConfig((c) => ({ ...c, ...patch }))

  const updatePeriod = (id, patch) => {
    setConfig((c) => ({
      ...c,
      periods: c.periods.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }

  const removePeriod = (id) => {
    setConfig((c) => ({ ...c, periods: c.periods.filter((p) => p.id !== id) }))
  }

  const addPeriod = () => {
    setConfig((c) => ({ ...c, periods: [...c.periods, newPeriod()] }))
  }

  const updateMention = (index, patch) => {
    setConfig((c) => ({
      ...c,
      mentions: c.mentions.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }))
  }

  const removeMention = (index) => {
    setConfig((c) => ({ ...c, mentions: c.mentions.filter((_, i) => i !== index) }))
  }

  const addMention = () => {
    setConfig((c) => ({ ...c, mentions: [...c.mentions, newMention()] }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const cleaned = {
        ...config,
        periods: config.periods.filter((p) => p.label && p.start && p.end),
        mentions: config.mentions
          .filter((m) => m.label !== '')
          .sort((a, b) => b.min - a.min),
      }
      await academicConfigService.saveConfig(cleaned)
      toast.success('Paramètres académiques enregistrés')
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!config) return <p className="text-muted-foreground">Configuration indisponible.</p>

  return (
    <div>
      <PageHeader
        title="Paramètres académiques"
        description="Configurez l'année scolaire et les semestres"
        actions={
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        }
      />

      <form onSubmit={handleSave} className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <School className="h-4 w-4 text-primary" /> Établissement
            </CardTitle>
            <CardDescription>Informations générales affichées sur les documents.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Nom de l'école</Label>
              <Input value={config.schoolName} onChange={(e) => update({ schoolName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Année scolaire</Label>
              <Input value={config.yearLabel} onChange={(e) => update({ yearLabel: e.target.value })} placeholder="ex : 2025–2026" />
            </div>
            <div className="space-y-2">
              <Label>Découpage de l'année</Label>
              <Select value={config.periodMode} onValueChange={(v) => update({ periodMode: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="semestre">Semestres</SelectItem>
                  <SelectItem value="trimestre">Trimestres</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">
                {config.periodMode === 'trimestre' ? 'Trimestres' : 'Semestres'}
              </CardTitle>
              <CardDescription>Définissez les périodes de l'année scolaire.</CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addPeriod}>
              <Plus className="h-4 w-4" /> Ajouter
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {config.periods.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucune période définie.</p>
            )}
            {config.periods.map((p, index) => (
              <div key={p.id} className="flex flex-wrap items-end gap-2 rounded-xl border border-border p-3">
                <div className="w-full space-y-2 sm:w-[180px]">
                  <Label>Libellé</Label>
                  <Input
                    value={p.label}
                    onChange={(e) => updatePeriod(p.id, { label: e.target.value })}
                    placeholder={`${config.periodMode === 'trimestre' ? 'Trimestre' : 'Semestre'} ${index + 1}`}
                  />
                </div>
                <div className="w-full space-y-2 sm:w-[160px]">
                  <Label>Début</Label>
                  <Input type="date" value={p.start} onChange={(e) => updatePeriod(p.id, { start: e.target.value })} />
                </div>
                <div className="w-full space-y-2 sm:w-[160px]">
                  <Label>Fin</Label>
                  <Input type="date" value={p.end} onChange={(e) => updatePeriod(p.id, { end: e.target.value })} />
                </div>
                <div className="pb-1.5">
                  <Button type="button" size="icon" variant="ghost" onClick={() => removePeriod(p.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Mentions</CardTitle>
              <CardDescription>Barèmes de mention appliqués aux bulletins.</CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addMention}>
              <Plus className="h-4 w-4" /> Ajouter
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {config.mentions.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucune mention définie.</p>
            )}
            {config.mentions.map((m, index) => (
              <div key={index} className="flex flex-wrap items-end gap-2 rounded-xl border border-border p-3">
                <div className="w-full space-y-2 sm:w-[160px]">
                  <Label>Seuil minimum</Label>
                  <Input
                    type="number"
                    min="0"
                    max="20"
                    value={m.min}
                    onChange={(e) => updateMention(index, { min: Number(e.target.value) })}
                  />
                </div>
                <div className="w-full space-y-2 sm:w-[220px]">
                  <Label>Libellé</Label>
                  <Input
                    value={m.label}
                    onChange={(e) => updateMention(index, { label: e.target.value })}
                    placeholder="ex : Très Bien"
                  />
                </div>
                <div className="pb-1.5">
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeMention(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
          </Button>
        </div>
      </form>
    </div>
  )
}
