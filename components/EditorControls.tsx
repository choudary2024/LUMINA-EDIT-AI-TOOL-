
import React, { useState } from 'react';

interface EditorControlsProps {
  onEdit: (prompt: string) => void;
  isProcessing: boolean;
  disabled: boolean;
  onReset: () => void;
  onDownload: () => void;
}

const EditorControls: React.FC<EditorControlsProps> = ({ 
  onEdit, 
  isProcessing, 
  disabled, 
  onReset,
  onDownload 
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onEdit(prompt);
      setPrompt('');
    }
  };

  const suggestions = [
    "Add a retro 80s neon filter",
    "Remove the background person",
    "Make it a rainy night scene",
    "Add cinematic lens flare",
    "Turn it into an oil painting",
    "Enhance professional lighting"
  ];

  return (
    <div className="w-full space-y-6">
      <form onSubmit={handleSubmit} className="relative group">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your creative vision... (e.g., 'Add a dramatic sunset')"
          disabled={disabled || isProcessing}
          className="w-full bg-gray-900/50 border border-gray-700 focus:border-blue-500/50 rounded-2xl p-5 pr-16 min-h-[120px] text-gray-100 placeholder-gray-500 focus:outline-none transition-all resize-none shadow-2xl glass-panel disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || isProcessing || !prompt.trim()}
          className="absolute bottom-4 right-4 w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95"
        >
          {isProcessing ? (
            <i className="fa-solid fa-circle-notch fa-spin"></i>
          ) : (
            <i className="fa-solid fa-arrow-up"></i>
          )}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => setPrompt(s)}
            disabled={disabled || isProcessing}
            className="text-xs px-3 py-1.5 bg-gray-800/40 hover:bg-gray-700/60 border border-white/5 rounded-full text-gray-300 transition-colors disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-4 pt-4">
        <button
          onClick={onReset}
          disabled={disabled || isProcessing}
          className="flex-1 py-3 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-trash-can"></i>
          Clear Session
        </button>
        <button
          onClick={onDownload}
          disabled={disabled || isProcessing}
          className="flex-1 py-3 px-4 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-download"></i>
          Export Result
        </button>
      </div>
    </div>
  );
};

export default EditorControls;
