import { useState, useRef } from "react";
import { Download, Sparkles } from "lucide-react";
import { ImageUpload, CropOffset } from "@/components/ImageUpload";
import { CollagePreview } from "@/components/CollagePreview";
import { WeightInput } from "@/components/WeightInput";
import { useCollageImage } from "@/hooks/useCollageImage";
import { toast } from "sonner";

const Index = () => {
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [weightLost, setWeightLost] = useState("");
  const [beforeCropOffset, setBeforeCropOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [afterCropOffset, setAfterCropOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const collageRef = useRef<HTMLDivElement>(null);
  
  const { imageDataUrl } = useCollageImage({
    beforeImage,
    afterImage,
    weightLost,
    beforeCropOffset,
    afterCropOffset,
  });

  const canExport = beforeImage && afterImage && weightLost;

  const handleExport = () => {
    if (!imageDataUrl) {
      toast.error("Please upload both images and enter weight lost");
      return;
    }
    
    const link = document.createElement("a");
    link.download = `transformation-${weightLost}kg.png`;
    link.href = imageDataUrl;
    link.click();
    
    toast.success("Collage exported successfully!");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container max-w-6xl py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Transformation Collage
              </h1>
              <p className="text-xs text-muted-foreground">
                Create stunning before & after comparisons
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-6xl py-8 md:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Inputs */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <ImageUpload
                label="Before Photo"
                variant="before"
                image={beforeImage}
                onImageChange={setBeforeImage}
                cropOffset={beforeCropOffset}
                onCropOffsetChange={setBeforeCropOffset}
              />
              <ImageUpload
                label="After Photo"
                variant="after"
                image={afterImage}
                onImageChange={setAfterImage}
                cropOffset={afterCropOffset}
                onCropOffsetChange={setAfterCropOffset}
              />
            </div>

            <div className="flex items-center gap-4 w-full">
              <div className="flex-1">
                <WeightInput value={weightLost} onChange={setWeightLost} />
              </div>
              <button
                onClick={handleExport}
                disabled={!canExport}
                className={`btn-export flex items-center justify-center p-4
                           ${!canExport ? "opacity-50 cursor-not-allowed hover:scale-100" : ""}`}
              >
                <Download className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Preview
            </h2>
            {canExport ? (
              <CollagePreview
                ref={collageRef}
                beforeImage={beforeImage}
                afterImage={afterImage}
                weightLost={weightLost}
                beforeCropOffset={beforeCropOffset}
                afterCropOffset={afterCropOffset}
                imageDataUrl={imageDataUrl}
              />
            ) : (
              <div className="aspect-square rounded-2xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/20">
                <p className="text-muted-foreground text-center px-8">
                  Upload both photos and enter weight lost to see preview
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
