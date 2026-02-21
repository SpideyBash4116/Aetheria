/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WorldCanvas } from './components/WorldCanvas';
import { DivineConsole } from './components/DivineConsole';
import { Chronicles } from './components/Chronicles';
import { WorldState, DivineAction, ChronicleEntry } from './types';
import { evolveWorld } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Info } from 'lucide-react';

const INITIAL_STATE: WorldState = {
  age: 4,
  population: 25000000,
  temperature: 14,
  humidity: 58,
  stability: 92,
  biomes: ['Oceans', 'Continents', 'Lush Forests', 'Arid Deserts'],
  civilizationLevel: 'Tribal',
  civilizations: [
    {
      name: "Roman",
      description: "A disciplined society focused on engineering, law, and conquest.",
      traits: ["Disciplined", "Engineers", "Expansionist"],
      population: 5000000,
      techLevel: 25
    },
    {
      name: "Chinese",
      description: "An ancient civilization with deep philosophical roots and advanced bureaucracy.",
      traits: ["Philosophical", "Bureaucratic", "Inventive"],
      population: 8000000,
      techLevel: 28
    },
    {
      name: "Greek",
      description: "A collection of city-states celebrating art, philosophy, and early democracy.",
      traits: ["Artistic", "Philosophical", "Democratic"],
      population: 3000000,
      techLevel: 30
    }
  ],
  moons: [
    {
      id: 'luna-prime',
      name: 'Luna',
      age: 3,
      size: 12,
      color: '#cbd5e1',
      orbitRadius: 220,
      angle: Math.PI / 4
    }
  ],
  lastEvent: 'The Dawn of the Blue Marble',
};

export default function App() {
  const [worldState, setWorldState] = React.useState<WorldState>(INITIAL_STATE);
  const [chronicles, setChronicles] = React.useState<ChronicleEntry[]>([]);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [showIntro, setShowIntro] = React.useState(true);

  const handleDivineAction = async (action: DivineAction) => {
    setIsProcessing(true);
    try {
      const { newState, chronicle } = await evolveWorld(worldState, action);
      
      setWorldState(newState);
      setChronicles(prev => [
        ...prev,
        { ...chronicle, id: crypto.randomUUID() }
      ]);
    } catch (error) {
      console.error("Divine intervention failed", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500/30 overflow-hidden flex flex-col md:flex-row">
      {/* Left Pane: World Visualization */}
      <div className="flex-1 relative h-[50vh] md:h-screen border-r border-white/10">
        <WorldCanvas state={worldState} />
        
        {/* Floating Status Bar */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex justify-around items-center">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Temp</p>
            <p className="text-sm font-mono">{worldState.temperature}°C</p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Humidity</p>
            <p className="text-sm font-mono">{worldState.humidity}%</p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Stability</p>
            <p className="text-sm font-mono">{worldState.stability}%</p>
          </div>
        </div>
      </div>

      {/* Right Pane: Controls & Log */}
      <div className="w-full md:w-[450px] flex flex-col h-[50vh] md:h-screen bg-[#0a0a0a]">
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-hidden">
            <Chronicles entries={chronicles} />
          </div>
          
          <div className="bg-black/20 border-t border-white/10">
            <DivineConsole onAction={handleDivineAction} isProcessing={isProcessing} />
          </div>
        </div>
      </div>

      {/* Intro Overlay */}
      <AnimatePresence>
        {showIntro && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex items-center justify-center p-8"
          >
            <div className="max-w-lg text-center space-y-8">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1 }}
                className="inline-block p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20"
              >
                <Sparkles size={48} className="text-emerald-400" />
              </motion.div>
              
              <div className="space-y-4">
                <h1 className="text-5xl font-serif italic tracking-tight">Aetheria</h1>
                <p className="text-white/50 leading-relaxed font-light">
                  You are the Architect of a new reality. Through the five elements, you shall shape the destiny of a primordial world. Every action ripples through time. Every blessing has a cost.
                </p>
              </div>

              <button 
                onClick={() => setShowIntro(false)}
                className="px-8 py-4 bg-white text-black rounded-full font-bold uppercase tracking-[0.2em] text-xs hover:bg-emerald-400 transition-colors"
              >
                Awaken the World
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info Button */}
      <button 
        onClick={() => setShowIntro(true)}
        className="fixed top-6 right-6 z-40 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all"
      >
        <Info size={18} />
      </button>
    </div>
  );
}
