import QRCode from 'qrcode';

export async function generateQRCodeDataURL(text) {
  return QRCode.toDataURL(text, { errorCorrectionLevel: 'H' });
}

export async function generateQRCodeBuffer(text) {
  const dataUrl = await generateQRCodeDataURL(text);
  // convert dataUrl to buffer
  const base64 = dataUrl.split(',')[1];
  return Buffer.from(base64, 'base64');
}

export default { generateQRCodeDataURL, generateQRCodeBuffer };
