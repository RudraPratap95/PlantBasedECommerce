import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ImageZoom from './ImageZoom';

const ImageGallery = ({ images = [], productName = 'Product' }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showZoom, setShowZoom] = useState(false);

  // Ensure images is an array
  const imageArray = Array.isArray(images) ? images : [images].filter(Boolean);

  // If no images, use placeholder
  if (imageArray.length === 0) {
    imageArray.push('/images/placeholder.jpg');
  }

  const handlePrevious = () => {
    setSelectedIndex((prev) => (prev === 0 ? imageArray.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === imageArray.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') handlePrevious();
    if (e.key === 'ArrowRight') handleNext();
  };

  return (
    <div className="space-y-4" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Main Image */}
      <div className="relative bg-gray-50 rounded-2xl overflow-hidden group">
        <img
          src={imageArray[selectedIndex]}
          alt={`${productName} - Image ${selectedIndex + 1}`}
          className="w-full h-96 object-contain cursor-zoom-in transition-transform duration-300 group-hover:scale-105"
          onClick={() => setShowZoom(true)}
        />

        {/* Navigation Arrows (only show if multiple images) */}
        {imageArray.length > 1 && (
          <>
            <button
              onClick={handlePrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6 text-gray-800" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6 text-gray-800" />
            </button>
          </>
        )}

        {/* Image Counter */}
        {imageArray.length > 1 && (
          <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
            {selectedIndex + 1} / {imageArray.length}
          </div>
        )}

        {/* Click to Zoom Hint */}
        <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity">
          Click to zoom
        </div>
      </div>

      {/* Thumbnails (only show if multiple images) */}
      {imageArray.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {imageArray.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${index === selectedIndex
                  ? 'border-green-700 ring-2 ring-green-200'
                  : 'border-gray-200 hover:border-green-400'
                }`}
            >
              <img
                src={image}
                alt={`${productName} thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom Modal */}
      {showZoom && (
        <ImageZoom
          images={imageArray}
          initialIndex={selectedIndex}
          productName={productName}
          onClose={() => setShowZoom(false)}
        />
      )}
    </div>
  );
};

export default ImageGallery;
