
import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg neon-border">
              <i className="fa-solid fa-wand-magic-sparkles text-white text-xl"></i>
            </div>
            <span className="text-xl font-extrabold tracking-tight gradient-text">
              LUMINA EDIT AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <span className="text-sm font-medium text-gray-400 hover:text-white transition-colors cursor-pointer">Explore</span>
            <span className="text-sm font-medium text-gray-400 hover:text-white transition-colors cursor-pointer">Tutorials</span>
            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-sm font-semibold transition-all">
              Join Community
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
