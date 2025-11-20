export interface GeneratedImage {
  id: string;
  url: string; // Data URL
  prompt: string;
  aspectRatio: string;
  createdAt: number;
}

export type AspectRatio = '9:16' | '16:9' | '1:1' | '3:4' | '4:3';

export const ASPECT_RATIOS: { value: AspectRatio; label: string; icon: string }[] = [
  { value: '9:16', label: 'Mobile', icon: 'fa-mobile-alt' },
  { value: '1:1', label: 'Square', icon: 'fa-square' },
  { value: '16:9', label: 'Desktop', icon: 'fa-desktop' },
  { value: '3:4', label: 'Portrait', icon: 'fa-portrait' },
];

export interface GenerationConfig {
  prompt: string;
  aspectRatio: AspectRatio;
}