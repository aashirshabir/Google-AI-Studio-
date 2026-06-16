/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BatteryInfo {
  level: number; // 0 to 100
  charging: boolean;
  chargingTime: number; // seconds, or Infinity
  dischargingTime: number; // seconds, or Infinity
  health: 'Excellent' | 'Good' | 'Fair' | 'Service Required';
  healthPercentage: number; // e.g. 94%
  temperature: number; // Celsius
  voltage: number; // mV
  capacityMax: number; // mAh (e.g. 5000)
  capacityCurrent: number; // mAh (e.g. 4700)
  technology: 'Li-ion' | 'Li-Polymer' | 'Li-Fe' | 'Ni-MH';
  cycleCount: number;
  powerDraw: number; // mA, positive when charging, negative when discharging
  source: 'Battery' | 'AC Charger' | 'USB Port' | 'Wireless Pad';
}

export interface PowerConsumer {
  id: string;
  name: string;
  icon: string;
  percentage: number;
  energyUsedMWh: number;
  category: 'system' | 'app' | 'hardware';
  isActive: boolean;
}

export interface UsageReport {
  screenOnTime: string; // e.g., "4h 23m"
  idleTime: string; // e.g., "12h 45m"
  estimatedRemaining: string; // e.g., "14h 30m"
  consumers: PowerConsumer[];
}

export type DiagnosticPhase = 'IDLE' | 'READING_VOLTAGE' | 'TEMP_STRESS_TEST' | 'CAPACITY_FLOW_CHECK' | 'CELL_BALANCING_ESTIMATE' | 'COMPLETED';

export interface DiagnosticLog {
  id: string;
  timestamp: string;
  phase: DiagnosticPhase;
  message: string;
  status: 'info' | 'success' | 'warning' | 'error';
}

export interface OptimizationAlert {
  id: string;
  title: string;
  description: string;
  impactMinutes: number;
  type: 'saver' | 'brightness' | 'background' | 'temperature';
  applied: boolean;
}

export interface ChartDataPoint {
  time: string; // "14:00"
  level: number;
  temperature: number;
  voltage: number;
}
