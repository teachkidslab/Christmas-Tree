import React, { useState, useCallback } from 'react';
import TreeCanvas from './components/TreeCanvas';
import Controls from './components/Controls';
import { generateTheme } from './services/geminiService';
import { TreeTheme, AnimationState, GarlandMode } from './types';

// Default Theme
const DEFAULT_THEME: TreeTheme = {
  name: "Classic Christmas",
  colors: ["#ff0000", "#ffd700", "#0000ff", "#ffffff", "#ff00ff"], // Classic multicolor
  message: "Веселих свят та щасливого Нового року!"
};

const App: React.FC = () => {
  const [isGarlandOn, setIsGarlandOn] = useState(true);
  const [garlandMode, setGarlandMode] = useState<GarlandMode>('classic');
  const [currentTheme, setCurrentTheme] = useState<TreeTheme>(DEFAULT_THEME);
  const [animationState, setAnimationState] = useState<AnimationState>(AnimationState.Idle);
  
  // Rotation speed of the tree
  const [rotationSpeed] = useState(0.003);

  const toggleGarland = () => setIsGarlandOn(prev => !prev);

  const handleThemeGenerate = useCallback(async (mood: string) => {
    setAnimationState(AnimationState.Generating);
    try {
      const newTheme = await generateTheme(mood);
      setCurrentTheme(newTheme);
      setIsGarlandOn(true); // Auto turn on lights to show new colors
      // If we are in rainbow mode, user might not see the new theme colors immediately, 
      // so maybe switch back to classic or keep as is? Let's keep as is but user sees toast/info.
      // Or auto-switch to classic to show the new colors:
      setGarlandMode('classic'); 
      setAnimationState(AnimationState.Idle);
    } catch (e) {
      console.error(e);
      setAnimationState(AnimationState.Error);
      setTimeout(() => setAnimationState(AnimationState.Idle), 3000);
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-gray-900 overflow-hidden font-sans">
      {/* Background Ambience (Subtle gradient) */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-[#0a1a10] to-gray-900 pointer-events-none" />

      {/* Main Canvas */}
      <TreeCanvas 
        isGarlandOn={isGarlandOn} 
        theme={currentTheme}
        rotationSpeed={rotationSpeed}
        garlandMode={garlandMode}
      />

      {/* UI Layer */}
      <Controls 
        isGarlandOn={isGarlandOn} 
        toggleGarland={toggleGarland}
        onThemeGenerate={handleThemeGenerate}
        currentTheme={currentTheme}
        animationState={animationState}
        garlandMode={garlandMode}
        setGarlandMode={setGarlandMode}
      />

      {/* Social Credit / Title (as seen in screenshot reference) */}
      <div className="absolute top-4 left-4 text-white/50 text-xs pointer-events-none z-0">
        <p>Interactive Christmas Tree</p>
      </div>
    </div>
  );
};

export default App;
