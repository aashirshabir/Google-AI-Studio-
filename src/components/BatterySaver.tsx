/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ToggleLeft, 
  Gauge, 
  Sun, 
  Smartphone, 
  Zap, 
  Check, 
  RefreshCw, 
  AlertCircle,
  EyeOff, 
  Lock
} from 'lucide-react';
import { BatteryInfo, PowerConsumer } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface BatterySaverProps {
  battery: BatteryInfo;
  isSaverOn: boolean;
  onToggleSaver: () => void;
  onUpdateSimVal: (key: keyof BatteryInfo, val: any) => void;
}

export default function BatterySaver({
  battery,
  isSaverOn,
  onToggleSaver,
  onUpdateSimVal
}: BatterySaverProps) {
  
  // Power Saver Config States
  const [cpuLimited, setCpuLimited] = useState<boolean>(false);
  const [reduceRefreshRate, setReduceRefreshRate] = useState<boolean>(false);
  const [disableAoD, setDisableAoD] = useState<boolean>(false);
  const [optimizeBrightness, setOptimizeBrightness] = useState<boolean>(false);
  const [backgroundStopped, setBackgroundStopped] = useState<boolean>(false);

  // Default battery consumers
  const [consumers, setConsumers] = useState<PowerConsumer[]>([
    { id: 'screen', name: 'AMOLED Display (Panel)', icon: '📱', percentage: 42, energyUsedMWh: 1680, category: 'hardware', isActive: true },
    { id: 'cellular', name: 'Simulated 5G Modem', icon: '📡', percentage: 22, energyUsedMWh: 880, category: 'hardware', isActive: true },
    { id: 'android', name: 'Android OS & System UI', icon: '🤖', percentage: 15, energyUsedMWh: 600, category: 'system', isActive: true },
    { id: 'apps', name: 'Background App Logs', icon: '💬', percentage: 13, energyUsedMWh: 520, category: 'app', isActive: true },
    { id: 'gps', name: 'Qualcomm Location (GPS)', icon: '📍', percentage: 8, energyUsedMWh: 320, category: 'hardware', isActive: true },
  ]);

  // Calculate simulated added hours depending on active eco modifiers
  const calculateSaverTimeExtension = () => {
    let extraMins = 0;
    if (isSaverOn) extraMins += 95; // primary CPU Governor throttle
    if (cpuLimited) extraMins += 45;
    if (reduceRefreshRate) extraMins += 30;
    if (disableAoD) extraMins += 35;
    if (optimizeBrightness) extraMins += 50;
    if (backgroundStopped) extraMins += 40;

    const baseHours = (battery.level * 0.15); // standard battery hours (e.g. 15 hours at 100%)
    const totalMins = Math.round(baseHours * 60 + extraMins);
    
    // Split into readable hours
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    
    return {
      hrs,
      mins,
      extraHrs: Math.floor(extraMins / 60),
      extraMins: extraMins % 60,
      totalWeight: extraMins
    };
  };

  const runtime = calculateSaverTimeExtension();

  const handleForceStopApps = () => {
    setBackgroundStopped(true);
    // Dynamically downscale background apps power consumption representation
    setConsumers(prev => 
      prev.map(c => {
        if (c.id === 'apps') {
          return { ...c, percentage: 3, energyUsedMWh: 120, name: 'Background App Logs (Optimized)' };
        }
        if (c.id === 'gps') {
          return { ...c, percentage: 2, energyUsedMWh: 80, name: 'Qualcomm Location (Restricted)' };
        }
        return c;
      })
    );
  };

  return (
    <div className="flex-1 flex flex-col p-5 gap-5 pb-8 overflow-y-auto">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-white">Power Optimizer</h2>
        <p className="text-xs text-slate-400">Optimize device settings to extend backup times</p>
      </div>

      {/* Dynamic Screen time remaining readout */}
      <div className="bg-white/5 border border-dashed border-white/20 rounded-2xl p-4 flex flex-col gap-2 relative backdrop-blur-md">
        <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-semibold">
          PROJECTED BACKUP RUNTIME
        </span>
        
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="text-3xl font-display font-semibold text-white">
            {runtime.hrs}h {runtime.mins}m
          </span>
          <span className="text-xs text-slate-300">Total Estimated</span>
        </div>

        {runtime.totalWeight > 0 && (
          <div className="text-emerald-400 text-[11px] font-medium flex items-center gap-1 mt-1">
            <Zap className="w-3.5 h-3.5 fill-current text-emerald-400" />
            <span>Settings adding +{runtime.totalWeight} minutes of phone usage!</span>
          </div>
        )}
      </div>

      {/* Main master Battery Saver toggle */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="text-sm font-semibold text-white flex items-center gap-1.5">
            <span>Primary Battery Saver</span>
            {isSaverOn && <span className="bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Active</span>}
          </div>
          <p className="text-slate-400 text-xs leading-normal mt-1">
            Minimizes simulated CPU background cycles, limits high performance, and limits location trackers.
          </p>
        </div>
        <button
          onClick={() => {
            onToggleSaver();
            // Automatically scale down power draw if turned on
            onUpdateSimVal('powerDraw', !isSaverOn ? -85 : -180);
          }}
          className={`relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            isSaverOn ? 'bg-emerald-600' : 'bg-white/10 border border-white/10'
          }`}
          id="toggle-master-saver-btn"
        >
          <span
            className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-slate-955 shadow-md ring-0 transition duration-200 ease-in-out ${
              isSaverOn ? 'translate-x-5.5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Fine-grain Battery Optimizer sliders / toggles */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none mb-1">
          Optimization Toggles
        </span>

        {/* Toggle 1: CPU Throttling */}
        <div 
          onClick={() => setCpuLimited(!cpuLimited)}
          className="flex items-center justify-between py-2 border-b border-white/5 cursor-pointer hover:bg-white/5 px-1 rounded-lg transition-colors"
          id="toggle-cpu-governor"
        >
          <div className="flex items-center gap-2.5">
            <Gauge className={`w-4 h-4 ${cpuLimited ? 'text-sky-400' : 'text-slate-450'}`} />
            <div>
              <span className="text-xs font-semibold block text-white/95">Throttle CPU core to 70%</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Reduces chip voltage draw (+45 mins)</span>
            </div>
          </div>
          <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
            cpuLimited ? 'bg-sky-600 border-sky-600 text-slate-950' : 'border-white/20 bg-transparent'
          }`}>
            {cpuLimited && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
          </div>
        </div>

        {/* Toggle 2: High Refresh Rate */}
        <div 
          onClick={() => setReduceRefreshRate(!reduceRefreshRate)}
          className="flex items-center justify-between py-2 border-b border-white/5 cursor-pointer hover:bg-white/5 px-1 rounded-lg transition-colors"
          id="toggle-refresh-rate-limit"
        >
          <div className="flex items-center gap-2.5">
            <RefreshCw className={`w-4 h-4 ${reduceRefreshRate ? 'text-sky-400' : 'text-slate-450'}`} />
            <div>
              <span className="text-xs font-semibold block text-white/95 font-sans">Cap screen refresh is 60Hz</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Smoothness throttled for longevity (+30 mins)</span>
            </div>
          </div>
          <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
            reduceRefreshRate ? 'bg-sky-600 border-sky-600 text-slate-950' : 'border-white/20 bg-transparent'
          }`}>
            {reduceRefreshRate && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
          </div>
        </div>

        {/* Toggle 3: AMOLED AoD */}
        <div 
          onClick={() => setDisableAoD(!disableAoD)}
          className="flex items-center justify-between py-2 border-b border-white/5 cursor-pointer hover:bg-white/5 px-1 rounded-lg transition-colors"
          id="toggle-aod-lock"
        >
          <div className="flex items-center gap-2.5">
            <Lock className={`w-4 h-4 ${disableAoD ? 'text-sky-400' : 'text-slate-450'}`} />
            <div>
              <span className="text-xs font-semibold block text-white/95">Turn off Simulated Always On Display</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Limits continuous stand-by drain (+35 mins)</span>
            </div>
          </div>
          <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
            disableAoD ? 'bg-sky-600 border-sky-600 text-slate-950' : 'border-white/20 bg-transparent'
          }`}>
            {disableAoD && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
          </div>
        </div>

        {/* Toggle 4: Adaptive Luminosity */}
        <div 
          onClick={() => setOptimizeBrightness(!optimizeBrightness)}
          className="flex items-center justify-between py-2 cursor-pointer hover:bg-white/5 px-1 rounded-lg transition-colors"
          id="toggle-smart-brightness"
        >
          <div className="flex items-center gap-2.5">
            <Sun className={`w-4 h-4 ${optimizeBrightness ? 'text-sky-400' : 'text-slate-450'}`} />
            <div>
              <span className="text-xs font-semibold block text-white/95">Cap OLED intensity limits</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Reduces heat dissipation from LEDs (+50 mins)</span>
            </div>
          </div>
          <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
            optimizeBrightness ? 'bg-sky-600 border-sky-600 text-slate-950' : 'border-white/20 bg-transparent'
          }`}>
            {optimizeBrightness && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
          </div>
        </div>

      </div>

      {/* Diagnostics App Consumption Lists */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Simulated App Current Draw
          </span>
          {!backgroundStopped && (
            <button 
              onClick={handleForceStopApps}
              className="text-[10px] text-rose-400 hover:text-rose-300 bg-rose-950/30 hover:bg-rose-950/50 border border-rose-500/20 px-2.5 py-1 rounded font-bold transition-all cursor-pointer shadow-sm"
              id="optimize-bg-consumers-btn"
            >
              Kill Background Apps
            </button>
          )}
        </div>

        <div className="space-y-3.5 mt-1.5">
          {consumers.map(item => (
            <div key={item.id} className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-sans tracking-wide">
                <div className="flex items-center gap-1.5 text-slate-200">
                  <span className="text-sm">{item.icon}</span>
                  <span className="font-medium text-[11px] truncate text-slate-200">{item.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-semibold">{item.percentage}%</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    item.category === 'hardware' 
                      ? 'bg-rose-500' 
                      : item.category === 'system' 
                        ? 'bg-slate-500' 
                        : 'bg-indigo-400'
                  }`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
