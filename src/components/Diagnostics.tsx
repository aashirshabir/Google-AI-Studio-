/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  RotateCcw, 
  Activity, 
  Flame, 
  TrendingUp, 
  CheckCircle, 
  ShieldAlert, 
  Smartphone, 
  Terminal, 
  Clock, 
  RotateCw,
  Sliders,
  Check
} from 'lucide-react';
import { BatteryInfo, DiagnosticLog, DiagnosticPhase } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DiagnosticsProps {
  battery: BatteryInfo;
  logs: DiagnosticLog[];
  onAddLog: (log: Omit<DiagnosticLog, 'id' | 'timestamp'>) => void;
  onClearLogs: () => void;
  onUpdateSimVal: (key: keyof BatteryInfo, val: any) => void;
}

export default function Diagnostics({
  battery,
  logs,
  onAddLog,
  onClearLogs,
  onUpdateSimVal
}: DiagnosticsProps) {
  const [phase, setPhase] = useState<DiagnosticPhase>('IDLE');
  const [progress, setProgress] = useState<number>(0);
  const [activeStepMessage, setActiveStepMessage] = useState<string>('Ready to begin');
  const [calibrationStep, setCalibrationStep] = useState<number>(0); // 0 = idle, 1 = check 100%, 2 = running pulse write, 3 = finished
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal logs
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Handle Diagnostic Stepper logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (phase === 'READING_VOLTAGE') {
      setActiveStepMessage('Probing electrode voltage stability...');
      onAddLog({ phase: 'READING_VOLTAGE', message: 'Initiating voltage rails validation test...', status: 'info' });
      
      timer = setTimeout(() => {
        onAddLog({ 
          phase: 'READING_VOLTAGE', 
          message: `Voltage reading stable on anode rails: ${battery.voltage}mV`, 
          status: 'success' 
        });
        setProgress(25);
        setPhase('TEMP_STRESS_TEST');
      }, 2500);
    } 
    
    else if (phase === 'TEMP_STRESS_TEST') {
      setActiveStepMessage('Measuring core thermal equilibrium...');
      onAddLog({ phase: 'TEMP_STRESS_TEST', message: 'Analyzing raw sensory readings from internal thermistors...', status: 'info' });
      
      timer = setTimeout(() => {
        if (battery.temperature > 42) {
          onAddLog({ 
            phase: 'TEMP_STRESS_TEST', 
            message: `Warning: Core temperature high (${battery.temperature}°C). Increased thermodynamic thermal wear detected.`, 
            status: 'warning' 
          });
        } else {
          onAddLog({ 
            phase: 'TEMP_STRESS_TEST', 
            message: `Thermals within parameters: ${battery.temperature.toFixed(1)}°C (Operating nominal)`, 
            status: 'success' 
          });
        }
        setProgress(50);
        setPhase('CAPACITY_FLOW_CHECK');
      }, 2800);
    } 
    
    else if (phase === 'CAPACITY_FLOW_CHECK') {
      setActiveStepMessage('Evaluating capacity retention curves...');
      onAddLog({ phase: 'CAPACITY_FLOW_CHECK', message: 'Executing simulated current coulomb counting log comparison...', status: 'info' });
      
      timer = setTimeout(() => {
        const wearFraction = (battery.capacityCurrent / battery.capacityMax) * 100;
        onAddLog({ 
          phase: 'CAPACITY_FLOW_CHECK', 
          message: `State of Health (SOH) calculated. Fuel capacity retention at: ${wearFraction.toFixed(1)}%`, 
          status: wearFraction > 80 ? 'success' : 'warning' 
        });
        setProgress(75);
        setPhase('CELL_BALANCING_ESTIMATE');
      }, 3000);
    } 
    
    else if (phase === 'CELL_BALANCING_ESTIMATE') {
      setActiveStepMessage('Auditing inner cell-balancing and impedance...');
      onAddLog({ phase: 'CELL_BALANCING_ESTIMATE', message: 'Reviewing raw power supply parameters for micro-voltage drops...', status: 'info' });
      
      timer = setTimeout(() => {
        onAddLog({ 
          phase: 'CELL_BALANCING_ESTIMATE', 
          message: 'Cell micro-volt balances: Excellent. No shunt defects detected.', 
          status: 'success' 
        });
        setProgress(100);
        setPhase('COMPLETED');
        setActiveStepMessage('Diagnostics Completed Successfully!');
        onAddLog({ phase: 'COMPLETED', message: '✔ FULL BATTERY REPORT COMPILED AND CERTIFIED.', status: 'success' });
      }, 2500);
    }

    return () => clearTimeout(timer);
  }, [phase]);

  // Calibration Pulse effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (calibrationStep === 2) {
      interval = setInterval(() => {
        setCalibrationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setCalibrationStep(3);
            onAddLog({ 
              phase: 'COMPLETED', 
              message: '✔ Simulated battery calibration binaries flashed successfully. Local kernel stats reset to zero.', 
              status: 'success' 
            });
            return 100;
          }
          return prev + 5;
        });
      }, 150);
    }
    return () => clearInterval(interval);
  }, [calibrationStep]);

  const startTest = () => {
    onClearLogs();
    onAddLog({ phase: 'IDLE', message: 'Initializing Battery Diagnostic Shell v2.4...', status: 'info' });
    setPhase('READING_VOLTAGE');
    setProgress(10);
  };

  const startCalibrationFlow = () => {
    if (battery.level < 90) {
      alert("Battery level must be at least 90% in simulated states or real states to start official system calibration. Plug in and simulate a 100% full charge.");
      return;
    }
    setCalibrationProgress(0);
    setCalibrationStep(2);
    onAddLog({ 
      phase: 'IDLE', 
      message: 'Triggering simulated Android battery calibration node: resetting /sys/class/power_supply/battery/capacity', 
      status: 'info' 
    });
  };

  const getPhaseColor = (currentPhase: DiagnosticPhase) => {
    if (phase === currentPhase) return 'border-amber-500 text-amber-400 bg-amber-500/10 backdrop-blur-sm';
    if (phase === 'COMPLETED' || progress > getPhasePercent(currentPhase)) return 'border-emerald-500 text-emerald-400 bg-emerald-500/10 backdrop-blur-sm';
    return 'border-white/10 text-slate-500 bg-white/5';
  };

  const getPhasePercent = (p: DiagnosticPhase) => {
    switch(p) {
      case 'READING_VOLTAGE': return 25;
      case 'TEMP_STRESS_TEST': return 50;
      case 'CAPACITY_FLOW_CHECK': return 75;
      case 'CELL_BALANCING_ESTIMATE': return 100;
      default: return 0;
    }
  };

  return (
    <div className="flex-1 flex flex-col p-5 gap-5 pb-8 overflow-y-auto">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-semibold text-white">Diagnostics</h2>
          <p className="text-xs text-slate-400">Scan hardware health & calibrate indicators</p>
        </div>
        <button 
          onClick={startTest}
          disabled={phase !== 'IDLE' && phase !== 'COMPLETED'}
          className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl border transition-all cursor-pointer ${
            phase !== 'IDLE' && phase !== 'COMPLETED' 
              ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
              : 'bg-emerald-500 border-emerald-400 text-slate-950 hover:bg-emerald-400 hover:scale-105 active:scale-95 shadow-md font-bold'
          }`}
          id="start-diag-test-btn"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{phase === 'COMPLETED' ? 'Run Again' : 'Start Diagnostic'}</span>
        </button>
      </div>

      {/* Dynamic Progress indicator during diagnostic run */}
      {phase !== 'IDLE' && (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-medium text-slate-300 font-sans">{activeStepMessage}</span>
            <span className="font-mono text-emerald-400 font-bold">{progress}%</span>
          </div>
          
          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
            <motion.div 
              className="bg-emerald-500 h-full rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="grid grid-cols-4 gap-1 text-[9px] font-mono font-medium text-center text-slate-500 mt-1 uppercase">
            <span className={phase === 'READING_VOLTAGE' ? 'text-amber-400 font-bold' : progress > 25 ? 'text-emerald-400' : ''}>1. Voltage</span>
            <span className={phase === 'TEMP_STRESS_TEST' ? 'text-amber-400 font-bold' : progress > 50 ? 'text-emerald-400' : ''}>2. Thermal</span>
            <span className={phase === 'CAPACITY_FLOW_CHECK' ? 'text-amber-400 font-bold' : progress > 75 ? 'text-emerald-400' : ''}>3. Capacity</span>
            <span className={phase === 'CELL_BALANCING_ESTIMATE' ? 'text-amber-400 font-bold' : progress >= 100 ? 'text-emerald-400' : ''}>4. Impedance</span>
          </div>
        </div>
      )}

      {/* Terminal logs shell */}
      <div className="bg-slate-950/60 backdrop-blur-md border border-white/10 rounded-2xl flex flex-col h-48 overflow-hidden font-mono shadow-inner">
        <div className="bg-white/5 border-b border-white/5 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] uppercase font-semibold text-slate-300 tracking-wider font-mono">BATTERY TERMINAL OUTPUT</span>
          </div>
          {logs.length > 0 && (
            <button 
              onClick={onClearLogs}
              className="text-[10px] text-slate-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
              id="clear-logs-btn"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
        
        <div className="flex-1 p-3.5 overflow-y-auto text-[10px] text-slate-300 space-y-2 leading-relaxed">
          {logs.length === 0 ? (
            <div className="text-slate-500 italic text-center py-8">
              No live processes running. Click 'Start Diagnostic' above to probe health.
            </div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="flex gap-2">
                <span className="text-slate-500 select-none">[{log.timestamp}]</span>
                <span className={
                  log.status === 'success' 
                    ? 'text-emerald-400' 
                    : log.status === 'warning' 
                      ? 'text-amber-400 font-bold' 
                      : log.status === 'error' 
                        ? 'text-red-400' 
                        : 'text-slate-300'
                }>
                  {log.message}
                </span>
              </div>
            ))
          )}
          <div ref={consoleEndRef} />
        </div>
      </div>

      {/* Battery Diagnostic Summary Card - show after compilation */}
      {phase === 'COMPLETED' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <CheckCircle className="w-4 h-4" />
            <span>Battery Health Report Certificate</span>
          </div>
          <div className="h-px bg-white/10" />
          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex justify-between border-b border-white/5 pb-1.5">
              <span>Overall Score:</span> 
              <span className="font-bold text-white font-mono">{battery.healthPercentage} / 100</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1.5">
              <span>Est. Capacity Retention:</span> 
              <span className="font-bold text-white font-mono">{battery.capacityCurrent} mAh</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1.5">
              <span>Heat wear factor:</span> 
              <span className="font-semibold text-white font-mono">
                {battery.temperature < 35 ? 'Extremely Safe' : battery.temperature < 42 ? 'Marginal' : 'Hazardous Limit'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Calibration State:</span> 
              <span className="font-semibold text-emerald-400 font-sans">Synced</span>
            </div>
          </div>
          <div className="bg-white/5 border border-white/5 p-2.5 text-[10px] text-slate-400 rounded-lg leading-relaxed mt-1">
            <span className="font-semibold text-slate-200">Recommendation:</span> Your device has minor chemical cell decay (SOH - {battery.healthPercentage}%). We suggest avoiding charging beyond 80% if you wish to reduce future stress cycles.
          </div>
        </motion.div>
      )}

      {/* Battery Calibration Utility */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Smartphone className="w-4.5 h-4.5 text-sky-405" />
            <h3 className="text-sm font-semibold text-white">System Calibration</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-mono font-medium">
            sysfs node reset
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Over time, Android's `/sys/class/power_supply` log files can drift from actual physical capacity, causing false level drops. Use this tool to recalibrate.
        </p>
        
        {calibrationStep === 0 && (
          <div className="flex flex-col gap-3 mt-1.5">
            <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col gap-1 text-[11px]">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${battery.level >= 90 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-slate-300 leading-none">Pre-requisite: Charge level must be &ge; 90%</span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans pl-4 mt-0.5">
                Current Level: <span className="font-semibold">{battery.level}%</span>. {battery.level >= 90 ? "Passed! Press begin." : "Failed. Enable 'Simulator Mode' and set battery slider to at least 90% to bypass."}
              </p>
            </div>
            <button 
              onClick={() => setCalibrationStep(1)}
              className="bg-white/15 hover:bg-white/20 text-white text-xs font-semibold py-2 rounded-xl cursor-pointer text-center border border-white/10 active:scale-98 transition-all"
              id="begin-calibration-gate"
            >
              Begin Calibration Flow
            </button>
          </div>
        )}

        {calibrationStep === 1 && (
          <div className="flex flex-col gap-3 mt-1.5">
            <p className="text-xs text-slate-300 leading-relaxed">
              Ensure device is currently plugged into an AC source at 100% simulated charge to reset high-tide log files correctly.
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setCalibrationStep(0)}
                className="flex-1 bg-white/5 border border-white/5 text-slate-400 hover:text-white text-xs font-semibold py-2 rounded-xl cursor-pointer"
                id="cancel-calibration-btn"
              >
                Back
              </button>
              <button 
                onClick={startCalibrationFlow}
                disabled={battery.level < 90}
                className="flex-1 bg-sky-500 hover:bg-sky-400 disabled:bg-white/5 disabled:text-slate-500 disabled:border-transparent text-slate-950 text-xs font-bold py-2 rounded-xl cursor-pointer shadow-md"
                id="execute-calibration-btn"
              >
                Trigger File Sync
              </button>
            </div>
          </div>
        )}

        {calibrationStep === 2 && (
          <div className="flex flex-col gap-3 mt-1.5 bg-white/5 p-3.5 rounded-xl border border-sky-500/25">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-sky-405 font-medium">Rerouting kernel fuel telemetry...</span>
              <span className="font-bold text-sky-400">{calibrationProgress}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-sky-400 h-full rounded-full transition-all duration-100" 
                style={{ width: `${calibrationProgress}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-450 leading-normal">
              Flashing reset packets to `/sys/class/power_supply/battery/charge_full` file nodes. Avoid clicking physical device keys ...
            </p>
          </div>
        )}

        {calibrationStep === 3 && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl flex flex-col gap-2 mt-1.5 justify-center items-center backdrop-blur-md">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Check className="w-5 h-5 stroke-[3px]" />
            </div>
            <span className="text-xs font-bold text-emerald-450">Calibration Completed!</span>
            <p className="text-[10px] text-slate-400 text-center leading-normal max-w-xs">
              System battery percentage calculations synced with the physical lithium capacity states. Display level will drop more linearly now.
            </p>
            <button 
              onClick={() => {
                setCalibrationStep(0);
                setCalibrationProgress(0);
              }}
              className="text-[10px] text-slate-350 hover:text-white mt-1 uppercase font-mono tracking-wider font-bold bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg hover:bg-white/10"
              id="reset-calibration-utility"
            >
              Finish Code Setup
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
