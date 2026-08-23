import React, { useState, useRef } from 'react';
import { Box, Eye, RotateCw, ZoomIn, ZoomOut, Sparkles, RefreshCw } from 'lucide-react';

interface Pseudo3DViewerProps {
  imageUrl: string;
  toolName?: string;
  imageType?: '2D' | '3D';
  allowToggle?: boolean;
  className?: string;
  heightClass?: string;
}

export const Pseudo3DViewer: React.FC<Pseudo3DViewerProps> = ({
  imageUrl,
  toolName = 'Alat',
  imageType = '3D',
  allowToggle = true,
  className = '',
  heightClass = 'h-64 sm:h-80'
}) => {
  const [currentMode, setCurrentMode] = useState<'2D' | '3D'>(imageType);
  const [rotateX, setRotateX] = useState<number>(0);
  const [rotateY, setRotateY] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (currentMode !== '3D' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotY = ((x - centerX) / centerX) * 22; // max 22deg
    const rotX = -((y - centerY) / centerY) * 22;

    setRotateX(rotX);
    setRotateY(rotY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!autoRotate) {
      setRotateX(0);
      setRotateY(0);
    }
  };

  const handleReset = () => {
    setRotateX(0);
    setRotateY(0);
    setZoom(1);
    setAutoRotate(false);
  };

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Visual Canvas Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        className={`relative w-full ${heightClass} bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-700/60 flex items-center justify-center p-4 transition-all duration-300`}
        style={{ perspective: currentMode === '3D' ? '1000px' : 'none' }}
      >
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#33415518_1px,transparent_1px),linear-gradient(to_bottom,#33415518_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Dynamic lighting sheen in 3D mode */}
        {currentMode === '3D' && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-40 bg-gradient-to-tr from-transparent via-cyan-400/10 to-blue-500/20"
            style={{
              transform: `translate(${rotateY * 2}px, ${-rotateX * 2}px)`
            }}
          />
        )}

        {/* Mode Tag & Floating Badges */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 text-xs font-semibold rounded-full flex items-center gap-1.5 shadow-md ${
              currentMode === '3D'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white border border-cyan-400/40 animate-pulse'
                : 'bg-slate-800 text-slate-200 border border-slate-700'
            }`}
          >
            {currentMode === '3D' ? <Sparkles className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            Mode {currentMode}
          </span>
          {currentMode === '3D' && (
            <span className="hidden sm:inline-flex px-2 py-0.5 text-[11px] font-medium bg-slate-800/80 text-slate-300 rounded-md border border-slate-700 backdrop-blur-sm">
              Gerakkan kursor untuk efek 3D
            </span>
          )}
        </div>

        {/* 3D / 2D Image Box */}
        <div
          className={`relative max-w-full max-h-full flex items-center justify-center transition-transform ${
            isHovered ? 'duration-75' : 'duration-300 ease-out'
          }`}
          style={{
            transform:
              currentMode === '3D'
                ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${zoom}) translateZ(20px)`
                : `scale(${zoom})`,
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Depth Drop Shadow */}
          {currentMode === '3D' && (
            <div
              className="absolute -bottom-6 w-3/4 h-8 bg-black/60 blur-xl rounded-full pointer-events-none transition-transform"
              style={{
                transform: `scale(${1 + zoom * 0.2}) translate(${rotateY * -1}px, ${rotateX}px)`
              }}
            />
          )}

          <img
            src={imageUrl}
            alt={toolName}
            referrerPolicy="no-referrer"
            className="max-h-[220px] sm:max-h-[260px] w-auto object-contain rounded-xl shadow-2xl border border-white/10 ring-1 ring-white/10 pointer-events-none"
          />
        </div>

        {/* Floating Quick Controls at Bottom */}
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-700 shadow-lg">
          {allowToggle && (
            <button
              type="button"
              onClick={() => setCurrentMode(currentMode === '3D' ? '2D' : '3D')}
              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-cyan-300 hover:bg-slate-700 transition flex items-center gap-1"
              title="Ganti Mode 2D/3D"
            >
              <Box className="w-3.5 h-3.5" />
              {currentMode === '3D' ? 'Ke 2D' : 'Ke 3D'}
            </button>
          )}

          {currentMode === '3D' && (
            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              className={`p-1.5 rounded-lg text-xs transition ${
                autoRotate ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title="Putar Otomatis"
            >
              <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setZoom((prev) => Math.min(prev + 0.15, 1.8))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs transition"
            title="Perbesar"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setZoom((prev) => Math.max(prev - 0.15, 0.7))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs transition"
            title="Perkecil"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 text-xs transition"
            title="Reset Sudut & Ukuran"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
