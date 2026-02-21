import { pictogramUrl } from '../services/arasaac';
import { ENGRAVE_SIZE, TEXT_ZONE_TOTAL } from '../utils/constants';

const DPI = 300;

function mmToPixels(mm: number): number {
  return Math.round((mm / 25.4) * DPI);
}

export async function downloadPrintableImage(
  pictogramId: number,
  hasLabel: boolean,
): Promise<void> {
  const slotW = ENGRAVE_SIZE;
  const slotH = hasLabel ? ENGRAVE_SIZE - TEXT_ZONE_TOTAL : ENGRAVE_SIZE;

  const canvasW = mmToPixels(slotW);
  const canvasH = mmToPixels(slotH);

  // Load pictogram image
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load pictogram image'));
    img.src = pictogramUrl(pictogramId, 2500);
  });

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Draw pictogram centered, aspect-fit
  const imgAspect = img.width / img.height;
  const canvasAspect = canvasW / canvasH;
  let drawW: number, drawH: number;

  if (imgAspect > canvasAspect) {
    drawW = canvasW;
    drawH = canvasW / imgAspect;
  } else {
    drawH = canvasH;
    drawW = canvasH * imgAspect;
  }

  const drawX = (canvasW - drawW) / 2;
  const drawY = (canvasH - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  // Light grey border as cutting guide
  ctx.strokeStyle = '#cccccc';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvasW - 2, canvasH - 2);

  // Trigger download
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pictogram-${pictogramId}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
