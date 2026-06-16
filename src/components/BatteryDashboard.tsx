/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Thermometer, 
  Cpu, 
  Flame, 
  ShieldAlert, 
  Sparkles, 
  Activity, 
  Zap, 
  HelpCircle, 
  TrendingUp,
  BatteryMedium
} from 'lucide-react';
import { BatteryInfo } from '../types';
import { motion } from 'motion/react';

interface BatteryDashboardProps {
  battery: BatteryInfo;
  isSimulatorOn: boolean;
  onUpdateSimVal: (key: keyof BatteryInfo, val: any) => void;
  triggerDiagnosticRun: () => void;
}

export default function BatteryDashboard({
  battery,
  isSimulatorOn,
  onUpdateSimVal,
  triggerDiagnosticRun
}: BatteryDashboardProps) {

  // Get color color coding matching temperature thresholds
  const getTempStatus = (temp: number) => {
    if (temp <= 35) return { text: 'Optimal (Cool)', color: 'text-sky-400 bg-sky-950/40 border-sky-850' };
    if (temp <= 42) return { text: 'Warm (Elevated)', color: 'text-amber-400 bg-amber-950/40 border-amber-850' };
    return { text: 'Overheating Safety Warning!', color: 'text-rose-400 bg-rose-950/40 border-rose-850 animate-pulse' };
  };

  // Get color coding for battery levels
  const getLevelColor = (lvl: number) => {
    if (lvl > 50) return 'text-emerald-400';
    if (lvl > 20) return 'text-amber-400';
    return 'text-rose-500 font-bold';
  };

  // Get dynamic runtime estimates
  const getRuntimeEstimate = () => {
    if (battery.charging) {
      if (battery.level >= 100) return 'Battery Fully Charged';
      const hoursRemaining = Math.max(0.1, (100 - battery.level) * 0.05); // Simulated fast speed
      const mins = Math.round((hoursRemaining % 1) * 60);
      const hrs = Math.floor(hoursRemaining);
      return `${hrs > 0 ? `${hrs}h ` : ''}${mins}m until full`;
    } else {
      // Discharging
      const hoursRemaining = (battery.level * 0.15) * (battery.temperature > 42 ? 0.7 : 1.0);
      const mins = Math.round((hoursRemaining % 1) * 60);
      const hrs = Math.floor(hoursRemaining);
      return `~ ${hrs > 0 ? `${hrs}h ` : ''}${mins}m remaining runtime`;
    }
  };

  const tempStatus = getTempStatus(battery.temperature);

  return (
    <div className="flex-1 flex flex-col p-5 gap-5 pb-8 overflow-y-auto">
      
      {/* Dynamic Ambient Ring Card - Styled with elite Glassmorphism */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] p-6 relative overflow-hidden flex flex-col items-center justify-center shadow-xl">
        
        {/* Subtle background animated gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />

        {/* Circular Ring Container */}
        <div className="relative w-44 h-44 flex items-center justify-center my-1 select-none">
          
          {/* External ring track */}
          <div className="absolute inset-0 rounded-full border-[10px] border-white/5" />

          {/* Color-changing Level SVG Arc Ring */}
          <svg className="w-full h-full transform -rotate-90 absolute">
            <circle
              cx="88"
              cy="88"
              r="78"
              stroke={
                battery.charging 
                  ? '#34d399' 
                  : battery.level <= 20 
                    ? '#f87171' 
                    : battery.level <= 50 
                      ? '#fbbf24' 
                      : '#34d399'
              }
              strokeWidth="9"
              fill="transparent"
              strokeDasharray={490}
              strokeDashoffset={490 - (490 * battery.level) / 100}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]"
            />
          </svg>

          {/* Center text values */}
          <div className="text-center z-10 flex flex-col items-center justify-center">
            
            {/* Battery charging dynamic floating zap icon */}
            {battery.charging && (
              <motion.div 
                animate={{ scale: [1, 1.15, 1], y: [0, -3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="mb-1 bg-emerald-500/15 text-emerald-400 p-1.5 rounded-full border border-emerald-500/30"
              >
                <Zap className="w-4 h-4 fill-current" />
              </motion.div>
            )}

            <span className="text-4xl font-display font-bold tracking-tight text-white leading-none">
              {battery.level}%
            </span>
            
            <span className="text-[10px] uppercase font-mono text-slate-400 tracking-widest font-semibold mt-1">
              SOH: {battery.healthPercentage}%
            </span>

            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white mt-2 border border-white/10 backdrop-blur-sm">
              {battery.health}
            </span>
          </div>

        </div>

        {/* Status text */}
        <div className="text-center z-10 mt-2">
          <p className="text-xs font-sans text-slate-200 font-medium tracking-wide">
            {getRuntimeEstimate()}
          </p>
          <p className="text-[11px] font-mono text-slate-400 mt-0.5">
            {battery.charging ? `Charging source: ${battery.source}` : `Operating on Battery power`}
          </p>
        </div>
      </div>

      {/* Primary Telemetry Grid with Frosted Glass Panels */}
      <div className="grid grid-cols-2 gap-3.5">
        
        {/* Metric Card: Thermals */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl flex flex-col gap-1 pr-1">
          <div className="flex items-center gap-1.5 text-slate-400 select-none">
            <Thermometer className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-semibold">Temperature</span>
          </div>
          <span className="text-lg font-display font-medium text-white tracking-tight mt-1">
            {battery.temperature.toFixed(1)} °C
          </span>
          <span className={`text-[10px] w-fit px-2 py-0.5 rounded font-medium mt-1 border text-center ${tempStatus.color.replace('bg-stone-955/40', 'bg-white/5 backdrop-blur-sm').replace('border-stone-850', 'border-white/5')}`}>
            {tempStatus.text}
          </span>
        </div>

        {/* Metric Card: Voltage */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold">Voltage</span>
          </div>
          <span className="text-lg font-display font-medium text-white tracking-tight mt-1">
            {(battery.voltage / 1000).toFixed(3)} V
          </span>
          <span className="text-[10px] text-slate-400 mt-1.5 font-mono">
            {battery.voltage} mV stable
          </span>
        </div>

        {/* Metric Card: Cycles */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-slate-400">
            <BatteryMedium className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-semibold">Charge Cycles</span>
          </div>
          <span className="text-lg font-display font-medium text-white mt-1">
            {battery.cycleCount} <span className="text-xs text-slate-400">cycles</span>
          </span>
          <span className="text-[10px] text-slate-400 mt-1.5 font-sans">
            Wear limit: 500 SOH
          </span>
        </div>

        {/* Metric Card: Capacity Ratio */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Cpu className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-semibold">Capacity Ratio</span>
          </div>
          <span className="text-base font-display font-medium text-white mt-1 leading-none">
            {battery.capacityCurrent} <span className="text-xs text-slate-450">of</span> {battery.capacityMax} <span className="text-[10px] text-slate-450">mAh</span>
          </span>
          <span className="text-[10px] text-slate-400 mt-2 font-mono">
            Type: {battery.technology}
          </span>
        </div>
      </div>

      {/* Diagnostics Quick Access Prompt */}
      <div className="bg-amber-500/10 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Health Assessment Required</span>
          </div>
          <p className="text-slate-300 text-xs leading-snug">
            Run a full 4-stage hardware diagnostics stress test to re-calibrate thermal coefficients.
          </p>
        </div>
        <button 
          onClick={triggerDiagnosticRun}
          className="bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-md hover:scale-105 active:scale-95"
          id="trigger-diag-quick-check"
        >
          Diagnose
        </button>
      </div>

      {/* Live Simulation Controls, visible ONLY when isSimulatorOn */}
      {isSimulatorOn && (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Simulation Parameters</span>
          </div>

          {/* Slider 1: level */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-350">Adjust charge level:</span>
              <span className="font-bold text-emerald-400">{battery.level}%</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="100" 
              value={battery.level}
              onChange={(e) => onUpdateSimVal('level', parseInt(e.target.value))}
              className="w-full accent-emerald-450 cursor-pointer h-1 bg-white/10 rounded-lg appearance-none"
              id="sim-adjust-level-range"
            />
          </div>

          {/* Slider 2: health wear */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-350">Adjust Health (SOH):</span>
              <span className="font-bold text-emerald-400">{battery.healthPercentage}%</span>
            </div>
            <input 
              type="range" 
              min="50" 
              max="100" 
              value={battery.healthPercentage}
              onChange={(e) => {
                const pct = parseInt(e.target.value);
                onUpdateSimVal('healthPercentage', pct);
                
                // Adjust verbal health category alongside percentage
                let category: any = 'Excellent';
                if (pct < 75) category = 'Service Required';
                else if (pct < 85) category = 'Fair';
                else if (pct < 95) category = 'Good';
                
                // Also scale capacity current accordingly
                const estCap = Math.round(battery.capacityMax * (pct / 100));
                onUpdateSimVal('health', category);
                onUpdateSimVal('capacityCurrent', estCap);
              }}
              className="w-full accent-emerald-450 cursor-pointer h-1 bg-white/10 rounded-lg appearance-none"
              id="sim-adjust-soh-range"
            />
          </div>

          {/* Slider 3: temperature */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-350">Thermal State:</span>
              <span className="font-bold text-emerald-400">{battery.temperature.toFixed(1)} °C</span>
            </div>
            <input 
              type="range" 
              min="15" 
              max="55" 
              step="0.5"
              value={battery.temperature}
              onChange={(e) => {
                const temp = parseFloat(e.target.value);
                onUpdateSimVal('temperature', temp);
                // Dynamically modify voltage based on temp and level to make simulator extremely realistic
                const baseVoltage = 3600 + (battery.level * 6);
                const voltageFluctuation = Math.round((temp - 30) * 4);
                onUpdateSimVal('voltage', baseVoltage + voltageFluctuation);
              }}
              className="w-full accent-emerald-450 cursor-pointer h-1 bg-white/10 rounded-lg appearance-none"
              id="sim-adjust-temp-range"
            />
          </div>

          {/* Charging Toggles */}
          <div className="flex items-center gap-3 justify-between bg-white/5 p-2.5 rounded-xl border border-white/5">
            <span className="text-xs font-semibold text-slate-300">Charging state:</span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  onUpdateSimVal('charging', !battery.charging);
                  onUpdateSimVal('source', !battery.charging ? 'AC Charger' : 'Battery');
                  onUpdateSimVal('powerDraw', !battery.charging ? 2400 : -180);
                }}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  battery.charging ? 'bg-emerald-500 text-slate-950 font-bold shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
                id="sim-toggle-charging"
              >
                {battery.charging ? '🔌 Charging: ON' : '🔋 Charging: OFF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
