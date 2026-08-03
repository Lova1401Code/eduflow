import { formatShortDate } from '@/utils/format'

export function BulletinView({ bulletin }) {
  if (!bulletin) return null

  const { student, class: klass, period, schoolName, yearLabel, rows, generalAverage, mention } =
    bulletin

  return (
    <article className="bulletin-print rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:border-0 print:shadow-none print:p-0">
      <header className="mb-6 border-b border-slate-200 pb-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          République de Madagascar
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{schoolName}</h2>
        <p className="mt-1 text-sm text-slate-600">
          Bulletin de notes — Année scolaire {yearLabel}
        </p>
        <p className="mt-0.5 text-sm font-medium text-slate-800">{period.label}</p>
      </header>

      <div className="mb-6 grid gap-2 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted-foreground">Élève : </span>
          <span className="font-medium">
            {student.firstName} {student.lastName}
          </span>
        </p>
        <p>
          <span className="text-muted-foreground">Matricule : </span>
          <span className="font-medium">{student.matricule}</span>
        </p>
        <p>
          <span className="text-muted-foreground">Classe : </span>
          <span className="font-medium">{klass?.name || '—'}</span>
        </p>
        <p>
          <span className="text-muted-foreground">Période : </span>
          <span className="font-medium">
            {formatShortDate(period.start)} → {formatShortDate(period.end)}
          </span>
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-50 text-left">
              <th className="px-2 py-2 font-semibold">Matière</th>
              <th className="px-2 py-2 text-center font-semibold">Coef.</th>
              <th className="px-2 py-2 text-right font-semibold">Moy. Devoir</th>
              <th className="px-2 py-2 text-right font-semibold">Moy. Interro</th>
              <th className="px-2 py-2 text-right font-semibold">Moy. Examen</th>
              <th className="px-2 py-2 text-right font-semibold">Moy. /20</th>
              <th className="px-2 py-2 text-center font-semibold">Nb</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">
                  Aucune note pour cette période.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const ta = row.typeAverages || {}
                return (
                  <tr key={row.subjectId} className="border-b border-slate-100">
                    <td className="px-2 py-2.5 font-medium">{row.subjectName}</td>
                    <td className="px-2 py-2.5 text-center tabular-nums">{row.coefficient}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-muted-foreground">
                      {ta.devoir?.average != null ? ta.devoir.average.toFixed(2) : '—'}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-muted-foreground">
                      {ta.interrogation?.average != null ? ta.interrogation.average.toFixed(2) : '—'}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-muted-foreground">
                      {ta.examen?.average != null ? ta.examen.average.toFixed(2) : '—'}
                    </td>
                    <td className="px-2 py-2.5 text-right font-semibold tabular-nums">
                      {row.average != null ? row.average.toFixed(2) : '—'}
                    </td>
                    <td className="px-2 py-2.5 text-center text-muted-foreground tabular-nums">
                      {row.gradesCount}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <footer className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Moyenne générale</p>
          <p className="text-2xl font-bold tabular-nums text-slate-900">
            {generalAverage != null ? `${generalAverage.toFixed(2)} / 20` : '—'}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-sm text-muted-foreground">Mention</p>
          <p className="text-lg font-semibold text-slate-900">{mention}</p>
        </div>
      </footer>
    </article>
  )
}
