/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Layers, 
  Zap, 
  Activity, 
  HelpCircle, 
  Info,
  CalendarCheck,
  Award,
  Sparkles,
  Sliders,
  Shield,
  Clock,
  Wrench,
  TrendingUp,
  BatteryMedium
} from 'lucide-react';
import AndroidFrame from './components/AndroidFrame';
import BatteryDashboard from './components/BatteryDashboard';
import BatterySaver from './components/BatterySaver';
import Diagnostics from './components/Diagnostics';
import BatteryCharts from './components/BatteryCharts';
import { BatteryInfo, DiagnosticLog } from './types';

// Browser Battery interface extension
interface BatteryManager {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  addEventListener: (type: string, listener: EventListener) => void;
  removeEventListener: (type: string, listener: EventListener) => void;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManager>;
}

export default function App() {
  const [isSimulatorEnabled, setIsSimulatorEnabled] = useState<boolean>(true);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'diagnostics' | 'saver' | 'charts'>('dashboard');

  // Hardcoded default simulated battery values to ensure amazing preview initial state
  const [battery, setBattery] = useState<BatteryInfo>({
    level: 78,
    charging: false,
    chargingTime: Infinity,
    dischargingTime: 42300,
    health: 'Good',
    healthPercentage: 92,
    temperature: 29.5,
    voltage: 3950,
    capacityMax: 4500,
    capacityCurrent: 4140,
    technology: 'Li-Polymer',
    cycleCount: 184,
    powerDraw: -145,
    source: 'Battery'
  });

  // Diagnostic Event logs database representation
  const [logs, setLogs] = useState<DiagnosticLog[]>([
    { id: 'log_0', timestamp: '05:42:01', phase: 'IDLE', message: 'Core power supply background daemon initialized.', status: 'info' },
    { id: 'log_1', timestamp: '05:42:02', phase: 'IDLE', message: 'Calibration node profile active: (/sys/class/power_supply/battery)', status: 'info' }
  ]);

  // Read actual Web Battery Status API from client browser if available and simulator is toggled off
  useEffect(() => {
    let activeBattery: BatteryManager | null = null;

    const handleBatteryUpdate = () => {
      if (isSimulatorEnabled || !activeBattery) return;

      const liveLevel = Math.round(activeBattery.level * 100);
      const isCharging = activeBattery.charging;
      
      setBattery(prev => {
        const calculatedVoltage = 3600 + (liveLevel * 6.5);
        const calcPower = isCharging ? 2100 : -140;
        
        return {
          ...prev,
          level: liveLevel,
          charging: isCharging,
          chargingTime: activeBattery ? activeBattery.chargingTime : Infinity,
          dischargingTime: activeBattery ? activeBattery.dischargingTime : Infinity,
          voltage: Math.round(calculatedVoltage),
          powerDraw: calcPower,
          source: isCharging ? 'AC Charger' : 'Battery'
        };
      });
    };

    const nav = navigator as NavigatorWithBattery;
    if (nav.getBattery && !isSimulatorEnabled) {
      nav.getBattery().then((bat) => {
        activeBattery = bat;
        handleBatteryUpdate();
        
        // Listeners for live browser updates
        bat.addEventListener('levelchange', handleBatteryUpdate);
        bat.addEventListener('chargingchange', handleBatteryUpdate);
      });
    }

    return () => {
      if (activeBattery) {
        activeBattery.removeEventListener('levelchange', handleBatteryUpdate);
        activeBattery.removeEventListener('chargingchange', handleBatteryUpdate);
      }
    };
  }, [isSimulatorEnabled]);

  // Side Navigation Handlers for mimicking standard Android keys
  useEffect(() => {
    const handleAndroidBack = () => {
      // Go back to the main menu (dashboard)
      setSelectedTab('dashboard');
    };

    const handleAndroidHome = () => {
      setSelectedTab('dashboard');
    };

    const handleAndroidRecents = () => {
      // Create a simulated action
      addLog({
        phase: 'IDLE',
        message: 'Checked active background modules. system status: nominal.',
        status: 'info'
      });
      alert("Android background tasks: BatteryDaemon: Active (using 1.2MB ram). No memory leaks detected.");
    };

    window.addEventListener('android-back', handleAndroidBack);
    window.addEventListener('android-home', handleAndroidHome);
    window.addEventListener('android-recents', handleAndroidRecents);

    return () => {
      window.removeEventListener('android-back', handleAndroidBack);
      window.removeEventListener('android-home', handleAndroidHome);
      window.removeEventListener('android-recents', handleAndroidRecents);
    };
  }, []);

  // Helper to append a dynamic diagnosis console log
  const addLog = (newLog: Omit<DiagnosticLog, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestampStr = now.toTimeString().split(' ')[0];
    const logObj: DiagnosticLog = {
      ...newLog,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timestampStr
    };
    setLogs(prev => [...prev, logObj]);
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  // Hardware buttons quick simulated action hooks (only available when isSimulatorEnabled)
  const handlePhysVolUp = () => {
    setBattery(prev => {
      const nextLevel = Math.min(100, prev.level + 5);
      const computedVoltage = 3600 + (nextLevel * 6);
      return { 
        ...prev, 
        level: nextLevel,
        voltage: computedVoltage
      };
    });
    addLog({
      phase: 'IDLE',
      message: 'Physical button hardware interrupt: Simulated volume keys click (increased battery charge by +5%)',
      status: 'info'
    });
  };

  const handlePhysVolDown = () => {
    setBattery(prev => {
      const nextLevel = Math.max(1, prev.level - 5);
      const computedVoltage = 3600 + (nextLevel * 6);
      return { 
        ...prev, 
        level: nextLevel,
        voltage: computedVoltage
      };
    });
    addLog({
      phase: 'IDLE',
      message: 'Physical button hardware interrupt: Simulated volume keys click (discharged battery charge by -5%)',
      status: 'info'
    });
  };

  const handlePhysPowerToggle = () => {
    addLog({
      phase: 'IDLE',
      message: 'Physical button interrupt: Simulated Lock Screen Toggle.',
      status: 'info'
    });
  };

  const updateSimAttribute = (key: keyof BatteryInfo, val: any) => {
    setBattery(prev => ({
      ...prev,
      [key]: val
    }));
  };

  // Render sub Tab Component based on system clock
  const renderSelectedTab = () => {
    switch (selectedTab) {
      case 'dashboard':
        return (
          <BatteryDashboard 
            battery={battery} 
            isSimulatorOn={isSimulatorEnabled}
            onUpdateSimVal={updateSimAttribute}
            triggerDiagnosticRun={() => setSelectedTab('diagnostics')}
          />
        );
      case 'diagnostics':
        return (
          <Diagnostics 
            battery={battery}
            logs={logs}
            onAddLog={addLog}
            onClearLogs={handleClearLogs}
            onUpdateSimVal={updateSimAttribute}
          />
        );
      case 'saver':
        return (
          <BatterySaver 
            battery={battery}
            isSaverOn={battery.powerDraw > -100 && !battery.charging}
            onToggleSaver={() => {
              const currentlySaving = battery.powerDraw > -100 && !battery.charging;
              updateSimAttribute('powerDraw', currentlySaving ? -180 : -85);
            }}
            onUpdateSimVal={updateSimAttribute}
          />
        );
      case 'charts':
        return <BatteryCharts battery={battery} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-100 select-none antialiased relative overflow-hidden">
      
      {/* Decorative Blur Spheres for Glassmorphism depth */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/15 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="absolute top-[30%] left-[40%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[110px] pointer-events-none z-0" />

      {/* Outer Glow Ambient Header */}
      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between mb-2 md:mb-6 px-4 md:px-8 gap-4 select-none relative z-10">
        
        {/* App Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-emerald-400 shadow-lg backdrop-blur-md">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-display font-medium tracking-tight text-white leading-none">
              PowerCore AI
            </h1>
            <p className="text-xs text-slate-400 font-sans mt-1">
              Frosted System Diagnostics & Thermal Health
            </p>
          </div>
        </div>

        {/* Action controls / quick notification summary */}
        <div className="flex items-center gap-2">
          {isSimulatorEnabled ? (
            <div className="bg-emerald-950/40 text-emerald-400 text-3xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-900/50 flex items-center gap-1 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Simulator Environment Active</span>
            </div>
          ) : (
            <div className="bg-sky-950/40 text-sky-400 text-3xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border border-sky-900/50 flex items-center gap-1 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
              <span>Hooked into Client Web API</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Container Housing Phone & Controls */}
      <div className="relative z-10">
        <AndroidFrame
          batteryLevel={battery.level}
          isCharging={battery.charging}
          isSaverOn={battery.powerDraw > -100 && !battery.charging}
          onVolumeUp={handlePhysVolUp}
          onVolumeDown={handlePhysVolDown}
          onPowerToggle={handlePhysPowerToggle}
          isSimulatorOn={isSimulatorEnabled}
          toggleSimulator={() => setIsSimulatorEnabled(!isSimulatorEnabled)}
        >
          
          {/* Inside Main App Window Container - Header title and view area */}
          <div className="flex flex-col h-full bg-slate-950/30 backdrop-blur-xl text-slate-100 pb-16">
            
            {/* Header Bar inside application */}
            <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-white/5 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs">
                  🔋
                </div>
                <span className="text-sm font-semibold tracking-wide text-white">System Health</span>
              </div>
              
              <div className={`px-2.5 py-0.5 rounded-full text-3xs font-bold font-mono tracking-wider uppercase backdrop-blur-sm border ${
                battery.charging 
                  ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' 
                  : 'bg-white/5 border-white/10 text-slate-405'
              }`}>
                {battery.charging ? 'Charging' : 'On Battery'}
              </div>
            </div>

            {/* Current view viewport */}
            <div className="flex-1 flex flex-col min-h-0 bg-transparent">
              {renderSelectedTab()}
            </div>

            {/* Inside App Floating Navigation dock (Frosted Material design layout) */}
            <div className="absolute bottom-13 inset-x-4 bg-white/5 backdrop-blur-2xl border border-white/10 h-13 rounded-2xl flex justify-around items-center px-1.5 shadow-2xl select-none z-20">
              
              {/* Tab 1: Dashboard */}
              <button
                onClick={() => setSelectedTab('dashboard')}
                className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all cursor-pointer ${
                  selectedTab === 'dashboard' 
                    ? 'text-emerald-400 bg-white/10 border border-white/10 shadow-lg' 
                    : 'text-slate-450 hover:text-white/80'
                }`}
                title="Dashboard"
                id="app-tab-dashboard"
              >
                <Smartphone className="w-4 h-4" />
                <span className="text-[8px] font-bold mt-1 tracking-tight">Status</span>
              </button>

              {/* Tab 2: Diagnostics */}
              <button
                onClick={() => setSelectedTab('diagnostics')}
                className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all cursor-pointer ${
                  selectedTab === 'diagnostics' 
                    ? 'text-emerald-400 bg-white/10 border border-white/10 shadow-lg' 
                    : 'text-slate-450 hover:text-white/80'
                }`}
                title="Diagnostics"
                id="app-tab-diagnostics"
              >
                <Wrench className="w-4 h-4" />
                <span className="text-[8px] font-bold mt-1 tracking-tight">Diagnose</span>
              </button>

              {/* Tab 3: Power Saver */}
              <button
                onClick={() => setSelectedTab('saver')}
                className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all cursor-pointer ${
                  selectedTab === 'saver' 
                    ? 'text-emerald-400 bg-white/10 border border-white/10 shadow-lg' 
                    : 'text-slate-450 hover:text-white/80'
                }`}
                title="Battery Saver"
                id="app-tab-saver"
              >
                <Sliders className="w-4 h-4" />
                <span className="text-[8px] font-bold mt-1 tracking-tight">Optimizer</span>
              </button>

              {/* Tab 4: Telemetry Charts */}
              <button
                onClick={() => setSelectedTab('charts')}
                className={`flex flex-col items-center justify-center w-14 py-1.5 rounded-xl transition-all cursor-pointer ${
                  selectedTab === 'charts' 
                    ? 'text-emerald-400 bg-white/10 border border-white/10 shadow-lg' 
                    : 'text-slate-450 hover:text-white/80'
                }`}
                title="Charts"
                id="app-tab-charts"
              >
                <TrendingUp className="w-4 h-4" />
                <span className="text-[8px] font-bold mt-1 tracking-tight">Charts</span>
              </button>

            </div>

          </div>

        </AndroidFrame>
      </div>

      {/* Footer info design details */}
      <div className="mt-8 text-center max-w-sm select-none relative z-10">
        <p className="text-4xs text-slate-500 font-mono tracking-widest leading-relaxed">
          SECURE KERNEL HOOKS PORT: 3000 • LABORATORY PRECISION CALIBRATION
        </p>
      </div>

    </div>
  );
}
