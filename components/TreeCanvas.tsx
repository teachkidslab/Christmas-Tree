import React, { useEffect, useRef } from 'react';
import { Particle, TreeTheme, GarlandMode } from '../types';

interface TreeCanvasProps {
  isGarlandOn: boolean;
  theme: TreeTheme;
  rotationSpeed: number;
  garlandMode: GarlandMode;
}

const TreeCanvas: React.FC<TreeCanvasProps> = ({ isGarlandOn, theme, rotationSpeed, garlandMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const requestRef = useRef<number>();
  const angleRef = useRef<number>(0);

  // Configuration
  const PARTICLE_COUNT = 1800;
  const TREE_HEIGHT = 600;
  const TREE_BASE_RADIUS = 250;
  const TREE_COLOR = '#0f380f'; // Dark green base
  const TREE_HIGHLIGHT = '#2d6a2d'; // Lighter green
  const FOCAL_LENGTH = 800;

  // Initialize Particles
  useEffect(() => {
    const newParticles: Particle[] = [];
    
    // Create Tree Body
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Golden angle for spiral distribution
      const y = (i / PARTICLE_COUNT) * TREE_HEIGHT - (TREE_HEIGHT / 2);
      
      // FIX: Inverted radius logic so the tree is wide at bottom (positive Y) and narrow at top (negative Y)
      // Top of tree (y = -300) should have radius 0
      // Bottom of tree (y = 300) should have radius TREE_BASE_RADIUS
      const radius = ((y + TREE_HEIGHT / 2) / TREE_HEIGHT) * TREE_BASE_RADIUS;
      
      const angle = i * 2.39996; // Golden angle in radians approx
      const r = radius * Math.sqrt(Math.random()); // Even distribution in circle
      
      const x = r * Math.cos(angle);
      const z = r * Math.sin(angle);

      // 20% chance to be a "light" (garland)
      const isLight = Math.random() < 0.15;

      newParticles.push({
        x, y, z,
        baseX: x, baseY: y, baseZ: z,
        color: isLight ? '#ffffff' : (Math.random() > 0.5 ? TREE_COLOR : TREE_HIGHLIGHT),
        size: Math.random() * 2 + 1,
        isLight,
        flashOffset: Math.random() * 100
      });
    }

    // Add Star on top
    newParticles.push({
      x: 0, y: -TREE_HEIGHT / 2 - 10, z: 0,
      baseX: 0, baseY: -TREE_HEIGHT / 2 - 10, baseZ: 0,
      color: '#FFD700',
      size: 8,
      isLight: true,
      flashOffset: 0
    });

    particlesRef.current = newParticles;
  }, []);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mouse Interaction
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        mouseRef.current = {
          x: e.clientX - rect.left - canvasRef.current.width / 2,
          y: e.clientY - rect.top - canvasRef.current.height / 2
        };
      }
    };
    
    // Touch support for mobile
    const handleTouchMove = (e: TouchEvent) => {
      if (canvasRef.current && e.touches[0]) {
         const rect = canvasRef.current.getBoundingClientRect();
         mouseRef.current = {
           x: e.touches[0].clientX - rect.left - canvasRef.current.width / 2,
           y: e.touches[0].clientY - rect.top - canvasRef.current.height / 2
         };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Animation Loop
  useEffect(() => {
    const animate = (time: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2 + 50; // Push tree down a bit

      angleRef.current += rotationSpeed;
      const cos = Math.cos(angleRef.current);
      const sin = Math.sin(angleRef.current);

      // Sort particles by Z depth so particles in front draw on top of back ones
      const particlesToDraw = particlesRef.current.map(p => {
        // Rotate around Y axis
        const rotX = p.baseX * cos - p.baseZ * sin;
        const rotZ = p.baseX * sin + p.baseZ * cos;
        
        // 3D Projection
        const scale = FOCAL_LENGTH / (FOCAL_LENGTH + rotZ);
        const x2d = rotX * scale + centerX;
        const y2d = p.baseY * scale + centerY;

        return { ...p, x2d, y2d, scale, rotZ };
      }).sort((a, b) => b.rotZ - a.rotZ);

      particlesToDraw.forEach(p => {
        // Interaction Logic: Distance from mouse
        const dx = mouseRef.current.x - (p.x2d - centerX);
        const dy = mouseRef.current.y - (p.y2d - centerY);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const mouseRadius = 100;

        let finalColor = p.color;
        let finalSize = p.size * p.scale;

        // Garland / Lights Logic
        if (p.isLight && p.size < 8) { // Don't change the star drastically
          if (isGarlandOn) {
            
            switch (garlandMode) {
              case 'rainbow': {
                // Rainbow moving downwards
                const hue = (p.baseY + time * 0.1) % 360;
                finalColor = `hsl(${hue}, 100%, 60%)`;
                
                // Add simple twinkle to rainbow
                if (Math.sin(time * 0.01 + p.flashOffset) > 0.9) {
                  ctx.globalCompositeOperation = 'lighter';
                  finalSize *= 1.3;
                } else {
                  ctx.globalCompositeOperation = 'source-over';
                }
                break;
              }
              
              case 'solid': {
                // Solid color (first color of theme) with gentle pulsing
                finalColor = theme.colors[0];
                const pulse = (Math.sin(time * 0.003 + p.flashOffset * 0.1) + 1) / 2;
                // Modulate opacity slightly for "breathing" effect
                ctx.globalAlpha = 0.6 + pulse * 0.4;
                ctx.globalCompositeOperation = 'source-over';
                break;
              }

              case 'twinkle': {
                // Fast random sparkles on theme colors
                // Base state: theme color
                const themeColorIndex = Math.floor(p.flashOffset) % theme.colors.length;
                finalColor = theme.colors[themeColorIndex];
                
                // Random sharp flash
                // Use a seeded random-ish function based on time to make it deterministic but chaotic
                const fastTime = time * 0.02;
                const noise = Math.sin(fastTime + p.flashOffset * 10) * Math.cos(fastTime * 0.5 + p.flashOffset);
                
                if (noise > 0.8) {
                  finalColor = '#ffffff'; // White sparkle
                  finalSize *= 1.5;
                  ctx.globalCompositeOperation = 'lighter';
                  ctx.shadowBlur = 15;
                  ctx.shadowColor = '#ffffff';
                } else {
                  ctx.globalCompositeOperation = 'source-over';
                  ctx.shadowBlur = 0;
                }
                break;
              }

              case 'classic':
              default: {
                // Original logic: Cycle theme colors
                const themeColorIndex = Math.floor((p.flashOffset + time * 0.002) % theme.colors.length);
                finalColor = theme.colors[themeColorIndex];
                
                // Twinkle effect
                const twinkle = Math.sin(time * 0.005 + p.flashOffset);
                if (twinkle > 0.8) {
                  finalSize *= 1.5;
                  ctx.globalCompositeOperation = 'lighter'; // Glow effect
                } else {
                  ctx.globalCompositeOperation = 'source-over';
                }
                break;
              }
            }

          } else {
             // Lights off - dim white or invisible
             finalColor = '#1f2937'; 
             ctx.globalCompositeOperation = 'source-over';
             ctx.globalAlpha = 1;
          }
        }

        // Mouse Hover Interaction (overrides garland mode temporarily)
        if (dist < mouseRadius) {
          finalColor = '#ffffff'; // Bright white on hover
          finalSize *= 1.2;
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1;
        } else if (!p.isLight) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
        }

        // Draw Particle
        ctx.beginPath();
        ctx.arc(p.x2d, p.y2d, Math.max(0, finalSize), 0, Math.PI * 2);
        ctx.fillStyle = finalColor;
        ctx.fill();

        // Reset global alpha
        ctx.globalAlpha = 1;

        // Extra glow for lights when on (ShadowBlur is expensive, use sparingly or for all lights if optimized)
        if (p.isLight && isGarlandOn && garlandMode !== 'twinkle') { 
           // Twinkle mode handles its own shadow
           ctx.shadowBlur = 8;
           ctx.shadowColor = finalColor;
        } else if (garlandMode !== 'twinkle') {
           ctx.shadowBlur = 0;
        }
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isGarlandOn, theme, rotationSpeed, garlandMode]);

  return (
    <div ref={containerRef} className="w-full h-full absolute top-0 left-0 bg-gray-900 overflow-hidden touch-none">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};

export default TreeCanvas;
