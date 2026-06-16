/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  Thermometer, 
  Activity, 
  Calendar, 
  Sliders, 
  Info,
  CalendarCheck
} from 'lucide-react';
import { BatteryInfo, ChartDataPoint } from '../types';
import { motion } from 'motion/react';

interface BatteryChartsProps {
  battery: BatteryInfo;
}

export default function BatteryCharts({ battery }: BatteryChartsProps) {
  const [activePlot, setActivePlot] = useState<'level' | 'temp' | 'voltage'>('level');

  // Simulated continuous historic telemetry log database points
  const points: ChartDataPoint[] = [
    { time: '10:00', level: battery.charging ? Math.max(10, battery.level - 40) : Math.min(100, battery.level + 40), temperature: Math.max(22, battery.temperature - 5), voltage: Math.max(3400, battery.voltage - 300) },
    { time: '11:00', level: battery.charging ? Math.max(20, battery.level - 30) : Math.min(100, battery.level + 30), temperature: Math.max(24, battery.temperature - 3), voltage: Math.max(3500, battery.voltage - 200) },
    { time: '12:00', level: battery.charging ? Math.max(40, battery.level - 20) : Math.min(100, battery.level + 20), temperature: Math.max(28, battery.temperature - 1), voltage: Math.max(3700, battery.voltage - 100) },
    { time: '13:00', level: battery.charging ? Math.max(60, battery.level - 10) : Math.min(100, battery.level + 10), temperature: battery.temperature, voltage: battery.voltage },
    { time: '14:00', level: battery.level, temperature: battery.temperature, voltage: battery.voltage },
  ];

  // Helper values to draw custom smooth SVG paths
  const getDPath = () => {
    let minVal = 0, maxVal = 100;
    
    if (activePlot === 'temp') {
      minVal = 15;
      maxVal = 55;
    } else if (activePlot === 'voltage') {
      minVal = 3400;
      maxVal = 4400;
    }

    const width = 280;
    const height = 110;
    const padding = 15;
    
    const xStep = (width - padding * 2) / (points.length - 1);
    
    const mappedPoints = points.map((p, i) => {
      const val = activePlot === 'level' ? p.level : activePlot === 'temp' ? p.temperature : p.voltage;
      const x = padding + i * xStep;
      // Map val linearly to (height-padding) down to padding
      const fraction = (val - minVal) / (maxVal - minVal);
      const clampFraction = Math.max(0, Math.min(1, fraction));
      const y = height - padding - clampFraction * (height - padding * 2);
      return { x, y };
    });

    // Generate smooth cubic bezier string or standard lines
    let d = `M ${mappedPoints[0].x} ${mappedPoints[0].y}`;
    for (let i = 1; i < mappedPoints.length; i++) {
      const p = mappedPoints[i];
      d += ` L ${p.x} ${p.y}`;
    }
    return d;
  };

  const getOverlayValue = (p: ChartDataPoint) => {
    if (activePlot === 'level') return `${p.level}%`;
    if (activePlot === 'temp') return `${p.temperature.toFixed(1)}°C`;
    return `${(p.voltage / 1000).toFixed(2)}v`;
  };

  const getMetricIcon = () => {
    if (activePlot === 'level') return <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />;
    if (activePlot === 'temp') return <Thermometer className="w-4.5 h-4.5 text-orange-400" />;
    return <Activity className="w-4.5 h-4.5 text-sky-400" />;
  };

  const currentSelectionText = () => {
    if (activePlot === 'level') return `Capacity Load (${battery.level}% Current)`;
    if (activePlot === 'temp') return `Cell Thermals (${battery.temperature.toFixed(1)}°C Current)`;
    return `Electrode Voltage (${battery.voltage}mV Current)`;
  };

  return (
    <div className="flex-1 flex flex-col p-5 gap-5 pb-8 overflow-y-auto">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-white">Diagnostics History</h2>
        <p className="text-xs text-slate-400">Review chemical telemetry over time</p>
      </div>

      {/* Metric selection pill switcher */}
      <div className="bg-white/5 backdrop-blur-md border border-white/15 p-1 rounded-xl flex">
        <button
          onClick={() => setActivePlot('level')}
          className={`flex-1 text-2xs py-2 rounded-lg font-bold transition-all cursor-pointer ${
            activePlot === 'level' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          id="plot-select-level-btn"
        >
          Charge %
        </button>
        <button
          onClick={() => setActivePlot('temp')}
          className={`flex-1 text-2xs py-2 rounded-lg font-bold transition-all cursor-pointer ${
            activePlot === 'temp' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          id="plot-select-temp-btn"
        >
          Thermals °C
        </button>
        <button
          onClick={() => setActivePlot('voltage')}
          className={`flex-1 text-2xs py-2 rounded-lg font-bold transition-all cursor-pointer ${
            activePlot === 'voltage' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
          id="plot-select-voltage-btn"
        >
          Voltage V
        </button>
      </div>

      {/* SVG Canvas Frame wrapper */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300 select-none">
          <div className="flex items-center gap-1.5 capitalize">
            {getMetricIcon()}
            <span>{currentSelectionText()}</span>
          </div>
          <span className="text-[10px] text-slate-450 font-mono">Live telemetry plot</span>
        </div>

        {/* Custom Drawn SVG Graph */}
        <div className="relative w-full h-[120px] bg-slate-950/45 rounded-xl border border-white/5 p-1 flex items-center justify-center">
          
          {/* Static Grid lines inside SVG */}
          <div className="absolute inset-x-3 inset-y-4 flex flex-col justify-between pointer-events-none opacity-10">
            <div className="border-b border-white border-dashed w-full" />
            <div className="border-b border-white border-dashed w-full" />
            <div className="border-b border-white border-dashed w-full" />
          </div>

          <svg className="w-full h-full" viewBox="0 0 280 110" preserveAspectRatio="none">
            {/* Gradient fill */}
            <defs>
              <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                <stop 
                  offset="0%" 
                  stopColor={activePlot === 'level' ? '#34d399' : activePlot === 'temp' ? '#fbbf24' : '#38bdf8'} 
                  stopOpacity="0.25" 
                />
                <stop 
                  offset="100%" 
                  stopColor={activePlot === 'level' ? '#34d399' : activePlot === 'temp' ? '#fbbf24' : '#38bdf8'} 
                  stopOpacity="0.00" 
                />
              </linearGradient>
            </defs>

            {/* Path glow gradient fill */}
            <path
              d={`${getDPath()} L 265 95 L 15 95 Z`}
              fill="url(#chartGlow)"
              className="transition-all duration-300"
            />

            {/* Line plot */}
            <motion.path
              d={getDPath()}
              fill="none"
              stroke={activePlot === 'level' ? '#34d399' : activePlot === 'temp' ? '#fbbf24' : '#38bdf8'}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="transition-all duration-300"
            />

            {/* Data circles */}
            {points.map((p, i) => {
              let minVal = 0, maxVal = 100;
              if (activePlot === 'temp') { minVal = 15; maxVal = 55; }
              else if (activePlot === 'voltage') { minVal = 3400; maxVal = 4400; }

              const val = activePlot === 'level' ? p.level : activePlot === 'temp' ? p.temperature : p.voltage;
              const xStep = (280 - 15 * 2) / (points.length - 1);
              const x = 15 + i * xStep;
              const fraction = (val - minVal) / (maxVal - minVal);
              const clampFraction = Math.max(0, Math.min(1, fraction));
              const y = 110 - 15 - clampFraction * (110 - 15 * 2);

              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="4"
                  fill="#ffffff"
                  stroke={activePlot === 'level' ? '#34d399' : activePlot === 'temp' ? '#fbbf24' : '#38bdf8'}
                  strokeWidth="2"
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* Absolute labels on bottom */}
          <div className="absolute bottom-1 inset-x-4 flex justify-between text-[9px] font-mono text-slate-500">
            <span>{points[0].time}</span>
            <span>{points[1].time}</span>
            <span>{points[2].time}</span>
            <span>{points[3].time}</span>
            <span>{points[4].time}</span>
          </div>
        </div>

        {/* Dynamic value pills under the chart for precise reading */}
        <div className="grid grid-cols-5 gap-1 text-[9px] font-mono text-center">
          {points.map((p, i) => (
            <div key={i} className="bg-white/5 p-1 rounded border border-white/5">
              <span className="block text-slate-500">{p.time}</span>
              <span className="block font-bold mt-0.5 text-slate-200">{getOverlayValue(p)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Temperature Alert/Health Logs */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none">
          Cell Operating Margins
        </span>
        
        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-slate-200">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Optimal Zone (Normal Charging)
            </span>
            <span className="font-semibold text-emerald-400">15°C - 35°C</span>
          </div>
          <div className="flex justify-between items-center text-slate-200">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Elevated Zone (Safe Limit)
            </span>
            <span className="font-semibold text-amber-400">35°C - 45°C</span>
          </div>
          <div className="flex justify-between items-center text-slate-200">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-455" />
              Hazard Alert (Safety Cutoff)
            </span>
            <span className="font-semibold text-rose-400">&gt; 45°C</span>
          </div>
        </div>

        <div className="h-px bg-white/10 mt-1" />
        
        <p className="text-[10px] text-slate-450 select-none leading-relaxed italic">
          *Note: Chemical wear increases by approximately 2.3x for every 10°C rise in temperature above nominal 30°C. Keep your device cool during intensive charging operations.
        </p>
      </div>

    </div>
  );
}
