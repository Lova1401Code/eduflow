import { QRCodeSVG } from 'qrcode.react'

export function BadgeQr({ value, size = 112 }) {
  if (!value) return null

  return (
    <div className="inline-flex rounded-lg bg-white p-2">
      <QRCodeSVG value={value} size={size} level="M" includeMargin={false} />
    </div>
  )
}
