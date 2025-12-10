import React, { useState } from 'react';
import { TreeTheme, AnimationState, GarlandMode } from '../types';

interface ControlsProps {
  isGarlandOn: boolean;
  toggleGarland: () => void;
  onThemeGenerate: (mood: string) => Promise<void>;
  currentTheme: TreeTheme;
  animationState: AnimationState;
  garlandMode: GarlandMode;
  setGarlandMode: (mode: GarlandMode) => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  isGarlandOn, 
  toggleGarland, 
  onThemeGenerate, 
  currentTheme,
  animationState,
  garlandMode,
  setGarlandMode
}) => {
  const [moodInput, setMoodInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (moodInput.trim()) {
      onThemeGenerate(moodInput);
      setMoodInput('');
    }
  };

  const modes: { id: GarlandMode; label: string }[] = [
    { id: 'classic', label: 'Класика' },
    { id: 'solid', label: 'Соло' },
    { id: 'rainbow', label: 'Веселка' },
    { id: 'twinkle', label: 'Іскри' },
  ];

  return (
    <div className={`absolute bottom-0 left-0 right-0 md:left-4 md:bottom-4 md:right-auto md:w-80 transition-all duration-300 z-10 ${isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-3rem)] md:translate-y-0'}`}>
      <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-t-xl md:rounded-xl p-4 text-white shadow-2xl">
        
        {/* Mobile Toggle Handle */}
        <div 
          className="md:hidden w-full flex justify-center pb-2 mb-2 border-b border-white/10 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="w-12 h-1.5 bg-gray-500 rounded-full"></div>
        </div>

        <h1 className="text-xl font-bold mb-1 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
          DevFlash Tree
        </h1>
        <p className="text-xs text-gray-400 mb-4">Interactive WebGL Christmas Experience</p>

        {/* Garland Toggle */}
        <div className="flex items-center justify-between mb-4 bg-white/5 p-3 rounded-lg">
          <span className="font-medium text-sm">Гірлянда (Garland)</span>
          <button
            onClick={toggleGarland}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
              isGarlandOn ? 'bg-green-600' : 'bg-gray-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isGarlandOn ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Garland Modes */}
        {isGarlandOn && (
          <div className="mb-4">
             <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">
              Режим (Mode)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setGarlandMode(mode.id)}
                  className={`text-xs py-1.5 px-1 rounded-md transition-all border ${
                    garlandMode === mode.id
                      ? 'bg-green-600 border-green-500 text-white font-bold shadow-[0_0_10px_rgba(34,197,94,0.4)]'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI Theme Generator */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider">
            Магія AI (AI Magic Theme)
          </label>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={moodInput}
              onChange={(e) => setMoodInput(e.target.value)}
              placeholder="Настрій (напр. Кіберпанк)..."
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
              disabled={animationState === AnimationState.Generating}
            />
            <button
              type="submit"
              disabled={animationState === AnimationState.Generating || !moodInput.trim()}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg px-3 py-2 transition-colors flex items-center justify-center"
            >
              {animationState === AnimationState.Generating ? (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
            </button>
          </form>

          {/* Current Theme Display */}
          <div className="bg-white/5 rounded-lg p-3 border border-white/5 mt-2">
            <div className="flex justify-between items-center mb-2">
               <span className="text-xs text-gray-400">Поточна тема:</span>
               <span className="text-xs font-bold text-green-400">{currentTheme.name}</span>
            </div>
            
            <div className="flex gap-1 h-2 rounded-full overflow-hidden mb-2">
              {currentTheme.colors.map((c, i) => (
                <div key={i} className="flex-1 h-full" style={{ backgroundColor: c }} />
              ))}
            </div>
            
            {currentTheme.message && (
              <p className="text-xs italic text-gray-300 border-l-2 border-green-500 pl-2">
                "{currentTheme.message}"
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Controls;
