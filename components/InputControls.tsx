import React from 'react';
import { AspectRatio, ASPECT_RATIOS } from '../types';

interface InputControlsProps {
  prompt: string;
  setPrompt: (val: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (val: AspectRatio) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const STYLE_PRESETS = [
  "Cyberpunk", "Lo-fi", "Minimalist", "Studio Ghibli", 
  "Synthwave", "Abstract", "Nature", "Watercolor", 
  "Oil Painting", "Space", "Neon", "Dark Fantasy"
];

const RANDOM_PROMPTS = [
  "A futuristic city floating in the clouds, golden hour lighting, dreamlike atmosphere",
  "A cozy cabin in a snowy forest, warm window light, 8k resolution, photorealistic",
  "Abstract geometric shapes with neon glowing edges, deep purple and blue gradient background",
  "A cute robot gardener watering plants in a greenhouse, vivid colors, pixar style",
  "A lone samurai standing on a cliff overlooking a stormy ocean, ukiyo-e art style",
  "Crystalline cavern with glowing mushrooms and underground river, cinematic lighting"
];

export const InputControls: React.FC<InputControlsProps> = ({
  prompt,
  setPrompt,
  aspectRatio,
  setAspectRatio,
  onGenerate,
  isGenerating
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onGenerate();
    }
  };

  const handlePresetClick = (style: string) => {
    const newPrompt = prompt.trim() ? `${prompt}, ${style}` : style;
    setPrompt(newPrompt);
  };

  const handleRandomPrompt = () => {
    const random = RANDOM_PROMPTS[Math.floor(Math.random() * RANDOM_PROMPTS.length)];
    setPrompt(random);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-xl border-t border-white/10 p-4 z-40 pb-safe">
      <div className="max-w-3xl mx-auto space-y-3">
        
        {/* Aspect Ratio Selector */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio.value}
              onClick={() => setAspectRatio(ratio.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap
                ${aspectRatio === ratio.value 
                  ? 'bg-white text-black shadow-lg shadow-white/10' 
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'}`}
            >
              <i className={`fas ${ratio.icon}`}></i>
              {ratio.label}
            </button>
          ))}
        </div>

        {/* Style Presets */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mask-linear-fade">
          {STYLE_PRESETS.map((style) => (
            <button
              key={style}
              onClick={() => handlePresetClick(style)}
              className="px-3 py-1 bg-white/5 hover:bg-purple-500/20 border border-white/10 hover:border-purple-500/50 rounded-full text-xs text-white/70 hover:text-white transition-all whitespace-nowrap"
            >
              {style}
            </button>
          ))}
        </div>

        {/* Prompt Input */}
        <div className="relative flex gap-2">
          <div className="relative flex-1 group">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your vibe..."
              className="w-full bg-black/50 border border-white/10 rounded-2xl pl-4 pr-12 py-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              disabled={isGenerating}
            />
            
            {/* Random Dice Button */}
            <button
              onClick={handleRandomPrompt}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-purple-400 transition-colors p-2"
              title="Surprise me"
              disabled={isGenerating}
            >
              <i className="fas fa-dice-five"></i>
            </button>
          </div>
          
          <button
            onClick={onGenerate}
            disabled={isGenerating || !prompt.trim()}
            className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 shadow-lg
              ${!prompt.trim() || isGenerating 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-br from-purple-600 to-pink-600 text-white hover:shadow-purple-500/25 active:scale-95'}`}
          >
            {isGenerating ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className="fas fa-arrow-up"></i>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};