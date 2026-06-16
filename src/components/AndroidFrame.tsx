/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ReactNode, useState, useEffect } from 'react';
import { 
  Wifi, 
  Battery, 
  BatteryCharging, 
  Clock, 
  RotateCcw,
  Sliders,
  ChevronLeft,
  Circle,
  Square,
  Sparkles,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

interface AndroidFrameProps {
  children: ReactNode;
  batteryLevel: number;
  isCharging: boolean;
  isSaverOn: boolean;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onPowerToggle: () => void;
  isSimulatorOn: boolean;
  toggleSimulator: () => void;
}

export default function AndroidFrame({
  children,
  batteryLevel,
  isCharging,
  isSaverOn,
  onVolumeUp,
  onVolumeDown,
  onPowerToggle,
  isSimulatorOn,
  toggleSimulator
}: AndroidFrameProps) {
  const [currentTime, setCurrentTime] = useState<string>('12:00 PM');
  const [networkCarrier, setNetworkCarrier] = useState<string>('Pixel Connect');
  const [isScreenLocked, setIsScreenLocked] = useState<boolean>(false);

  // Time ticker
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    
    updateClock();
    const interval = setInterval(updateClock, 30000); // update every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col xl:flex-row items-center justify-center gap-8 p-4 lg:p-8 max-w-7xl mx-auto w-full select-none relative z-10 animate-fade-in">
      
      {/* Simulation Info Sidebar Panel for desktop screens - styled as Frosted Glass */}
      <div className="w-full xl:w-80 flex flex-col gap-5 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-white leading-tight">Control Desk</h2>
            <p className="text-xs text-slate-400 font-sans">Hardware triggers & options</p>
          </div>
        </div>

        <div className="h-px bg-white/10 my-1" />

        {/* Simulator Toggle */}
        <div className="flex flex-col gap-2 bg-white/5 p-4 rounded-2xl border border-white/5 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/90">API Simulator</span>
            <button
              onClick={toggleSimulator}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isSimulatorOn ? 'bg-emerald-600' : 'bg-white/10'
              }`}
              id="simulator-toggle-btn"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  isSimulatorOn ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <p className="text-xs text-slate-400 font-sans leading-relaxed mt-1">
            {isSimulatorOn 
              ? "✓ Simulator Active: Adjust levels overlay on slide controls and side buttons." 
              : "⚠ System Live API: Reading true local client battery hooks. Enable simulator to prototype test cases."}
          </p>
        </div>

        {/* Hardware side keys */}
        <div className="flex flex-col gap-3 bg-white/5 p-4 border border-white/5 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Device Keys</span>
          <div className="flex flex-col gap-2 text-xs text-slate-300">
            <div className="flex items-center justify-between">
              <span className="font-mono bg-white/10 px-2 py-1 rounded border border-white/10 text-white font-semibold">Vol + Key</span>
              <span>Charge level +5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono bg-white/10 px-2 py-1 rounded border border-white/10 text-white font-semibold">Vol - Key</span>
              <span>Discharge level -5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono bg-white/10 px-2 py-1 rounded border border-white/10 text-slate-200">Power Key</span>
              <span>Standby Toggle</span>
            </div>
          </div>
        </div>

        {/* Device Info */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white/90">
            <Info className="w-4 h-4 text-emerald-400" />
            <span>PowerCore Virtual Specs</span>
          </div>
          <div className="text-xs text-slate-400 space-y-1.5 font-sans">
            <div className="flex justify-between border-b border-white/5 pb-1"><span>Model:</span> <span className="font-medium text-white">Pixel Glass Edition</span></div>
            <div className="flex justify-between border-b border-white/5 pb-1"><span>OS:</span> <span className="font-medium text-white">Android 14 (AOSP)</span></div>
            <div className="flex justify-between"><span>Core:</span> <span className="font-medium text-white">Tensor Glass Hub</span></div>
          </div>
        </div>
      </div>

      {/* Main Core Android Phone Shell */}
      <div className="relative">
        
        {/* Physical Volume Up button */}
        <button 
          onClick={onVolumeUp}
          disabled={!isSimulatorOn}
          className={`absolute left-[-4px] top-32 w-[4px] h-12 bg-white/20 rounded-l transition-all border-r border-white/10 active:translate-x-[2px] cursor-pointer z-10 ${
            !isSimulatorOn ? 'opacity-20 cursor-not-allowed' : 'hover:bg-emerald-500'
          }`}
          title="Phys Volume Up (Sim Mode Only)"
          id="hardware-vol-up-btn"
        />

        {/* Physical Volume Down button */}
        <button 
          onClick={onVolumeDown}
          disabled={!isSimulatorOn}
          className={`absolute left-[-4px] top-48 w-[4px] h-12 bg-white/20 rounded-l transition-all border-r border-white/10 active:translate-x-[2px] cursor-pointer z-10 ${
            !isSimulatorOn ? 'opacity-20 cursor-not-allowed' : 'hover:bg-red-500'
          }`}
          title="Phys Volume Down (Sim Mode Only)"
          id="hardware-vol-down-btn"
        />

        {/* Physical Power Button */}
        <button 
          onClick={() => {
            onPowerToggle();
            setIsScreenLocked(!isScreenLocked);
          }}
          className="absolute right-[-4px] top-40 w-[4px] h-14 bg-white/30 rounded-r border-l border-white/10 hover:bg-white/50 transition-all active:translate-x-[-2px] cursor-pointer z-10"
          title="Phys Power Button"
          id="hardware-power-btn"
        />

        {/* Outer Phone Bezel Frame - Styled as magnificent glowing Frosted Glass frame */}
        <div className="w-[360px] h-[740px] bg-white/5 backdrop-blur-3xl rounded-[48px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border border-white/15 flex flex-col justify-between overflow-hidden relative">
          
          {/* Internal LCD Display screen - Translucent backed */}
          <div className="w-full h-full bg-slate-950/40 backdrop-blur-2xl rounded-[34px] border border-white/5 overflow-hidden flex flex-col justify-between relative">
            
            {/* BLACKOUT Screen overlay when locked */}
            {isScreenLocked && (
              <div 
                className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex flex-col items-center justify-center cursor-pointer"
                onClick={() => setIsScreenLocked(false)}
                id="locked-screen-cover"
              >
                <div className="text-slate-500 font-sans text-xs mb-3 animate-pulse">Power Locked</div>
                <div className="text-3xl font-display font-light text-white mb-1">{currentTime}</div>
                <div className="text-sm font-sans text-slate-300 font-medium flex items-center gap-1">
                  {batteryLevel}%
                  {isCharging && <BatteryCharging className="w-4 h-4 text-emerald-400 inline" />}
                </div>
                <div className="text-slate-400 text-[10px] mt-16 border border-white/10 bg-white/5 px-3.5 py-1.5 rounded-full hover:bg-white/10 transition-colors">
                  Tap to Unlock UI
                </div>
              </div>
            )}

            {/* Android Status Bar Container */}
            <div className="w-full flex justify-between items-center px-6 pt-3 pb-1 text-xs text-white bg-white/5 border-b border-white/5 z-30 select-none">
              
              {/* Carrier & Time Info */}
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold tracking-wide text-white/95">{currentTime.split(' ')[0]}</span>
                <span className="hidden sm:inline text-[9px] px-1 py-0.5 rounded bg-white/10 font-sans tracking-tight text-white/70">
                  {networkCarrier}
                </span>
              </div>

              {/* Camera Punchhole */}
              <div className="absolute left-1/2 transform -translate-x-1/2 top-2.5 w-6 h-6 bg-slate-950 rounded-full border border-white/10 z-40 shadow-inner flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-blue-900/60 rounded-full" />
              </div>

              {/* Connectivity Status Icons */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-white/90">
                  <Wifi className="w-3.5 h-3.5 fill-current" />
                  <span className="text-[10px] font-semibold tracking-tighter">5G</span>
                </div>
                
                {/* Dynamically charging or Standard Battery Status Bar Icon */}
                <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full border border-white/10 font-sans">
                  {isCharging ? (
                    <BatteryCharging className="w-3.5 h-3.5 text-emerald-400 fill-current animate-pulse" />
                  ) : (
                    <Battery className={`w-3.5 h-3.5 ${batteryLevel <= 15 ? 'text-red-400' : 'text-slate-100'} fill-current`} />
                  )}
                  <span className="text-[10px] font-bold text-white/95">{batteryLevel}%</span>
                </div>
              </div>
            </div>

            {/* Main Inside Content Display Slot */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-950/20 text-slate-100 flex flex-col relative" id="app-window-body">
              {children}
            </div>

            {/* Android System Footer Navigation bar */}
            <div className="w-full h-11 bg-slate-950/60 backdrop-blur-md flex items-center justify-around text-slate-400 border-t border-white/5 px-8 z-30 select-none">
              <button 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('android-back'));
                }}
                className="p-2.5 hover:text-white transition-colors active:scale-90"
                title="Back"
                id="android-nav-back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('android-home'));
                }}
                className="p-2.5 hover:text-white transition-colors active:scale-95 flex items-center justify-center"
                title="Home Dashboard"
                id="android-nav-home"
              >
                <Circle className="w-4.5 h-4.5 stroke-[3px]" />
              </button>
              
              <button 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('android-recents'));
                }}
                className="p-2.5 hover:text-white transition-colors active:scale-90 flex items-center justify-center"
                title="Recents Tasks"
                id="android-nav-recents"
              >
                <Square className="w-4 h-4 stroke-[2.5px]" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
