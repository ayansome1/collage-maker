import { useState, useEffect, useCallback } from "react";
import type { CropOffset } from "@/components/ImageUpload";

interface CollageImageParams {
  beforeImage: string | null;
  afterImage: string | null;
  weightLost: string;
  beforeCropOffset: CropOffset;
  afterCropOffset: CropOffset;
}

export const useCollageImage = ({
  beforeImage,
  afterImage,
  weightLost,
  beforeCropOffset,
  afterCropOffset,
}: CollageImageParams) => {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImage = useCallback(async () => {
    if (!beforeImage || !afterImage) {
      setImageDataUrl(null);
      return;
    }

    setIsGenerating(true);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      setIsGenerating(false);
      return;
    }

    // Canvas dimensions - square poster
    const canvasSize = 1080;
    const posterRadius = 30;
    const headerHeight = 210;
    const subHeaderHeight = 60;
    const imageAreaPadding = 20;
    const imageGap = 20;
    const imageCornerRadius = 20;
    const footerHeight = 136; // Reduced by 20%
    const footerMargin = 20;
    const footerRadius = 20;
    const weightSectionHeight = 70;

    canvas.width = canvasSize;
    canvas.height = canvasSize;

    // Clip the entire canvas to rounded corners
    ctx.save();
    roundRect(ctx, 0, 0, canvasSize, canvasSize, posterRadius);
    ctx.clip();

    // Light purple/pink background
    ctx.fillStyle = "#f7effb";
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    // Draw header with purple
    ctx.fillStyle = "#8C00CC";
    ctx.fillRect(0, 0, canvasSize, headerHeight);

    // Draw gym name in header - white color
    ctx.font = "500 56px 'Poppins', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Body Care Ladies Gym", canvasSize / 2, 73);

    // Draw pill buttons - reduced by 20%
    const pillY = 124;
    const pillHeight = 56;
    const pillGap = 16;

    ctx.font = "400 27px 'Poppins', sans-serif";
    
    // Ladies Only pill (light purple background with white text and white border)
    const ladiesText = "Ladies Only";
    const ladiesWidth = ctx.measureText(ladiesText).width + 52;
    const ladiesX = canvasSize / 2 - pillGap / 2 - ladiesWidth;
    
    ctx.fillStyle = "#ae4cdb";
    roundRect(ctx, ladiesX, pillY, ladiesWidth, pillHeight, pillHeight / 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    roundRect(ctx, ladiesX, pillY, ladiesWidth, pillHeight, pillHeight / 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(ladiesText, ladiesX + ladiesWidth / 2, pillY + pillHeight / 2);

    // Online Classes pill (yellow background with black text and orange border)
    const classesText = "Online Classes";
    const classesWidth = ctx.measureText(classesText).width + 52;
    const classesX = canvasSize / 2 + pillGap / 2;
    
    ctx.fillStyle = "#ffd319";
    roundRect(ctx, classesX, pillY, classesWidth, pillHeight, pillHeight / 2);
    ctx.fill();
    ctx.strokeStyle = "#FF901F";
    ctx.lineWidth = 3;
    roundRect(ctx, classesX, pillY, classesWidth, pillHeight, pillHeight / 2);
    ctx.stroke();
    ctx.fillStyle = "#000000";
    ctx.fillText(classesText, classesX + classesWidth / 2, pillY + pillHeight / 2);

    // Draw "Amazing Transformation Journey" text - black (20% bigger) with 16px top/bottom margin
    const textTopMargin = 16;
    const textBottomMargin = 16;
    const textHeight = 34; // approximate font height
    const subHeaderY = headerHeight + textTopMargin + textHeight / 2;
    ctx.font = "500 34px 'Poppins', sans-serif";
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.fillText("Amazing Transformation Journey", canvasSize / 2, subHeaderY);

    // Calculate image dimensions - square images
    const imagesStartY = headerHeight + textTopMargin + textHeight + textBottomMargin;
    const availableWidth = canvasSize - (imageAreaPadding * 2) - imageGap;
    const imageWidth = availableWidth / 2;
    const imageHeight = imageWidth; // Square images

    // Load images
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

      // Draw before image with rounded corners
      const beforeX = imageAreaPadding;
      const beforeY = imagesStartY;
      drawRoundedImage(ctx, beforeImg, beforeX, beforeY, imageWidth, imageHeight, imageCornerRadius, beforeCropOffset);
      
      // Draw light grey border around before image
      ctx.strokeStyle = "#d1d5db";
      ctx.lineWidth = 4;
      roundRect(ctx, beforeX, beforeY, imageWidth, imageHeight, imageCornerRadius);
      ctx.stroke();

      // Draw after image with rounded corners
      const afterX = imageAreaPadding + imageWidth + imageGap;
      const afterY = imagesStartY;
      drawRoundedImage(ctx, afterImg, afterX, afterY, imageWidth, imageHeight, imageCornerRadius, afterCropOffset);
      
      // Draw light grey border around after image
      ctx.strokeStyle = "#d1d5db";
      ctx.lineWidth = 4;
      roundRect(ctx, afterX, afterY, imageWidth, imageHeight, imageCornerRadius);
      ctx.stroke();

      // Draw BEFORE label - black background with white text
      ctx.font = "bold 36px 'Poppins', sans-serif";
      const labelHeight = 56;
      const labelBottomMargin = 28;
      const beforeLabelWidth = ctx.measureText("BEFORE").width + 50;
      const beforeLabelX = beforeX + imageWidth / 2 - beforeLabelWidth / 2;
      const beforeLabelY = beforeY + imageHeight - labelHeight - labelBottomMargin;

      ctx.fillStyle = "#000000";
      roundRect(ctx, beforeLabelX, beforeLabelY, beforeLabelWidth, labelHeight, 14);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      roundRect(ctx, beforeLabelX, beforeLabelY, beforeLabelWidth, labelHeight, 14);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BEFORE", beforeX + imageWidth / 2, beforeLabelY + labelHeight / 2);

      // Draw AFTER label - purple background with white text and white border
      const afterLabelWidth = ctx.measureText("AFTER").width + 50;
      const afterLabelX = afterX + imageWidth / 2 - afterLabelWidth / 2;
      const afterLabelY = afterY + imageHeight - labelHeight - labelBottomMargin;

      ctx.fillStyle = "#690099";
      roundRect(ctx, afterLabelX, afterLabelY, afterLabelWidth, labelHeight, 14);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      roundRect(ctx, afterLabelX, afterLabelY, afterLabelWidth, labelHeight, 14);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText("AFTER", afterX + imageWidth / 2, afterLabelY + labelHeight / 2);

      // Draw weight section - "Student lost [Xkg] weight" - vertically centered
      const footerY = canvasSize - footerHeight;
      const imagesEndY = imagesStartY + imageHeight;
      const weightY = imagesEndY + (footerY - imagesEndY) / 2;
      const displayWeight = weightLost || "X";
      
      ctx.font = "400 41px 'Poppins', sans-serif"; // 20% bigger from 34px
      ctx.fillStyle = "#b000ff";
      const studentText = "Student lost";
      const studentWidth = ctx.measureText(studentText).width;
      
      ctx.font = "bold 70px 'Poppins', sans-serif"; // 20% bigger from 58px
      const kgText = `${displayWeight}kg`;
      const kgWidth = ctx.measureText(kgText).width + 70;
      const kgBoxHeight = 89; // 20% bigger from 74
      
      ctx.font = "400 41px 'Poppins', sans-serif"; // 20% bigger from 34px
      const weightText = "weight";
      const weightTextWidth = ctx.measureText(weightText).width;
      
      const totalWeightWidth = studentWidth + kgWidth + weightTextWidth + 40;
      let weightStartX = (canvasSize - totalWeightWidth) / 2;

      // Draw "Student lost" in black
      ctx.fillStyle = "#000000";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(studentText, weightStartX, weightY);
      weightStartX += studentWidth + 14;

      // Draw kg box with purple fill and border
      ctx.fillStyle = "#8C00CC";
      roundRect(ctx, weightStartX, weightY - kgBoxHeight / 2, kgWidth, kgBoxHeight, 16);
      ctx.fill();
      ctx.strokeStyle = "#e7b2ff";
      ctx.lineWidth = 3;
      roundRect(ctx, weightStartX, weightY - kgBoxHeight / 2, kgWidth, kgBoxHeight, 16);
      ctx.stroke();
      
      // Draw kg text in white (bigger and bold)
      ctx.font = "bold 70px 'Poppins', sans-serif"; // 20% bigger from 58px
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(kgText, weightStartX + kgWidth / 2, weightY + 2);
      weightStartX += kgWidth + 14;

      // Draw "weight" in black
      ctx.font = "400 41px 'Poppins', sans-serif"; // 20% bigger from 34px
      ctx.fillStyle = "#000000";
      ctx.textAlign = "left";
      ctx.fillText(weightText, weightStartX, weightY);

      // Draw footer with orange - rounded and with margin
      const footerX = footerMargin;
      const footerW = canvasSize - (footerMargin * 2);
      const footerActualY = canvasSize - footerHeight - footerMargin;
      ctx.fillStyle = "#FF901F";
      roundRect(ctx, footerX, footerActualY, footerW, footerHeight, footerRadius);
      ctx.fill();

      // Draw "Connect with us for " + "FREE Demo Session" pill on same line (20% bigger)
      ctx.font = "500 38px 'Poppins', sans-serif";
      const connectText = "Connect with us for ";
      const connectWidth = ctx.measureText(connectText).width;
      
      ctx.font = "bold 38px 'Poppins', sans-serif";
      const demoText = "FREE Demo Session";
      const demoTextWidth = ctx.measureText(demoText).width;
      const demoPillPadding = 48;
      const demoPillWidth = demoTextWidth + demoPillPadding;
      const demoPillHeight = 60;
      
      const totalWidth = connectWidth + demoPillWidth + 10;
      const startX = (canvasSize - totalWidth) / 2;
      const centerY = footerActualY + footerHeight / 2;
      
      // Draw "Connect with us for " text
      ctx.font = "500 38px 'Poppins', sans-serif";
      ctx.fillStyle = "#000000";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(connectText, startX, centerY);
      
      // Draw pill
      const pillX = startX + connectWidth + 10;
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, pillX, centerY - demoPillHeight / 2, demoPillWidth, demoPillHeight, demoPillHeight / 2);
      ctx.fill();
      ctx.strokeStyle = "#ffa9c7";
      ctx.lineWidth = 3;
      roundRect(ctx, pillX, centerY - demoPillHeight / 2, demoPillWidth, demoPillHeight, demoPillHeight / 2);
      ctx.stroke();
      
      // Draw pill text
      ctx.font = "bold 38px 'Poppins', sans-serif";
      ctx.fillStyle = "#FF2975";
      ctx.textAlign = "center";
      ctx.fillText(demoText, pillX + demoPillWidth / 2, centerY);

      ctx.restore(); // Restore from poster clip
      setImageDataUrl(canvas.toDataURL("image/png"));
    } catch (error) {
      console.error("Error generating collage image:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [beforeImage, afterImage, weightLost, beforeCropOffset, afterCropOffset]);

  useEffect(() => {
    generateImage();
  }, [generateImage]);

  return { imageDataUrl, isGenerating };
};

// Helper to draw rounded image with cover fit and crop offset
function drawRoundedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  cropOffset: { x: number; y: number }
) {
  ctx.save();
  
  // Create clipping path for rounded corners
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.clip();

  // Draw image with cover fit
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;

  let sourceW: number;
  let sourceH: number;

  if (imgRatio > targetRatio) {
    sourceH = img.height;
    sourceW = img.height * targetRatio;
  } else {
    sourceW = img.width;
    sourceH = img.width / targetRatio;
  }

  const availableOffsetX = img.width - sourceW;
  const availableOffsetY = img.height - sourceH;

  let sourceX = availableOffsetX / 2 - (cropOffset.x / 100) * (availableOffsetX / 2);
  let sourceY = availableOffsetY / 2 - (cropOffset.y / 100) * (availableOffsetY / 2);

  sourceX = Math.max(0, Math.min(availableOffsetX, sourceX));
  sourceY = Math.max(0, Math.min(availableOffsetY, sourceY));

  ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, x, y, w, h);
  ctx.restore();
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
