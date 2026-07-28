import { useEffect, useMemo, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

/**
 * contacts: [{ userId, name, children: [{ studentId, studentName, className }] }]
 * mode: 'parent' | 'student' | 'teacher'
 */
export function NewConversationDialog({
  open,
  onOpenChange,
  contacts = [],
  onCreate,
  mode = 'parent',
}) {
  const [contactUserId, setContactUserId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [subject, setSubject] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isTeacherMode = mode === 'teacher'
  const showStudentPicker = mode === 'parent' || isTeacherMode

  const contactLabel = isTeacherMode ? 'Parent' : 'Enseignant'
  const contactPlaceholder = isTeacherMode ? 'Choisir un parent' : 'Choisir un enseignant'

  const selectedContact = useMemo(
    () => contacts.find((c) => c.userId === contactUserId),
    [contacts, contactUserId]
  )

  const childOptions = useMemo(() => {
    if (!selectedContact) return []
    if (!showStudentPicker) return []
    return selectedContact.children || []
  }, [selectedContact, showStudentPicker])

  useEffect(() => {
    if (!open) {
      setContactUserId('')
      setStudentId('')
      setSubject('')
      return
    }
    if (contacts.length === 1) {
      setContactUserId(contacts[0].userId)
    }
  }, [open, contacts])

  useEffect(() => {
    if (!showStudentPicker) return
    if (childOptions.length === 1) {
      setStudentId(childOptions[0].studentId)
    } else if (!childOptions.find((c) => c.studentId === studentId)) {
      setStudentId('')
    }
  }, [childOptions, studentId, showStudentPicker])

  const handleCreate = async () => {
    if (!contactUserId || !subject.trim()) return
    if (showStudentPicker && !studentId) return
    setSubmitting(true)
    try {
      await onCreate({
        contactUserId,
        studentId: studentId || childOptions[0]?.studentId || null,
        subject: subject.trim(),
      })
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nouvelle discussion</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{contactLabel}</Label>
            <Select value={contactUserId || undefined} onValueChange={setContactUserId}>
              <SelectTrigger>
                <SelectValue placeholder={contactPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((c) => (
                  <SelectItem key={c.userId} value={c.userId}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {showStudentPicker && childOptions.length > 0 && (
            <div className="space-y-2">
              <Label>Concernant l&apos;élève</Label>
              <Select value={studentId || undefined} onValueChange={setStudentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un élève" />
                </SelectTrigger>
                <SelectContent>
                  {childOptions.map((child) => (
                    <SelectItem key={child.studentId} value={child.studentId}>
                      {child.studentName} ({child.className})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="msg-subject">Sujet</Label>
            <Input
              id="msg-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex. Question sur les notes"
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleCreate}
            disabled={
              submitting ||
              !contactUserId ||
              !subject.trim() ||
              (showStudentPicker && !studentId)
            }
          >
            {submitting ? 'Création...' : 'Démarrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
