import QRCode from 'qrcode';

export async function generateTableQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#2A241E',
      light: '#FFFFFF',
    },
  });
}

export async function createPrintableQrCardPng(
  url: string,
  tableName: string,
  tableCode: string,
): Promise<string> {
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 480,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#2A241E',
      light: '#FFFFFF',
    },
  });

  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return qrDataUrl;
  }

  // Paper-cream background matching Ngô Chicken menu
  ctx.fillStyle = '#FAF5EC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#6B8E3D';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  // Header brand
  ctx.fillStyle = '#6B8E3D';
  ctx.font = 'bold 34px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NGÔ CHICKEN', canvas.width / 2, 74);

  // Table name
  ctx.fillStyle = '#2A241E';
  ctx.font = 'bold 40px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(tableName, canvas.width / 2, 126);

  // QR image
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Không thể tạo ảnh QR'));
    img.src = qrDataUrl;
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(60, 150, 440, 440);
  ctx.drawImage(img, 80, 170, 400, 400);

  // Footer instruction
  ctx.fillStyle = '#665E52';
  ctx.font = '600 22px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`Quét mã để gọi món · ${tableCode}`, canvas.width / 2, 632);

  return canvas.toDataURL('image/png');
}
