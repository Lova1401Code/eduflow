export function buildStudentQrPayload(student, klass) {
  return {
    type: 'student',
    id: student.id,
    matricule: student.matricule,
    name: `${student.firstName} ${student.lastName}`,
    classId: student.classId,
    className: klass?.name || null,
  }
}

export function buildTeacherQrPayload(teacher) {
  return {
    type: 'teacher',
    id: teacher.id,
    name: `${teacher.firstName} ${teacher.lastName}`,
    email: teacher.email,
    subjectIds: teacher.subjectIds || [],
  }
}

export function serializeQrPayload(payload) {
  return JSON.stringify(payload)
}
