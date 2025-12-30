
import React, { useState, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import EditorControls from './components/EditorControls';
import { ImageState, ProcessingStatus } from './types';
import { editImage } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageState>({
    original: null,
    edited: null,
    history: []
  });

  const [status, setStatus] = useState<ProcessingStatus>({
    isProcessing: false,
    message: '',
    error: null
  });

  const [compareMode, setCompareMode] = useState<'side' | 'overlay'>('overlay');
  const [sliderPosition, setSliderPosition] = useState(50);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImages({
        original: base64,
        edited: null,
        history: []
      });
      setStatus({ ...status, error: null });
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = async (prompt: string) => {
    const sourceImage = images.edited || images.original;
    if (!sourceImage) return;

    setStatus({
      isProcessing: true,
      message: 'Harnessing neural networks for cinematic rendering...',
      error: null
    });

    try {
      const result = await editImage(sourceImage, prompt);
      setImages(prev => ({
        ...prev,
        edited: result,
        history: [result, ...prev.history].slice(0, 10)
      }));
      setStatus({ isProcessing: false, message: '', error: null });
    } catch (err: any) {
      setStatus({
        isProcessing: false,
        message: '',
        error: err.message || 'Failed to edit image. The scene might be too complex for the current model.'
      });
    }
  };

  const resetAll = () => {
    setImages({ original: null, edited: null, history: [] });
    setStatus({ isProcessing: false, message: '', error: null });
  };

  const downloadResult = () => {
    const link = document.createElement('a');
    link.href = images.edited || images.original || '';
    link.download = 'lumina-edit-ai.png';
    link.click();
  };

  return (
    <div className="min-h-screen pt-16 pb-12 px-4 flex flex-col items-center">
      <Navbar />

      <main className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        {/* Workspace Area */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="relative aspect-video w-full glass-panel rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5 flex items-center justify-center group">
            {!images.original ? (
              <div className="flex flex-col items-center text-center p-12">
                <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-cloud-arrow-up text-blue-500 text-3xl"></i>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Upload Your Canvas</h2>
                <p className="text-gray-400 max-w-sm mb-8">
                  Select a high-resolution photo to begin your cinematic AI journey.
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  ref={fileInputRef}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95"
                >
                  Choose File
                </button>
              </div>
            ) : (
              <div className="relative w-full h-full">
                {images.edited && compareMode === 'overlay' ? (
                  <div className="relative w-full h-full overflow-hidden cursor-ew-resize select-none"
                       onMouseMove={(e) => {
                         const rect = e.currentTarget.getBoundingClientRect();
                         setSliderPosition(((e.clientX - rect.left) / rect.width) * 100);
                       }}>
                    <img src={images.edited} alt="Edited" className="absolute inset-0 w-full h-full object-contain" />
                    <div 
                      className="absolute inset-0 w-full h-full overflow-hidden" 
                      style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                    >
                      <img src={images.original} alt="Original" className="w-full h-full object-contain" />
                    </div>
                    {/* Slider Line */}
                    <div 
                      className="absolute top-0 bottom-0 w-1 bg-white shadow-xl z-10"
                      style={{ left: `${sliderPosition}%` }}
                    >
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-blue-600 text-blue-600">
                        <i className="fa-solid fa-arrows-left-right text-xs"></i>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full p-4">
                    <div className="relative flex flex-col gap-2">
                      <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/50 backdrop-blur-md rounded-md text-[10px] uppercase tracking-widest font-bold text-white">Original</span>
                      <img src={images.original} alt="Original" className="w-full h-full object-contain rounded-xl bg-black/20" />
                    </div>
                    <div className="relative flex flex-col gap-2">
                      <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-blue-600/50 backdrop-blur-md rounded-md text-[10px] uppercase tracking-widest font-bold text-white">Processed</span>
                      {images.edited ? (
                        <img src={images.edited} alt="Edited" className="w-full h-full object-contain rounded-xl bg-black/20" />
                      ) : (
                        <div className="w-full h-full bg-gray-900/50 border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center text-gray-600 font-medium">
                          Waiting for edit...
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Status Overlay */}
                {status.isProcessing && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
                    <div className="relative w-24 h-24 mb-6">
                      <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xl font-bold text-white mb-2 animate-pulse">{status.message}</p>
                    <p className="text-gray-400 text-sm">Powered by Gemini 2.5 Flash</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Comparison Toggle */}
          {images.original && images.edited && (
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => setCompareMode('overlay')}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${compareMode === 'overlay' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                Slider View
              </button>
              <button 
                onClick={() => setCompareMode('side')}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${compareMode === 'side' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                Split View
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Controls */}
        <div className="lg:col-span-4 flex flex-col gap-8 h-full">
          <div className="glass-panel p-6 rounded-3xl space-y-8 flex-1">
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Prompt Intelligence</h3>
              <EditorControls 
                onEdit={handleEdit} 
                isProcessing={status.isProcessing} 
                disabled={!images.original}
                onReset={resetAll}
                onDownload={downloadResult}
              />
            </div>

            {status.error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm flex items-start gap-3">
                <i className="fa-solid fa-triangle-exclamation mt-1"></i>
                <p>{status.error}</p>
              </div>
            )}

            {/* History Preview */}
            {images.history.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Creative Iterations</h4>
                <div className="grid grid-cols-3 gap-3">
                  {images.history.map((hist, i) => (
                    <button 
                      key={i} 
                      onClick={() => setImages(prev => ({ ...prev, edited: hist }))}
                      className="aspect-square rounded-xl overflow-hidden border border-white/5 hover:border-blue-500/50 transition-all active:scale-95"
                    >
                      <img src={hist} alt={`History ${i}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel p-6 rounded-3xl">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Model Specs</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Core Architecture</span>
                <span className="text-blue-400 font-mono">Gemini 2.5 Flash</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Processing Mode</span>
                <span className="text-blue-400 font-mono">Image-to-Image</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Output Quality</span>
                <span className="text-blue-400 font-mono">Cinematic 8K Textures</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto pt-12 text-gray-600 text-xs text-center">
        <p>&copy; 2024 Lumina Edit AI. For artistic and commercial prototyping. Please review API terms before use.</p>
      </footer>
    </div>
  );
};

export default App;
