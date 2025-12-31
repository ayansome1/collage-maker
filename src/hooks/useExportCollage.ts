import { useCallback } from "react";
import { toast } from "sonner";
import type { CropOffset } from "@/components/ImageUpload";

export const useExportCollage = () => {
  const exportCollage = useCallback(
    async (
      beforeImage: string,
      afterImage: string,
      weightLost: string,
      beforeCropOffset: CropOffset,
      afterCropOffset: CropOffset
    ) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        toast.error("Failed to create canvas");
        return;
      }

      // Square aspect ratio canvas (1080x1080 for Instagram)
      const canvasSize = 1080;
      const gap = 4;
      const footerHeight = 120;
      const imageWidth = (canvasSize - gap) / 2;
      const imageHeight = canvasSize - footerHeight;
      
      canvas.width = canvasSize;
      canvas.height = canvasSize;

      // Background
      ctx.fillStyle = "#0f1419";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Load and draw images
      const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      };

      try {
        const [beforeImg, afterImg] = await Promise.all([
          loadImage(beforeImage),
          loadImage(afterImage),
        ]);

        // Draw before image (cover fit with crop offset)
        drawImageCover(ctx, beforeImg, 0, 0, imageWidth, imageHeight, beforeCropOffset);
        
        // Draw after image (cover fit with crop offset)
        drawImageCover(ctx, afterImg, imageWidth + gap, 0, imageWidth, imageHeight, afterCropOffset);

        // Draw labels - bigger and centered at bottom
        ctx.font = "bold 28px Inter, sans-serif";
        ctx.textAlign = "center";
        
        // Before label - centered at bottom
        const labelHeight = 44;
        const labelBottomMargin = 20;
        const beforeLabelWidth = ctx.measureText("BEFORE").width + 48;
        const beforeLabelX = imageWidth / 2 - beforeLabelWidth / 2;
        
        ctx.fillStyle = "hsl(0, 84%, 60%)";
        roundRect(ctx, beforeLabelX, imageHeight - labelHeight - labelBottomMargin, beforeLabelWidth, labelHeight, 8);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText("BEFORE", imageWidth / 2, imageHeight - labelBottomMargin - 12);

        // After label - centered at bottom
        const afterLabelWidth = ctx.measureText("AFTER").width + 48;
        const afterLabelX = imageWidth + gap + (imageWidth / 2) - afterLabelWidth / 2;
        
        ctx.fillStyle = "hsl(142, 70%, 50%)";
        roundRect(ctx, afterLabelX, imageHeight - labelHeight - labelBottomMargin, afterLabelWidth, labelHeight, 8);
        ctx.fill();
        ctx.fillStyle = "#0f1419";
        ctx.fillText("AFTER", imageWidth + gap + imageWidth / 2, imageHeight - labelBottomMargin - 12);

        // Draw semi-transparent footer
        const footerY = imageHeight;
        ctx.fillStyle = "rgba(15, 20, 25, 0.7)";
        ctx.fillRect(0, footerY, canvas.width, footerHeight);

        // Draw weight text
        ctx.font = "bold 64px 'Bebas Neue', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        const textX = canvas.width / 2;
        const textY = footerY + footerHeight / 2;
        
        // Draw "Lost " and " kgs" in white, number in green
        ctx.textAlign = "left";
        const lostWidth = ctx.measureText("Lost ").width;
        const numWidth = ctx.measureText(weightLost).width;
        const kgsWidth = ctx.measureText(" kgs").width;
        const totalWidth = lostWidth + numWidth + kgsWidth;
        
        let currentX = textX - totalWidth / 2;
        
        ctx.fillStyle = "#ffffff";
        ctx.fillText("Lost ", currentX, textY);
        currentX += lostWidth;
        
        ctx.fillStyle = "hsl(142, 70%, 50%)";
        ctx.fillText(weightLost, currentX, textY);
        currentX += numWidth;
        
        ctx.fillStyle = "#ffffff";
        ctx.fillText(" kgs", currentX, textY);

        // Download
        const link = document.createElement("a");
        link.download = `transformation-${weightLost}kg.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();

        toast.success("Collage exported successfully!");
      } catch (error) {
        console.error("Export error:", error);
        toast.error("Failed to export collage");
      }
    },
    []
  );

  return { exportCollage };
};

// Helper to draw image with cover fit and crop offset
// Applies both X and Y offsets to match CSS objectPosition behavior
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  cropOffset: CropOffset
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  
  let sourceX = 0;
  let sourceY = 0;
  let sourceW = img.width;
  let sourceH = img.height;

  if (imgRatio > targetRatio) {
    // Image is wider - crop horizontally
    sourceW = img.height * targetRatio;
  } else {
    // Image is taller - crop vertically
    sourceH = img.width / targetRatio;
  }

  // Calculate max offsets for both directions
  const maxOffsetX = (img.width - sourceW) / 2;
  const maxOffsetY = (img.height - sourceH) / 2;
  
  // CSS objectPosition: 50% - offset/2 means lower offset% = show more of that side
  // So offset.x positive (drag right) = objectPosition < 50% = show more left = sourceX should be lower
  // Formula: sourceX = center - (offset.x / 100) * maxOffsetX
  sourceX = (img.width - sourceW) / 2 - (cropOffset.x / 100) * maxOffsetX;
  sourceY = (img.height - sourceH) / 2 - (cropOffset.y / 100) * maxOffsetY;
  
  // Clamp to valid range
  sourceX = Math.max(0, Math.min(img.width - sourceW, sourceX));
  sourceY = Math.max(0, Math.min(img.height - sourceH, sourceY));

  ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, x, y, w, h);
}

// Helper to draw rounded rectangle
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
