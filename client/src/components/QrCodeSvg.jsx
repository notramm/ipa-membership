import { useMemo } from 'react';
import QRCode from 'qrcode';

export default function QrCodeSvg({ value, size = 58, margin = 2 }) {
  const { totalSize, pathData } = useMemo(() => {
    const target = String(value || 'https://ipa-membership.local');
    const qr = QRCode.create(target, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const total = count + margin * 2;
    const parts = [];

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.modules.get(r, c)) {
          parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
        }
      }
    }

    return { totalSize: total, pathData: parts.join('') };
  }, [value, margin]);

  return (
    <svg
      viewBox={`0 0 ${totalSize} ${totalSize}`}
      width={size}
      height={size}
      role="img"
      aria-label={`QR code linking to ${value}`}
      style={{ display: 'block', shapeRendering: 'crispEdges' }}
    >
      <rect x="0" y="0" width={totalSize} height={totalSize} fill="#ffffff" />
      <path d={pathData} fill="#111111" />
    </svg>
  );
}
