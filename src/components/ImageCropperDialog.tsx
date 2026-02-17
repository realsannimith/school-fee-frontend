import { useEffect, useMemo, useState } from 'react';
import Dialog from './Dialog';

type ImageCropperDialogProps = {
  open: boolean;
  source: string | null;
  onClose: () => void;
  onApply: (dataUrl: string) => void;
};

const CROP_OUTPUT_SIZE = 1024;
const CROP_VIEW_SIZE = 320;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function ImageCropperDialog({ open, source, onClose, onApply }: ImageCropperDialogProps) {
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }, [open, source]);

  const metrics = useMemo(() => {
    if (!imageSize.width || !imageSize.height) {
      return {
        drawWidth: 0,
        drawHeight: 0,
        maxOffsetX: 0,
        maxOffsetY: 0,
      };
    }

    const baseScale = Math.max(CROP_VIEW_SIZE / imageSize.width, CROP_VIEW_SIZE / imageSize.height);
    const scale = baseScale * zoom;
    const drawWidth = imageSize.width * scale;
    const drawHeight = imageSize.height * scale;

    return {
      drawWidth,
      drawHeight,
      maxOffsetX: Math.max(0, (drawWidth - CROP_VIEW_SIZE) / 2),
      maxOffsetY: Math.max(0, (drawHeight - CROP_VIEW_SIZE) / 2),
    };
  }, [imageSize.height, imageSize.width, zoom]);

  const safeOffsetX = clamp(offsetX, -metrics.maxOffsetX, metrics.maxOffsetX);
  const safeOffsetY = clamp(offsetY, -metrics.maxOffsetY, metrics.maxOffsetY);

  useEffect(() => {
    if (!open) return;
    if (safeOffsetX !== offsetX) setOffsetX(safeOffsetX);
    if (safeOffsetY !== offsetY) setOffsetY(safeOffsetY);
  }, [open, offsetX, offsetY, safeOffsetX, safeOffsetY]);

  const handleApply = () => {
    if (!source || !metrics.drawWidth || !metrics.drawHeight) return;

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = CROP_OUTPUT_SIZE;
      canvas.height = CROP_OUTPUT_SIZE;
      const context = canvas.getContext('2d');
      if (!context) return;

      const scaleToOutput = CROP_OUTPUT_SIZE / CROP_VIEW_SIZE;
      const outputDrawWidth = metrics.drawWidth * scaleToOutput;
      const outputDrawHeight = metrics.drawHeight * scaleToOutput;
      const outputOffsetX = safeOffsetX * scaleToOutput;
      const outputOffsetY = safeOffsetY * scaleToOutput;

      const drawX = CROP_OUTPUT_SIZE / 2 - outputDrawWidth / 2 + outputOffsetX;
      const drawY = CROP_OUTPUT_SIZE / 2 - outputDrawHeight / 2 + outputOffsetY;

      context.drawImage(image, drawX, drawY, outputDrawWidth, outputDrawHeight);
      onApply(canvas.toDataURL('image/png'));
    };
    image.src = source;
  };

  const beginDrag = (clientX: number, clientY: number) => {
    setIsDragging(true);
    setDragStart({ x: clientX, y: clientY });
    setDragOrigin({ x: safeOffsetX, y: safeOffsetY });
  };

  const updateDrag = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    const dx = clientX - dragStart.x;
    const dy = clientY - dragStart.y;
    setOffsetX(clamp(dragOrigin.x + dx, -metrics.maxOffsetX, metrics.maxOffsetX));
    setOffsetY(clamp(dragOrigin.y + dy, -metrics.maxOffsetY, metrics.maxOffsetY));
  };

  useEffect(() => {
    if (!isDragging) return;

    const onMouseMove = (event: MouseEvent) => updateDrag(event.clientX, event.clientY);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      updateDrag(touch.clientX, touch.clientY);
    };
    const onEnd = () => setIsDragging(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onEnd);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [dragOrigin.x, dragOrigin.y, dragStart.x, dragStart.y, isDragging, metrics.maxOffsetX, metrics.maxOffsetY]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Crop Profile Image"
      description="Adjust and crop the selected image before saving."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[var(--stroke)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-md bg-[var(--primary)] px-3 py-2 text-sm font-semibold text-white transition hover:brightness-105"
          >
            Apply Crop
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div
          className="mx-auto overflow-hidden rounded-md border border-[var(--stroke)] bg-[var(--surface-muted)]"
          style={{ width: CROP_VIEW_SIZE, height: CROP_VIEW_SIZE }}
        >
          {source ? (
            <div
              className={`relative h-full w-full select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              onMouseDown={(event) => beginDrag(event.clientX, event.clientY)}
              onTouchStart={(event) => {
                const touch = event.touches[0];
                if (!touch) return;
                beginDrag(touch.clientX, touch.clientY);
              }}
            >
              <img
                src={source}
                alt="Crop source"
                className="h-full w-full object-cover"
                draggable={false}
                style={{
                  width: metrics.drawWidth || '100%',
                  height: metrics.drawHeight || '100%',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(${safeOffsetX}px, ${safeOffsetY}px)`,
                  transformOrigin: 'center',
                  marginLeft: `calc(50% - ${(metrics.drawWidth || CROP_VIEW_SIZE) / 2}px)`,
                  marginTop: `calc(50% - ${(metrics.drawHeight || CROP_VIEW_SIZE) / 2}px)`,
                }}
                onLoad={(event) => {
                  setImageSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  });
                }}
              />
              <div className="pointer-events-none absolute inset-0 border-2 border-white/85 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.2)]" />
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, index) => (
                  <div key={index} className="border border-white/30" />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <p className="text-xs text-[var(--muted)]">Square crop (1024x1024). Drag image to position.</p>

        <label className="form-field">
          <span>Zoom</span>
          <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
        </label>

        <label className="form-field">
          <span>Horizontal Position</span>
          <input
            type="range"
            min={-metrics.maxOffsetX}
            max={metrics.maxOffsetX}
            step={1}
            value={safeOffsetX}
            onChange={(event) => setOffsetX(Number(event.target.value))}
          />
        </label>

        <label className="form-field">
          <span>Vertical Position</span>
          <input
            type="range"
            min={-metrics.maxOffsetY}
            max={metrics.maxOffsetY}
            step={1}
            value={safeOffsetY}
            onChange={(event) => setOffsetY(Number(event.target.value))}
          />
        </label>
      </div>
    </Dialog>
  );
}

export default ImageCropperDialog;
