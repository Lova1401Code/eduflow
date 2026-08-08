/**
 * Ouvre une fenêtre d'impression dédiée : l'utilisateur peut alors choisir
 * « Enregistrer en PDF » ou un imprimante. Retourne false si la fenêtre
 * a été bloquée par le navigateur.
 */
export function printDocument(title, bodyHtml) {
  const win = window.open('', '_blank', 'width=840,height=1000')
  if (!win) return false

  win.document.write(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, Arial, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 32px;
    font-size: 13px;
  }
  .print-header { text-align: center; margin-bottom: 20px; }
  .print-header .school { font-size: 18px; font-weight: 700; margin: 4px 0 2px; }
  .print-header .doc-type { font-size: 14px; font-weight: 600; color: #334155; }
  .print-header .republic { font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #64748b; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; vertical-align: top; }
  th { width: 38%; color: #64748b; font-weight: 500; }
  .amount { font-weight: 700; font-size: 15px; }
  .total-row td { border-top: 2px solid #0f172a; font-weight: 700; }
  .meta { color: #64748b; font-size: 11px; margin-top: 4px; }
  .signatures { display: flex; justify-content: space-between; margin-top: 40px; }
  .signature { text-align: center; }
  .signature-line { width: 180px; border-top: 1px solid #94a3b8; margin-top: 32px; padding-top: 6px; font-size: 11px; color: #475569; }
  .footer-note { margin-top: 24px; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 10px; }
  @media print {
    body { padding: 16px; }
  }
</style>
</head>
<body>${bodyHtml}</body>
</html>`)
  win.document.close()
  win.focus()
  setTimeout(() => {
    win.print()
  }, 300)
  return true
}