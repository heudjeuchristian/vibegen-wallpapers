import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { generateWallpapers } from './services/geminiService';
import { GeneratedImage, AspectRatio } from './types';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ImageViewer } from './components/ImageViewer';
import { InputControls } from './components/InputControls';

const STORAGE_KEY = 'vibegen_saved_vibes';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSavedData, setHasSavedData] = useState(false);

  // Check for saved data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0) {
        setHasSavedData(true);
      }
    }
  }, []);

  // Helper to safely write to storage with quota management
  const persistToStorage = (items: GeneratedImage[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setHasSavedData(items.length > 0);
    } catch (e: any) {
      if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        // If quota exceeded during a delete/update operation, we try to save a smaller subset
        const limit = Math.max(0, items.length - 4);
        if (limit > 0) {
          persistToStorage(items.slice(0, limit));
        }
      }
    }
  };

  const saveToStorage = (newImages: GeneratedImage[]) => {
    try {
      const existingJson = localStorage.getItem(STORAGE_KEY);
      let allImages: GeneratedImage[] = existingJson ? JSON.parse(existingJson) : [];
      
      // Prepend new images
      let updatedHistory = [...newImages, ...allImages];

      // Attempt to save
      try {
        persistToStorage(updatedHistory);
      } catch (e) {
        // Fallback logic is handled in persistToStorage recursion/logic if needed, 
        // but here we mainly want to ensure we try to save whatever we can.
        // The persistToStorage helper above handles the basic quota retry.
      }
    } catch (err) {
      console.error('Error saving to storage:', err);
    }
  };

  const removeFromStorage = (idToRemove: string) => {
    try {
      const existingJson = localStorage.getItem(STORAGE_KEY);
      if (existingJson) {
        const allImages: GeneratedImage[] = JSON.parse(existingJson);
        const updatedHistory = allImages.filter(img => img.id !== idToRemove);
        persistToStorage(updatedHistory);
      }
    } catch (err) {
      console.error('Error removing from storage:', err);
    }
  };

  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: GeneratedImage[] = JSON.parse(saved);
        setImages(prev => {
          // Avoid duplicates based on ID
          const existingIds = new Set(prev.map(img => img.id));
          const newUnique = parsed.filter(img => !existingIds.has(img.id));
          return [...newUnique, ...prev].sort((a, b) => b.createdAt - a.createdAt);
        });
      }
    } catch (err) {
      console.error('Error loading from storage:', err);
      setError('Failed to load saved vibes.');
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const urls = await generateWallpapers(prompt, aspectRatio);
      
      const newImages: GeneratedImage[] = urls.map(url => ({
        id: uuidv4(),
        url,
        prompt,
        aspectRatio,
        createdAt: Date.now(),
      }));

      // Prepend new images so they appear at the top
      setImages(prev => [...newImages, ...prev]);
      
      // Save to local storage
      saveToStorage(newImages);
      
      // Scroll to top smoothly
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err: any) {
      setError(err.message || "Failed to generate images. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, aspectRatio]);

  const handleRemix = (image: GeneratedImage) => {
    setPrompt(image.prompt);
    setAspectRatio(image.aspectRatio as AspectRatio);
    setSelectedImage(null); // Close modal
  };

  const handleDeleteImage = (id: string) => {
    // Remove from UI state
    setImages(prev => prev.filter(img => img.id !== id));
    
    // Remove from Storage
    removeFromStorage(id);
    
    // Close modal if open
    if (selectedImage?.id === id) {
      setSelectedImage(null);
    }
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all saved vibes? This cannot be undone.")) {
      setImages([]);
      localStorage.removeItem(STORAGE_KEY);
      setHasSavedData(false);
    }
  };

  return (
    <div className="min-h-screen pb-40 bg-black">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <i className="fas fa-bolt text-white text-sm"></i>
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            VibeGen
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {hasSavedData && (
            <>
              <button 
                onClick={handleClearAll}
                className="text-xs font-medium px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-full text-red-400 hover:text-red-300 transition-colors"
                title="Clear all history"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
              <button 
                onClick={loadFromStorage}
                className="text-xs font-medium px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-white/70 hover:text-white transition-colors flex items-center gap-2"
                title="Load previously saved vibes"
              >
                <i className="fas fa-history"></i>
                <span className="hidden sm:inline">Load Saved</span>
              </button>
            </>
          )}
          {images.length > 0 && (
              <span className="text-xs text-white/30 font-mono">{images.length} vibes</span>
          )}
        </div>
      </header>

      {/* Content Area */}
      <main className="p-4 max-w-3xl mx-auto">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
            <i className="fas fa-exclamation-circle"></i>
            {error}
          </div>
        )}

        {images.length === 0 && !isGenerating && !error ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center text-white/30 space-y-6">
            <div className="space-y-2">
              <i className="fas fa-wand-magic-sparkles text-5xl mb-4 opacity-40 animate-pulse"></i>
              <p className="text-xl font-medium text-white/60">Create your perfect vibe</p>
              <p className="text-sm max-w-xs mx-auto">
                Describe a scene, a feeling, or a style. We'll generate 4 custom wallpapers for you.
              </p>
            </div>
            
            {hasSavedData && (
              <button 
                onClick={loadFromStorage}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-full text-white/70 transition-all hover:scale-105 active:scale-95"
              >
                <i className="fas fa-history text-purple-400"></i>
                <span>Load previously saved vibes</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {images.map((img, index) => (
              <button
                key={img.id}
                onClick={() => setSelectedImage(img)}
                style={{ animationDelay: `${Math.min(index, 12) * 50}ms` }}
                className={`
                  relative group overflow-hidden rounded-xl bg-gray-800 transition-transform active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-purple-500
                  animate-pop-in
                  ${img.aspectRatio === '1:1' ? 'aspect-square' : ''}
                  ${img.aspectRatio === '9:16' ? 'aspect-[9/16]' : ''}
                  ${img.aspectRatio === '16:9' ? 'aspect-video' : ''}
                  ${img.aspectRatio === '3:4' ? 'aspect-[3/4]' : ''}
                  ${img.aspectRatio === '4:3' ? 'aspect-[4/3]' : ''}
                `}
              >
                <img
                  src={img.url}
                  alt={img.prompt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                   <p className="text-white text-xs font-medium truncate">{img.prompt}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Components */}
      <InputControls 
        prompt={prompt}
        setPrompt={setPrompt}
        aspectRatio={aspectRatio}
        setAspectRatio={setAspectRatio}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      {isGenerating && <LoadingOverlay />}

      {selectedImage && (
        <ImageViewer 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)}
          onRemix={handleRemix}
          onDelete={() => handleDeleteImage(selectedImage.id)}
        />
      )}
    </div>
  );
};

export default App;