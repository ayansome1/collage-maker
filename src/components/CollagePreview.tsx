import { forwardRef } from "react";
import type { CropOffset } from "./ImageUpload";

interface CollagePreviewProps {
  beforeImage: string | null;
  afterImage: string | null;
  weightLost: string;
  beforeCropOffset: CropOffset;
  afterCropOffset: CropOffset;
  imageDataUrl: string | null;
}

export const CollagePreview = forwardRef<HTMLDivElement, CollagePreviewProps>(
  ({ beforeImage, afterImage, imageDataUrl }, ref) => {
    const hasImages = beforeImage && afterImage;

    return (
      <div
        ref={ref}
        className="w-full bg-card rounded-2xl overflow-hidden shadow-[var(--shadow-card)]"
      >
        {hasImages && imageDataUrl ? (
          <img
            src={imageDataUrl}
            alt="Transformation collage preview"
            className="w-full h-auto"
            draggable={true}
          />
        ) : (
          <>
            {/* Placeholder state matching the new design */}
            <div className="bg-gradient-to-r from-violet-500 to-purple-600 p-6 text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-white font-display mb-3">
                Body Care Ladies Gym
              </h1>
              <div className="flex justify-center gap-3">
                <span className="px-4 py-2 bg-gradient-to-r from-orange-500 to-yellow-400 text-white text-sm font-semibold rounded-full">
                  👤 Ladies Only
                </span>
                <span className="px-4 py-2 border-2 border-white text-yellow-400 text-sm font-semibold rounded-full">
                  🎥 Online Classes
                </span>
              </div>
            </div>
            <div className="bg-gray-100 p-4">
              <p className="text-center text-gray-600 italic text-lg mb-4">
                Amazing Transformation Journey
              </p>
              <div className="grid grid-cols-2 gap-4 px-4">
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-200 rounded-2xl flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">Before</span>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2 text-sm font-bold uppercase bg-gray-700/85 text-white rounded-xl">
                    BEFORE
                  </div>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-200 rounded-2xl flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">After</span>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2 text-sm font-bold uppercase bg-violet-500 text-white rounded-xl">
                    AFTER
                  </div>
                </div>
              </div>
              <p className="text-center mt-4 flex items-center justify-center gap-2">
                <span className="text-gray-600 text-lg">Student lost</span>
                <span className="text-violet-600 text-2xl font-bold border-2 border-violet-500 px-3 py-1 rounded-lg font-display">
                  Xkg
                </span>
                <span className="text-gray-600 text-lg">weight</span>
              </p>
            </div>
            <div className="bg-gradient-to-r from-orange-500 to-yellow-400 p-6 text-center">
              <p className="text-gray-900 font-bold text-xl mb-3">
                Start Your Journey Today
              </p>
              <button className="px-6 py-2 bg-white text-red-500 font-bold rounded-full border-2 border-red-500">
                FREE demo session
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
);

CollagePreview.displayName = "CollagePreview";
