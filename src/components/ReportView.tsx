import React, { useState } from "react";
import { HotspotReport, HotspotSpot } from "../types";
import { Thermometer, AlertTriangle, ShieldCheck, ClipboardList, HelpCircle, Activity, Pin } from "lucide-react";
import RiskBadge from "./RiskBadge";

interface ReportViewProps {
  report: HotspotReport;
  imageSrc: string;
}

export default function ReportView({ report, imageSrc }: ReportViewProps) {
  const [selectedSpotIndex, setSelectedSpotIndex] = useState<number | null>(null);

  // Helper to get severity color for Delta T
  const getDeltaColor = (delta: number) => {
    if (delta >= 30) return "text-red-400 bg-red-950/40 border-red-900/30 font-bold font-mono";
    if (delta >= 15) return "text-orange-400 bg-orange-950/40 border-orange-900/30 font-bold font-mono";
    if (delta >= 5) return "text-yellow-400 bg-yellow-950/40 border-yellow-900/30 font-mono";
    return "text-emerald-400 bg-emerald-950/40 border-emerald-900/30 font-mono";
  };

  const getDeltaBadge = (delta: number) => {
    if (delta >= 30) return "วิกฤต (≥30°C)";
    if (delta >= 15) return "สูง (15-30°C)";
    if (delta >= 5) return "เฝ้าระวัง (5-15°C)";
    return "ปกติ (<5°C)";
  };

  return (
    <div id="report-view-container" className="space-y-6 animate-fade-in">
      {/* 1. Danger / Risk Badge */}
      <RiskBadge level={report.riskLevel} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Thermogram (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2 font-mono">
              <Activity className="w-4 h-4 text-cyan-400" />
              THERMOGRAPHY ANALYSIS & POSITIONING
            </h4>
            
            {/* Interactive Image Container */}
            <div className="relative rounded overflow-hidden bg-slate-950 aspect-[4/3] border border-slate-800 shadow-inner group">
              <img
                src={imageSrc}
                alt="Analyzed Thermogram"
                className="w-full h-full object-cover select-none"
                referrerPolicy="no-referrer"
              />

              {/* Pins Overlay */}
              {report.spots.map((spot, idx) => {
                const isActive = selectedSpotIndex === idx;
                const { x, y } = spot.coordinatePercent;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSpotIndex(isActive ? null : idx)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none z-10 cursor-pointer"
                    title={spot.componentName}
                  >
                    {/* Ring Pulse animation for Critical/High */}
                    <span className="absolute inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500 opacity-60 animate-ping"></span>
                    
                    {/* Core glowing marker */}
                    <div className={`relative flex items-center justify-center w-6 h-6 rounded-full border transition-all duration-300 ${
                      isActive 
                        ? "bg-cyan-400 border-white text-slate-950 scale-125 shadow-lg shadow-cyan-500/50" 
                        : "bg-slate-900 border-slate-700 hover:border-cyan-400 text-cyan-400 hover:scale-110 shadow-md"
                    }`}>
                      <span className="text-[10px] font-mono font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                    </div>

                    {/* Compact Label */}
                    <div className={`absolute left-7 top-1/2 -translate-y-1/2 bg-slate-950/90 backdrop-blur-md text-[10px] text-slate-200 px-2 py-1 rounded border border-slate-800 whitespace-nowrap pointer-events-none transition-all duration-200 font-mono ${
                      isActive ? "opacity-100 scale-100" : "opacity-0 scale-95 group-hover:opacity-100"
                    }`}>
                      {spot.componentName} ({spot.measuredTempCelsius.toFixed(1)}°C)
                    </div>
                  </button>
                );
              })}

              {/* Guide Overlay at the bottom */}
              <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-md text-[9px] text-slate-400 font-mono text-center py-1 rounded border border-slate-800/80 pointer-events-none">
                CLICK LABELED PIN TO HIGHLIGHT IN REPORT SHEET
              </div>
            </div>

            {/* Simulated Color Scale Bar Details if not built-in */}
            <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span> 
                Cold (จุดเย็น)
              </span>
              <span className="h-1 flex-1 mx-3 rounded-full bg-gradient-to-r from-blue-900 via-purple-600 via-red-600 via-orange-500 to-yellow-400"></span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> 
                Hot (จุดร้อน)
              </span>
            </div>
          </div>

          {/* Quick Technical Summary card */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2">
            <h5 className="text-[10px] uppercase font-bold text-slate-400 tracking-widest font-mono">TECHNICAL GENERAL ASSESSMENT</h5>
            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
              {report.generalAssessment}
            </p>
          </div>
        </div>

        {/* Right Column: Key Details & Tables (7 cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* 2. Detected Hotspots Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
              <h4 className="font-bold text-xs text-slate-200 uppercase tracking-widest font-mono flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-cyan-400" />
                ANOMALIES DIAGNOSTIC MATRIX ({report.spots.length} PTS)
              </h4>
              {selectedSpotIndex !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedSpotIndex(null)}
                  className="text-[10px] font-mono text-cyan-400 hover:underline uppercase tracking-wider font-bold"
                >
                  CLEAR_SELECTION
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-800/80 bg-slate-950/20">
              {report.spots.map((spot, idx) => {
                const isSelected = selectedSpotIndex === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedSpotIndex(isSelected ? null : idx)}
                    className={`p-4 transition-all duration-200 cursor-pointer ${
                      isSelected 
                        ? "bg-cyan-950/15 border-l-4 border-cyan-500 pl-3" 
                        : "hover:bg-slate-900/50 border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      {/* Name and Index */}
                      <div className="flex items-start gap-2.5">
                        <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono text-[10px] shrink-0 ${
                          isSelected ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"
                        }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <h5 className="font-bold text-white text-xs uppercase tracking-tight">{spot.componentName}</h5>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{spot.severityDescription}</p>
                        </div>
                      </div>

                      {/* Temperature Metrics */}
                      <div className="flex items-center gap-4 shrink-0 font-mono">
                        <div className="text-right">
                          <div className="text-[9px] text-slate-500 font-bold uppercase">MEASURED</div>
                          <div className="text-sm font-bold text-white">{spot.measuredTempCelsius.toFixed(1)}°C</div>
                        </div>
                        <div className="h-6 w-px bg-slate-800"></div>
                        <div className="text-right">
                          <div className="text-[9px] text-slate-500 font-bold uppercase">REF</div>
                          <div className="text-xs font-semibold text-slate-400">{spot.referenceTempCelsius.toFixed(1)}°C</div>
                        </div>
                        <div className="h-6 w-px bg-slate-800"></div>
                        <div className="text-right">
                          <div className="text-[9px] text-slate-500 font-bold uppercase">DELTA_T</div>
                          <div className={`px-2 py-0.5 rounded text-[10px] text-center border ${getDeltaColor(spot.tempDifferenceCelsius)}`}>
                            +{spot.tempDifferenceCelsius.toFixed(1)}°C
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Key Issues */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="font-bold text-xs text-slate-200 uppercase tracking-widest font-mono mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              ESTIMATED ROOT CAUSES (สาเหตุที่เป็นไปได้)
            </h4>
            <ul className="space-y-3">
              {report.keyIssues.map((issue, idx) => (
                <li key={idx} className="flex gap-2.5 text-xs text-slate-300 leading-relaxed font-semibold">
                  <span className="w-4 h-4 rounded bg-orange-950/60 border border-orange-900/30 text-orange-400 flex items-center justify-center font-mono font-bold text-[9px] shrink-0 mt-0.5">
                    !
                  </span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Actionable recommendations & Safety measures */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="font-bold text-xs text-slate-200 uppercase tracking-widest font-mono mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
              <ClipboardList className="w-4 h-4 text-cyan-400" />
              ENGINEERING DIAGNOSIS & ACTION PLAN
            </h4>
            
            <div className="space-y-4">
              {report.recommendations.map((rec, idx) => (
                <div key={idx} className="p-3.5 rounded border border-slate-800 bg-slate-950/40 space-y-2.5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5 font-mono">
                    <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-900/30 inline-block uppercase">
                      ACTION_0{idx + 1}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">
                      TIMEFRAME: <span className="text-white">{rec.timeframe}</span>
                    </span>
                  </div>
                  
                  <div>
                    <h5 className="font-bold text-slate-200 text-xs uppercase tracking-tight">การแก้ไขที่แนะนำ:</h5>
                    <p className="text-slate-300 text-xs leading-relaxed mt-1 font-medium">{rec.action}</p>
                  </div>

                  <div className="pt-2 border-t border-dashed border-slate-800">
                    <h6 className="text-[10px] font-bold text-red-400 uppercase flex items-center gap-1 font-mono">
                      ⚠️ SAFETY WARNING REFERENCE:
                    </h6>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed mt-1 pl-1 italic">
                      {rec.safetyPrecaution}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
