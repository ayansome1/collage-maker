import { useCallback, useState, useRef, useEffect } from "react";
import { Upload, X, Move } from "lucide-react";

export interface CropOffset {
  x: number; // -100 to 100 (percentage)
  y: number; // -100 to 100 (percentage)
}

interface ImageUploadProps {
  label: string;
  variant: "before" | "after";
  image: string | null;
  onImageChange: (image: string | null) => void;
  cropOffset: CropOffset;
  onCropOffsetChange: (offset: CropOffset) => void;
}

export const ImageUpload = ({ 
  label, 
  variant, 
  image, 
  onImageChange,
  cropOffset,
  onCropOffsetChange 
}: ImageUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const startOffsetRef = useRef({ x: 0, y: 0 });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, []);

  const handleFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageChange(e.target?.result as string);
        onCropOffsetChange({ x: 0, y: 0 }); // Reset offset on new image
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
    // Reset input value so same file can be selected again
    e.target.value = '';
  };

  const removeImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onImageChange(null);
    onCropOffsetChange({ x: 0, y: 0 });
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  // Reposition handlers
  const handleRepositionStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRepositioning(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    startPosRef.current = { x: clientX, y: clientY };
    startOffsetRef.current = { ...cropOffset };
  };

  // Use effect for global event listeners
  useEffect(() => {
    if (!isRepositioning) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!containerRef.current) return;
      
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      const rect = containerRef.current.getBoundingClientRect();
      // Fixed: drag direction now matches image movement
      const deltaX = ((clientX - startPosRef.current.x) / rect.width) * 200;
      const deltaY = ((clientY - startPosRef.current.y) / rect.height) * 200;
      
      const newX = Math.max(-100, Math.min(100, startOffsetRef.current.x + deltaX));
      const newY = Math.max(-100, Math.min(100, startOffsetRef.current.y + deltaY));
      
      onCropOffsetChange({ x: newX, y: newY });
    };

    const handleEnd = () => {
      setIsRepositioning(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isRepositioning, onCropOffsetChange]);

  // Convert offset to object-position
  // Positive X offset = image moves right = show more of left side = objectPosition moves left (lower %)
  // Fixed: inverted the formula so drag direction is intuitive
  const getObjectPosition = () => {
    const x = 50 - cropOffset.x / 2;
    const y = 50 - cropOffset.y / 2;
    return `${x}% ${y}%`;
  };

  return (
    <div className="flex flex-col gap-3">
      <span className={`text-sm font-semibold uppercase tracking-wider ${
        variant === "before" ? "text-destructive" : "text-primary"
      }`}>
        {label}
      </span>
      <div
        ref={containerRef}
        className={`upload-zone aspect-square flex flex-col items-center justify-center gap-4 ${
          isDragging ? "upload-zone-active" : ""
        } ${image ? "p-0 border-solid" : "cursor-pointer"}`}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !image && openFilePicker()}
      >
        {image ? (
          <div className="relative w-full h-full overflow-hidden rounded-xl">
            <img
              src={image}
              alt={label}
              className="w-full h-full object-cover select-none pointer-events-none"
              style={{ objectPosition: getObjectPosition() }}
              draggable={false}
            />
            
            {/* Drag overlay */}
            <div
              className={`absolute inset-0 cursor-grab active:cursor-grabbing ${
                isRepositioning ? "bg-black/20" : ""
              }`}
              onMouseDown={handleRepositionStart}
              onTouchStart={handleRepositionStart}
            />
            
            {/* Drag hint */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-background/80 backdrop-blur-sm rounded-full flex items-center gap-2 text-xs font-medium pointer-events-none">
              <Move className="w-3 h-3" />
              Drag to adjust
            </div>
            
            {/* Remove button */}
            <button
              onClick={removeImage}
              className="absolute top-3 right-3 p-2 bg-background/80 backdrop-blur-sm rounded-full 
                         hover:bg-destructive transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <div className={`p-4 rounded-full ${
              variant === "before" ? "bg-destructive/20" : "bg-primary/20"
            }`}>
              <Upload className={`w-8 h-8 ${
                variant === "before" ? "text-destructive" : "text-primary"
              }`} />
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">Drop image here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
            </div>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    </div>
  );
};
