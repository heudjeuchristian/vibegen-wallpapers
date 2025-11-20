import React from 'react';

const phrases = [
  "Dreaming up pixels...",
  "Consulting the vibe council...",
  "Mixing colors...",
  "Rendering reality...",
  "Applying aesthetic filters..."
];

export const LoadingOverlay: React.FC = () => {
  const [phrase, setPhrase] = React.useState(phrases[0]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setPhrase(phrases[Math.floor(Math.random() * phrases.length)]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full blur-xl bg-purple-500/40 animate-pulse"></div>
        <div className="w-16 h-16 border-4 border-t-purple-500 border-r-transparent border-b-pink-500 border-l-transparent rounded-full animate-spin relative z-10"></div>
      </div>
      <p className="mt-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 font-medium text-lg animate-pulse">
        {phrase}
      </p>
    </div>
  );
};