import React from 'react';
import { Element, DivineAction } from '../types';
import { Flame, Droplets, Wind, Mountain, Sparkles, Zap, Heart, Skull, ArrowUpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DivineConsoleProps {
  onAction: (action: DivineAction) => void;
  isProcessing: boolean;
}

const ELEMENTS: { name: Element; icon: React.ReactNode; color: string }[] = [
  { name: 'Fire', icon: <Flame size={18} />, color: 'bg-orange-500' },
  { name: 'Water', icon: <Droplets size={18} />, color: 'bg-blue-500' },
  { name: 'Air', icon: <Wind size={18} />, color: 'bg-slate-300' },
  { name: 'Earth', icon: <Mountain size={18} />, color: 'bg-emerald-700' },
  { name: 'Life', icon: <Sparkles size={18} />, color: 'bg-pink-500' },
];

const POWERS: { type: DivineAction['type']; icon: React.ReactNode; label: string; target?: DivineAction['target'] }[] = [
  { type: 'Bless', icon: <Heart size={18} />, label: 'Bless' },
  { type: 'Smite', icon: <Zap size={18} />, label: 'Smite' },
  { type: 'Nurture', icon: <ArrowUpCircle size={18} />, label: 'Nurture' },
  { type: 'Corrupt', icon: <Skull size={18} />, label: 'Corrupt' },
  { type: 'Evolve', icon: <Sparkles size={18} />, label: 'Evolve' },
  { type: 'CreateLife', icon: <Sparkles size={18} />, label: 'Create Life' },
  { type: 'LaunchObject', icon: <Mountain size={18} />, label: 'Launch Asteroid', target: 'Asteroid' },
  { type: 'LaunchObject', icon: <Mountain size={18} />, label: 'Launch Planetoid', target: 'Planetesimal' },
];

export const DivineConsole: React.FC<DivineConsoleProps> = ({ onAction, isProcessing }) => {
  const [selectedElement, setSelectedElement] = React.useState<Element>('Earth');

  const handlePower = (power: typeof POWERS[0]) => {
    if (isProcessing) return;
    onAction({
      type: power.type,
      element: selectedElement,
      target: power.target,
      description: `The Creator ${power.label.toLowerCase()}s the world through the essence of ${selectedElement}.`,
    });
  };

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-4">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold">Elemental Attunement</h3>
        <div className="flex gap-3">
          {ELEMENTS.map((el) => (
            <button
              key={el.name}
              onClick={() => setSelectedElement(el.name)}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all border border-white/10",
                selectedElement === el.name ? cn(el.color, "text-white scale-110 border-white/40 shadow-lg shadow-black/50") : "bg-white/5 text-white/40 hover:bg-white/10"
              )}
              title={el.name}
            >
              {el.icon}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold">Divine Manifestations</h3>
        <div className="grid grid-cols-2 gap-3">
          {POWERS.map((power, idx) => (
            <button
              key={idx}
              disabled={isProcessing}
              onClick={() => handlePower(power)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 transition-all text-sm font-medium",
                isProcessing ? "opacity-30 cursor-not-allowed" : "bg-white/5 text-white/80 hover:bg-white/10 hover:border-white/20 active:scale-95"
              )}
            >
              <span className="text-white/40">{power.icon}</span>
              {power.label}
            </button>
          ))}
        </div>
      </div>

      {isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-emerald-400 font-bold animate-pulse"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Weaving the tapestry of fate...
        </motion.div>
      )}
    </div>
  );
};
