# VibeGen Wallpapers

VibeGen is a mobile-first web application that generates stunning, AI-powered phone and desktop wallpapers based on your text descriptions. It leverages Google's latest Imagen models to create high-quality aesthetics tailored to your specific "vibe".

## Features

- **AI Image Generation**: Create 4 unique variations of wallpapers using text prompts (powered by `imagen-4.0-generate-001`).
- **Smart Inputs**: 
    - **Style Presets**: Quickly add styles like "Cyberpunk", "Lo-fi", or "Ghibli" with one tap.
    - **Surprise Me**: Use the Dice button to generate random, high-quality prompts.
- **Aspect Ratio Control**: Support for multiple formats including:
  - Mobile (9:16)
  - Desktop (16:9)
  - Square (1:1)
  - Portrait (3:4)
- **History & Persistence**: Automatically saves your generated vibes to your browser's local storage.
- **Manage Gallery**: 
  - Delete individual images.
  - Clear entire history.
  - Reload saved history on demand.
- **Full Screen Viewer & Sharing**: 
  - Tap any image to view it in high resolution.
  - **Native Share**: Share images directly to social media or other apps (Mobile).
  - **Download**: Save images directly to your device.
- **Remix**: Easily reuse the prompt and settings of a previous image to generate new variations.
- **Responsive Design**: Optimized for mobile devices with a sleek, dark-mode aesthetic.

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Google GenAI SDK (`@google/genai`)
- **Icons**: FontAwesome

## Setup

1.  **API Key**: This application requires a valid Google GenAI API key with access to the Imagen models. The key is accessed via `process.env.API_KEY`.
2.  **Running**: Serve the root directory with a static file server. The application uses ES modules and imports React/ReactDOM from a CDN, so no build step is strictly required for development if your environment handles the imports correctly (as configured in `index.html` importmap).

## Usage

1.  **Enter a Prompt**: Type a description, use the **Dice** button for a random idea, or tap a **Style Chip** to enhance your prompt.
2.  **Select Ratio**: Choose the aspect ratio that fits your target device.
3.  **Generate**: Hit the arrow button and wait for the AI to dream up your wallpapers.
4.  **Interact**: 
    - Click an image to zoom in.
    - Use the **Share** button to send it to friends.
    - Click "Download" to save.
    - Click "Remix" to load that prompt back into the input bar.
    - Click the Trash icon to delete an image.

## License

MIT