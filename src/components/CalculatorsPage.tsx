import React, { useState } from 'react';
import {
  Calculator,
  Droplets,
  Zap,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Percent
} from 'lucide-react';
import { ReadinessCalculator } from './ReadinessCalculator';

interface CalculatorsPageProps {
  onNavigateSlug: (slug: string) => void;
  onOpenRebateModal: () => void;
}

interface TransferCircuit {
  id: string;
  label: string;
  runningWatts: number;
  surgeWatts: number;
  voltage: '120V' | '240V';
  defaultOn: boolean;
}

const TRANSFER_CIRCUITS: TransferCircuit[] = [
  { id: 'fridge', label: 'Kitchen Refrigerator (Energy Star)', runningWatts: 180, surgeWatts: 950, voltage: '120V', defaultOn: true },
  { id: 'freezer', label: 'Garage Chest Freezer', runningWatts: 140, surgeWatts: 750, voltage: '120V', defaultOn: true },
  { id: 'furnace', label: 'Natural Gas Furnace Blower Fan', runningWatts: 520, surgeWatts: 1200, voltage: '120V', defaultOn: true },
  { id: 'comms', label: 'Wi-Fi Router, Modem & Starlink', runningWatts: 110, surgeWatts: 130, voltage: '120V', defaultOn: true },
  { id: 'lights', label: 'Essential LED Lighting & Phone Charging', runningWatts: 120, surgeWatts: 120, voltage: '120V', defaultOn: true },
  { id: 'sump', label: '1/2 HP Basement Sump Pump', runningWatts: 750, surgeWatts: 2100, voltage: '120V', defaultOn: false },
  { id: 'pellet', label: 'Direct-Vent Wood Pellet Stove', runningWatts: 95, surgeWatts: 380, voltage: '120V', defaultOn: false },
  { id: 'cpap', label: 'Medical CPAP / Oxygen Concentrator', runningWatts: 140, surgeWatts: 160, voltage: '120V', defaultOn: false },
  { id: 'well', label: '1 HP Submersible Deep Well Pump (240V)', runningWatts: 1450, surgeWatts: 4200, voltage: '240V', defaultOn: false },
  { id: 'minisplit', label: '12,000 BTU Inverter Mini-Split Heat Pump', runningWatts: 850, surgeWatts: 1100, voltage: '240V', defaultOn: false }
];

export const CalculatorsPage: React.FC<CalculatorsPageProps> = ({
  onNavigateSlug,
  onOpenRebateModal
}) => {
  // Rainwater Catchment & First-Flush Calculator State
  const [roofAreaSqFt, setRoofAreaSqFt] = useState<number>(1200);
  const [stormRainfallIn, setStormRainfallIn] = useState<number>(1.5);
  const [annualRainfallIn, setAnnualRainfallIn] = useState<number>(36);
  const [roofEfficiency, setRoofEfficiency] = useState<number>(0.85);
  const [flushFactor, setFlushFactor] = useState<number>(1.5); // gal per 100 sq ft
  const [householdPeople, setHouseholdPeople] = useState<number>(3);
  const [autonomyDays, setAutonomyDays] = useState<number>(14);

  // NEC 702 Transfer Switch & Surge Calculator State
  const [selectedCircuits, setSelectedCircuits] = useState<string[]>(
    TRANSFER_CIRCUITS.filter(c => c.defaultOn).map(c => c.id)
  );
  const [inletAmps, setInletAmps] = useState<30 | 50>(30);

  // Rainwater calculations (1 inch rain on 1 sq ft = 0.623 gallons)
  const firstFlushGallons = Math.max(5, Math.round((roofAreaSqFt / 100) * flushFactor));
  const grossStormGallons = Math.round(roofAreaSqFt * stormRainfallIn * 0.623 * roofEfficiency);
  const netStormGallons = Math.max(0, grossStormGallons - firstFlushGallons);
  const annualYieldGallons = Math.round(roofAreaSqFt * annualRainfallIn * 0.623 * roofEfficiency);
  // 4-inch PVC holds ~0.65 gal/ft; 6-inch PVC holds ~1.47 gal/ft
  const diverterPipe4InFeet = (firstFlushGallons / 0.65).toFixed(1);
  const diverterPipe6InFeet = (firstFlushGallons / 1.47).toFixed(1);
  // Drinking + cooking + basic hygiene reserve (~5 gal/person/day emergency baseline)
  const emergencyReserveGallons = householdPeople * autonomyDays * 5;

  // Transfer switch calculations
  const activeLoads = TRANSFER_CIRCUITS.filter(c => selectedCircuits.includes(c.id));
  const continuousWatts = activeLoads.reduce((sum, c) => sum + c.runningWatts, 0);
  const largestSurgeDelta = activeLoads.reduce(
    (max, c) => Math.max(max, c.surgeWatts - c.runningWatts),
    0
  );
  const peakSurgeWatts = continuousWatts + largestSurgeDelta;
  const requires240V = activeLoads.some(c => c.voltage === '240V');
  const maxInletWatts = inletAmps * 240; // 7200W for 30A L14-30, 12000W for 50A SS2-50
  const continuousLoadPct = Math.min(100, Math.round((continuousWatts / maxInletWatts) * 100));
  const recommendedInverterWatts = Math.ceil((Math.max(continuousWatts * 1.25, peakSurgeWatts * 0.65)) / 500) * 500;
  const dailyKwhEstimate = ((continuousWatts * 0.55 * 24) / 1000).toFixed(1);

  const toggleCircuit = (id: string) => {
    setSelectedCircuits(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-20">
      {/* Page Hero */}
      <section className="border-b border-stone-800 bg-gradient-to-b from-stone-900 to-stone-950 px-4 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center space-x-2 text-xs font-mono text-amber-400 uppercase tracking-wider mb-3">
            <Calculator className="w-4 h-4" />
            <span>Suburban Self-Reliance Engineering Tools</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 leading-tight mb-4">
            Off-Grid Battery, Rainwater &amp; Transfer Switch Calculators
          </h1>
          <p className="text-base sm:text-lg text-stone-300 max-w-3xl leading-relaxed mb-6">
            Size your residential 48V LiFePO4 battery bank, rooftop rainwater cistern and first-flush diverter pipe, and NEC 702 manual transfer switch loads using verified electrical and hydrological formulas.
          </p>

          <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm font-mono">
            <a
              href="#battery-readiness-tool"
              className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 transition-colors"
            >
              1. Battery &amp; Readiness Sizing
            </a>
            <a
              href="#rainwater-yield-tool"
              className="px-4 py-2 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300 hover:bg-sky-500/25 transition-colors"
            >
              2. Rainwater &amp; First-Flush Math
            </a>
            <a
              href="#transfer-switch-tool"
              className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 transition-colors"
            >
              3. Transfer Switch &amp; Surge Check
            </a>
            <button
              onClick={onOpenRebateModal}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-stone-900 border border-stone-700 text-stone-200 hover:border-amber-500 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Percent className="w-3.5 h-3.5 text-amber-400" />
              <span>30% Clean Energy Tax Credit</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 space-y-14 mt-10">
        {/* TOOL 1: Existing Readiness & Battery Sizing Calculator */}
        <section id="battery-readiness-tool">
          <div className="mb-4">
            <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">Tool 01 • Whole-Home Outage Blueprint</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-100 mt-1">
              Suburban Off-Grid Readiness &amp; 48V LiFePO4 Battery Sizer
            </h2>
          </div>
          <ReadinessCalculator />
        </section>

        {/* TOOL 2: Rooftop Rainwater Harvesting & First-Flush Calculator */}
        <section id="rainwater-yield-tool" className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-800 pb-5 mb-6">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-sky-400 uppercase tracking-wider mb-1">
                <Droplets className="w-4 h-4" />
                <span>Tool 02 • Residential Catchment Hydrology</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-100">
                Rooftop Rainwater Yield &amp; First-Flush Diverter Calculator
              </h2>
            </div>
            <button
              onClick={() => onNavigateSlug('first-flush-rainwater-diverter-calculation-diy-residential-step-by-step-installation')}
              className="inline-flex items-center space-x-1.5 text-xs font-mono text-sky-300 hover:text-sky-200 underline cursor-pointer shrink-0"
            >
              <span>Read First-Flush Engineering Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label className="text-stone-300 font-medium">Roof Catchment Footprint</label>
                  <span className="font-mono text-sky-300 font-bold">{roofAreaSqFt.toLocaleString()} sq ft</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={3500}
                  step={50}
                  value={roofAreaSqFt}
                  onChange={(e) => setRoofAreaSqFt(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
                <p className="text-xs text-stone-400 mt-1">Measure horizontal ground footprint feeding your target downspout(s).</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Single Storm Event (in)</label>
                  <input
                    type="number"
                    min={0.1}
                    max={12}
                    step={0.1}
                    value={stormRainfallIn}
                    onChange={(e) => setStormRainfallIn(Math.max(0.1, Number(e.target.value) || 0.1))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-stone-100 focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Annual Rainfall (in/yr)</label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    step={1}
                    value={annualRainfallIn}
                    onChange={(e) => setAnnualRainfallIn(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-stone-100 focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Roof Material Efficiency</label>
                  <select
                    value={roofEfficiency}
                    onChange={(e) => setRoofEfficiency(Number(e.target.value))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2.5 text-sm text-stone-100 focus:outline-none focus:border-sky-400"
                  >
                    <option value={0.9}>Standing-Seam Metal (90%)</option>
                    <option value={0.85}>Asphalt Shingle (85%)</option>
                    <option value={0.8}>Concrete / Clay Tile (80%)</option>
                    <option value={0.75}>Flat Gravel / Membrane (75%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Debris / Tree Canopy Load</label>
                  <select
                    value={flushFactor}
                    onChange={(e) => setFlushFactor(Number(e.target.value))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2.5 text-sm text-stone-100 focus:outline-none focus:border-sky-400"
                  >
                    <option value={1}>Clean / Low Trees (1.0 gal / 100 sq ft)</option>
                    <option value={1.5}>Typical Suburban (1.5 gal / 100 sq ft)</option>
                    <option value={2}>Heavy Pollen / Birds (2.0 gal / 100 sq ft)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Household Occupants</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={householdPeople}
                    onChange={(e) => setHouseholdPeople(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-stone-100 focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase mb-1">Target Outage Days</label>
                  <input
                    type="number"
                    min={3}
                    max={90}
                    value={autonomyDays}
                    onChange={(e) => setAutonomyDays(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-stone-100 focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>
            </div>

            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                  <div className="text-[11px] font-mono text-stone-400 uppercase">Net Storm Capture</div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-sky-400 mt-1">
                    {netStormGallons.toLocaleString()} gal
                  </div>
                  <div className="text-xs text-stone-400 mt-1">After first-flush diversion</div>
                </div>
                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                  <div className="text-[11px] font-mono text-stone-400 uppercase">Annual Harvest Potential</div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-400 mt-1">
                    {annualYieldGallons.toLocaleString()} gal
                  </div>
                  <div className="text-xs text-stone-400 mt-1">Formula: Area × Rain × 0.623 × Eff</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-sky-950/30 border border-sky-800/50 space-y-2">
                <div className="text-xs font-mono font-bold text-sky-300 uppercase">First-Flush Diverter Sizing</div>
                <p className="text-sm text-stone-200">
                  Divert <strong className="text-sky-300 font-mono">{firstFlushGallons} gallons</strong> before entering your cistern.
                </p>
                <div className="text-xs font-mono text-stone-300">
                  • 4" Schedule 40 PVC Chamber Length: <strong>{diverterPipe4InFeet} ft</strong><br />
                  • 6" Schedule 40 PVC Chamber Length: <strong>{diverterPipe6InFeet} ft</strong>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5">
                <div className="text-xs font-mono text-amber-400 uppercase font-bold">Emergency Cistern Target</div>
                <p className="text-sm text-stone-300">
                  For {householdPeople} {householdPeople === 1 ? 'person' : 'people'} over {autonomyDays} days (5 gal/day drinking, cooking &amp; basic sanitation), plan at least{' '}
                  <strong className="text-amber-300 font-mono">{emergencyReserveGallons.toLocaleString()} gallons</strong> of shaded, opaque storage.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TOOL 3: NEC 702 Transfer Switch & Inductive Surge Calculator */}
        <section id="transfer-switch-tool" className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-800 pb-5 mb-6">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1">
                <Zap className="w-4 h-4" />
                <span>Tool 03 • NEC Article 702 Circuit Planning</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-100">
                Manual Transfer Switch &amp; Peak Surge Load Calculator
              </h2>
            </div>
            <button
              onClick={() => onNavigateSlug('nec-702-manual-transfer-switch-installation-diy-residential-step-by-step-installation')}
              className="inline-flex items-center space-x-1.5 text-xs font-mono text-emerald-300 hover:text-emerald-200 underline cursor-pointer shrink-0"
            >
              <span>Read NEC 702 Wiring Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-stone-400 uppercase">Select Backup Panel Circuits</span>
                <div className="inline-flex rounded-lg border border-stone-700 overflow-hidden text-xs font-mono">
                  <button
                    onClick={() => setInletAmps(30)}
                    className={`px-3 py-1 cursor-pointer ${inletAmps === 30 ? 'bg-amber-500 text-stone-950 font-bold' : 'bg-stone-950 text-stone-300'}`}
                  >
                    30A L14-30 (7.2kW)
                  </button>
                  <button
                    onClick={() => setInletAmps(50)}
                    className={`px-3 py-1 cursor-pointer ${inletAmps === 50 ? 'bg-amber-500 text-stone-950 font-bold' : 'bg-stone-950 text-stone-300'}`}
                  >
                    50A SS2-50 (12kW)
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {TRANSFER_CIRCUITS.map((c) => {
                  const checked = selectedCircuits.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-stone-100'
                          : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCircuit(c.id)}
                          className="accent-emerald-400 w-4 h-4"
                        />
                        <div>
                          <div className="text-sm font-medium text-stone-200">{c.label}</div>
                          <div className="text-[11px] font-mono text-stone-400">
                            {c.voltage} • Run: {c.runningWatts}W • Surge: {c.surgeWatts}W
                          </div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${c.voltage === '240V' ? 'bg-amber-500/20 text-amber-300' : 'bg-stone-800 text-stone-300'}`}>
                        {c.voltage}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                  <div className="text-[11px] font-mono text-stone-400 uppercase">Continuous Running Load</div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-400 mt-1">
                    {continuousWatts.toLocaleString()} W
                  </div>
                  <div className="text-xs text-stone-400 mt-1">{continuousLoadPct}% of {inletAmps}A inlet</div>
                </div>
                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                  <div className="text-[11px] font-mono text-stone-400 uppercase">Peak Motor Inrush</div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-rose-400 mt-1">
                    {peakSurgeWatts.toLocaleString()} W
                  </div>
                  <div className="text-xs text-stone-400 mt-1">Largest compressor/pump start</div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 flex items-start space-x-3">
                  {requires240V ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  <div className="text-stone-300">
                    <strong className="text-stone-100 block mb-0.5">
                      {requires240V ? '240V Split-Phase Inverter Required' : '120V Single-Phase Compatible'}
                    </strong>
                    {requires240V
                      ? 'Your selected circuits include a 240V double-pole load (such as a deep well pump or heat pump). Use a split-phase 120V/240V inverter and paired tie-bar breakers.'
                      : 'All selected loads operate on 120V circuits, compatible with either a 120V LFP power station or a split-phase 240V transfer inlet.'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 space-y-1.5 text-xs sm:text-sm">
                  <div className="font-mono text-emerald-400 font-bold uppercase text-xs">Recommended System Baseline</div>
                  <p className="text-stone-300">
                    • Minimum Continuous Inverter Rating: <strong className="text-stone-100 font-mono">{Math.max(2000, recommendedInverterWatts).toLocaleString()} W</strong><br />
                    • Estimated 24-Hour Battery Draw (55% duty cycle): <strong className="text-stone-100 font-mono">~{dailyKwhEstimate} kWh / day</strong><br />
                    • Inlet Wire Gauge (NEC Table 310.16): <strong className="text-stone-100 font-mono">{inletAmps === 30 ? '10/3 AWG Copper (30A)' : '6/3 AWG Copper (50A)'}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-xs text-stone-400 pt-2 border-t border-stone-800">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Educational sizing estimate only. Confirm wire ampacity, neutral bonding, and permitting with a licensed electrician.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
