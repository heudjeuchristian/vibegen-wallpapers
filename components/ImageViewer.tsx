import React, { useState } from 'react';
import { GeneratedImage } from '../types';

interface ImageViewerProps {
  image: GeneratedImage | null;
  onClose: () => void;
  onRemix: (image: GeneratedImage) => void;
  onDelete: () => void;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ image, onClose, onRemix, onDelete }) => {
  const [isSharing, setIsSharing] = useState(false);

  if (!image) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `vibegen-${image.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this vibe?")) {
        onDelete();
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      // Convert Data URL to Blob for sharing
      const response = await fetch(image.url);
      const blob = await response.blob();
      const file = new File([blob], `vibegen-${image.id}.jpg`, { type: 'image/jpeg' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'VibeGen Wallpaper',
          text: `Check out this vibe I generated: "${image.prompt}"`,
          files: [file],
        });
      } else {
        // Fallback for browsers that don't support file sharing (e.g. desktop)
        await navigator.clipboard.writeText(image.prompt);
        alert("Prompt copied to clipboard! (Image sharing is supported on mobile)");
      }
    } catch (error) {
      console.error('Error sharing:', error);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-white/50 hover:text-white p-2 transition-colors z-50"
      >
        <i className="fas fa-times text-2xl"></i>
      </button>

      <div className="relative w-full h-full flex flex-col items-center justify-center p-4">
        {/* Image Container - constrained by screen size but preserving aspect ratio */}
        <div className="relative max-w-full max-h-[75vh] shadow-2xl shadow-purple-900/20 rounded-lg overflow-hidden group">
          <img 
            src={image.url} 
            alt={image.prompt} 
            className="max-w-full max-h-[75vh] object-contain"
          />
        </div>

        {/* Actions Bar */}
        <div className="mt-6 flex items-center gap-3 sm:gap-4">
          <button 
            onClick={handleDelete}
            className="flex items-center justify-center w-12 h-12 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-full text-red-400 hover:text-red-300 transition-all active:scale-95"
            title="Delete"
          >
             <i className="fas fa-trash-alt"></i>
          </button>

          <button 
            onClick={handleShare}
            disabled={isSharing}
            className="flex items-center justify-center w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white font-medium transition-all active:scale-95"
            title="Share"
          >
            <i className={`fas ${isSharing ? 'fa-spinner fa-spin' : 'fa-share-alt'}`}></i>
          </button>

          <button 
            onClick={handleDownload}
            className="flex items-center justify-center w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white font-medium transition-all active:scale-95"
            title="Download"
          >
            <i className="fas fa-download"></i>
          </button>
          
          <button 
            onClick={() => onRemix(image)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-full text-white font-medium shadow-lg shadow-purple-900/30 transition-all active:scale-95"
          >
            <i className="fas fa-magic"></i>
            <span className="hidden sm:inline">Remix</span>
            <span className="sm:hidden">Remix</span>
          </button>
        </div>
        
        <p className="mt-4 text-white/40 text-sm max-w-md text-center px-4 truncate">
          {image.prompt}
        </p>
      </div>
    </div>
  );
};