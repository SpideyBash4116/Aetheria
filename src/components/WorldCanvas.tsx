import React from 'react';
import { Stage, Layer, Circle, Rect, Group, Ring, Arc } from 'react-konva';
import { WorldState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ZoomIn, ZoomOut, RotateCcw, Users, Info } from 'lucide-react';

interface WorldCanvasProps {
  state: WorldState;
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({ state }) => {
  const [dimensions, setDimensions] = React.useState({ width: 0, height: 0 });
  const [camera, setCamera] = React.useState({ x: 0, y: 0, scale: 1 });
  const [showCivDetails, setShowCivDetails] = React.useState(false);
  const [impactPulse, setImpactPulse] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (state.lastEvent.toLowerCase().includes('impact') || state.lastEvent.toLowerCase().includes('launch')) {
      setImpactPulse(1);
      const timer = setTimeout(() => setImpactPulse(0), 1000);
      return () => clearTimeout(timer);
    }
  }, [state.lastEvent]);

  React.useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const w = containerRef.current.offsetWidth;
        const h = containerRef.current.offsetHeight;
        setDimensions({ width: w, height: h });
        setCamera(prev => ({ ...prev, x: w / 2, y: h / 2 }));
      }
    };

    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    const oldScale = camera.scale;
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - camera.x) / oldScale,
      y: (pointer.y - camera.y) / oldScale,
    };

    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;

    setCamera({
      scale: Math.max(0.1, Math.min(newScale, 10)),
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const resetCamera = () => {
    setCamera({ x: dimensions.width / 2, y: dimensions.height / 2, scale: 1 });
  };

  // Visual constants based on state
  const worldColor = state.temperature > 20 ? '#f59e0b' : state.temperature < -20 ? '#60a5fa' : '#10b981';
  const waterColor = state.humidity > 70 ? '#1e40af' : '#3b82f6';
  const lifeCount = Math.min(Math.floor(state.population / 100), 50);
  const planetRadius = Math.min(dimensions.width, dimensions.height) * 0.3;

  return (
    <div ref={containerRef} className="w-full h-full bg-slate-950 overflow-hidden relative">
      {/* Background Stars */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-pulse" />
        <div className="absolute top-3/4 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-700" />
        <div className="absolute top-1/2 left-3/4 w-1 h-1 bg-white rounded-full animate-pulse delay-1000" />
      </div>

      <Stage
        width={dimensions.width}
        height={dimensions.height}
        onWheel={handleWheel}
        draggable
        onDragEnd={(e) => setCamera(prev => ({ ...prev, x: e.target.x(), y: e.target.y() }))}
        x={camera.x}
        y={camera.y}
        scaleX={camera.scale}
        scaleY={camera.scale}
      >
        <Layer>
          {/* Impact Pulse */}
          {impactPulse > 0 && (
            <Circle
              x={0}
              y={0}
              radius={planetRadius * 2}
              stroke="#fff"
              strokeWidth={20}
              opacity={0.5}
              scaleX={impactPulse}
              scaleY={impactPulse}
            />
          )}

          {/* The World Core */}
          <Circle
            x={0}
            y={0}
            radius={planetRadius}
            fill={worldColor}
            shadowBlur={50}
            shadowColor={worldColor}
            opacity={0.8}
          />

          {/* Lifeform Pulse */}
          {state.population > 0 && (
            <Circle
              x={0}
              y={0}
              radius={planetRadius * 1.02}
              stroke="#10b981"
              strokeWidth={2}
              opacity={0.4}
              dash={[10, 5]}
            />
          )}

          {/* Atmosphere/Water Ring */}
          <Circle
            x={0}
            y={0}
            radius={planetRadius * 1.05}
            stroke={waterColor}
            strokeWidth={state.humidity / 5}
            opacity={0.3}
          />

          {/* Life Particles / Civilization Lights */}
          {Array.from({ length: lifeCount }).map((_, i) => {
            const angle = (i / lifeCount) * Math.PI * 2;
            const r = planetRadius * (0.5 + Math.random() * 0.4);
            const hasCiv = state.civilizations.length > 0;
            return (
              <Circle
                key={i}
                x={Math.cos(angle) * r}
                y={Math.sin(angle) * r}
                radius={hasCiv ? 2 : 1}
                fill={hasCiv ? "#fbbf24" : "#fff"}
                opacity={0.8}
                shadowBlur={hasCiv ? 5 : 0}
                shadowColor="#fbbf24"
              />
            );
          })}

          {/* Moons and Impact Rings */}
          {state.moons.map((moon) => {
            const x = Math.cos(moon.angle) * moon.orbitRadius;
            const y = Math.sin(moon.angle) * moon.orbitRadius;

            if (moon.age < 3) {
              // Debris Ring
              return (
                <Group key={moon.id}>
                  <Ring
                    x={0}
                    y={0}
                    innerRadius={moon.orbitRadius - 5}
                    outerRadius={moon.orbitRadius + 5}
                    fill={moon.color}
                    opacity={0.2}
                  />
                  {Array.from({ length: 12 }).map((_, i) => (
                    <Circle
                      key={i}
                      x={Math.cos(moon.angle + i * 0.5) * moon.orbitRadius}
                      y={Math.sin(moon.angle + i * 0.5) * moon.orbitRadius}
                      radius={2}
                      fill={moon.color}
                      opacity={0.5}
                    />
                  ))}
                </Group>
              );
            }

            // Formed Moon
            return (
              <Circle
                key={moon.id}
                x={x}
                y={y}
                radius={moon.size}
                fill={moon.color}
                shadowBlur={10}
                shadowColor={moon.color}
              />
            );
          })}
        </Layer>
      </Stage>

      {/* Camera Controls */}
      <div className="absolute bottom-24 right-8 flex flex-col gap-2">
        <button
          onClick={() => setCamera(prev => ({ ...prev, scale: prev.scale * 1.2 }))}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all"
        >
          <ZoomIn size={18} />
        </button>
        <button
          onClick={() => setCamera(prev => ({ ...prev, scale: prev.scale / 1.2 }))}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all"
        >
          <ZoomOut size={18} />
        </button>
        <button
          onClick={resetCamera}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* Civilization Button */}
      {state.civilizations.length > 0 && (
        <button
          onClick={() => setShowCivDetails(!showCivDetails)}
          className="absolute top-24 left-8 flex items-center gap-3 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold uppercase tracking-widest hover:bg-amber-500/30 transition-all"
        >
          <Users size={14} />
          View Civilizations ({state.civilizations.length})
        </button>
      )}

      {/* Civilization Details Overlay */}
      <AnimatePresence>
        {showCivDetails && state.civilizations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute top-36 left-8 w-80 max-h-[60vh] overflow-y-auto bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 scrollbar-hide"
          >
            {state.civilizations.map((civ, idx) => (
              <div key={idx} className="space-y-3 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                <div className="space-y-1">
                  <h3 className="text-amber-400 font-serif text-xl italic">{civ.name}</h3>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest">Level {civ.techLevel} Civilization • Pop: {civ.population.toLocaleString()}</p>
                </div>
                <p className="text-xs text-white/70 leading-relaxed italic">
                  "{civ.description}"
                </p>
                <div className="flex flex-wrap gap-2">
                  {civ.traits.map((trait, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[9px] uppercase tracking-tighter text-white/50">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay Info */}
      <div className="absolute top-8 left-8 text-white/50 font-mono text-xs uppercase tracking-widest pointer-events-none">
        <p>Age: {state.age} Eons</p>
        <p>Civ: {state.civilizationLevel}</p>
        <p>Pop: {state.population.toLocaleString()}</p>
        <p>Moons: {state.moons.length}</p>
      </div>
    </div>
  );
};
