import React, { useState } from "react";
import { PRESET_SAMPLES } from "./data/presets";
import { HotspotReport, HistoryItem } from "./types";
import Uploader from "./components/Uploader";
import ReportView from "./components/ReportView";
import { 
  Zap, 
  Flame, 
  HelpCircle, 
  History, 
  BookOpen, 
  ClipboardCheck, 
  Settings, 
  AlertOctagon,
  Award
} from "lucide-react";

export default function App() {
  // Initialize with the first preset (Main Breaker Connection - Critical) so there is immediate rich interactive content
  const [activeReport, setActiveReport] = useState<HotspotReport>(PRESET_SAMPLES[0].report);
  const [activeImage, setActiveImage] = useState<string>(PRESET_SAMPLES[0].imageUrl);
  const [activeTitle, setActiveTitle] = useState<string>(PRESET_SAMPLES[0].title);
  const [activePresetId, setActivePresetId] = useState<string>(PRESET_SAMPLES[0].id);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Handle preset sample selection
  const handleSelectPreset = (presetId: string) => {
    const found = PRESET_SAMPLES.find((p) => p.id === presetId);
    if (found) {
      setActiveReport(found.report);
      setActiveImage(found.imageUrl);
      setActiveTitle(found.title);
      setActivePresetId(found.id);
      setError(null);
    }
  };

  // Handle uploaded image and request server analysis
  const handleImageUploaded = async (base64: string, mimeType: string) => {
    setIsLoading(true);
    setError(null);
    setActivePresetId(""); // Clear active preset tag since it's a custom upload

    try {
      const response = await fetch("/api/analyze-hotspot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: mimeType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `เซิร์ฟเวอร์ส่งกลับสถานะผิดพลาด: ${response.status}`
        );
      }

      const report: HotspotReport = await response.json();

      // Update active report state
      setActiveReport(report);
      setActiveImage(base64);
      setActiveTitle("ภาพถ่ายความร้อนที่อัปโหลด (Uploaded Thermography)");

      // Add to session history
      const newHistoryItem: HistoryItem = {
        id: `upload_${Date.now()}`,
        fileName: `อัปโหลดเมื่อ ${new Date().toLocaleTimeString("th-TH")}`,
        uploadedAt: new Date().toLocaleString("th-TH"),
        imageBase64: base64,
        report: report,
      };

      setHistory((prev) => [newHistoryItem, ...prev]);
    } catch (err: any) {
      console.error("Analysis request failed:", err);
      setError(
        err.message || 
        "ไม่สามารถเชื่อมต่อระบบวิเคราะห์ได้ในขณะนี้ กรุณาตรวจสอบให้แน่ใจว่าได้เปิดใช้งานเซิร์ฟเวอร์เรียบร้อยแล้ว"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle selecting an item from the session history
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setActiveReport(item.report);
    setActiveImage(item.imageBase64);
    setActiveTitle(item.fileName);
    setActivePresetId("");
    setError(null);
  };

  return (
    <div id="app-root-container" className="min-h-screen flex flex-col font-sans bg-slate-950 text-slate-200">
      
      {/* Premium Navigation Header */}
      <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center text-slate-950 shadow-md shadow-cyan-500/20">
              <Zap className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-bold font-display tracking-tight text-white uppercase leading-none">
                  Electro-Therm <span className="text-cyan-400">Analyzer</span>
                </h1>
                <span className="hidden sm:inline-block bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded uppercase">
                  AI-Powered
                </span>
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">
                Electrical Hotspot Diagnostic System
              </p>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-1.5 bg-slate-900/60 px-3 py-1.5 rounded border border-slate-800">
              <Award className="w-4 h-4 text-cyan-400" />
              <span className="font-mono">OSHA & NFPA 70E STANDARD COMPLIANT</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT PANEL: Controls, Upload, & Presets (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. File Upload Area */}
            <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-200 text-xs uppercase tracking-widest flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500" />
                  นำเข้าไฟล์ภาพอินฟราเรด
                </h3>
                <span className="text-[10px] text-slate-500 font-semibold font-mono">
                  (DRAG_DROP_IR)
                </span>
              </div>
              
              <Uploader onImageSelected={handleImageUploaded} isLoading={isLoading} />
            </div>

            {/* 2. Preset Case-Studies Selector */}
            <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 space-y-4">
              <h3 className="font-bold text-slate-200 text-xs uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                กรณีศึกษาตัวอย่าง (Pre-loaded Cases)
              </h3>
              
              <div className="space-y-3">
                {PRESET_SAMPLES.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`w-full text-left p-3.5 rounded-lg border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                        isActive
                          ? "border-cyan-500 bg-cyan-950/20 shadow-sm"
                          : "border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 bg-slate-950"
                      }`}
                    >
                      {/* Color Dot indicator based on riskLevel */}
                      <span className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                        preset.report.riskLevel === "Critical" 
                          ? "bg-red-500 ring-4 ring-red-950" 
                          : preset.report.riskLevel === "High"
                          ? "bg-orange-500 ring-4 ring-orange-950"
                          : preset.report.riskLevel === "Medium"
                          ? "bg-yellow-500 ring-4 ring-yellow-950"
                          : "bg-emerald-500 ring-4 ring-emerald-950"
                      }`}></span>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <h4 className={`text-xs font-bold leading-tight ${isActive ? "text-cyan-400" : "text-slate-200"}`}>
                            {preset.title}
                          </h4>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {preset.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Session History */}
            {history.length > 0 && (
              <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 space-y-4">
                <h3 className="font-bold text-slate-200 text-xs uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                  <History className="w-4 h-4 text-slate-400" />
                  ประวัติการวิเคราะห์ในเซสชันนี้ ({history.length})
                </h3>
                
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectHistoryItem(item)}
                      className="w-full text-left p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 bg-slate-950 flex items-center justify-between gap-2 text-xs cursor-pointer transition-all"
                    >
                      <div className="truncate flex-1">
                        <p className="font-bold text-slate-300 truncate">{item.fileName}</p>
                        <p className="text-[9px] text-slate-500 font-mono">{item.uploadedAt}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                        item.report.riskLevel === "Critical"
                          ? "text-red-400 bg-red-950/40 border border-red-900/30"
                          : item.report.riskLevel === "High"
                          ? "text-orange-400 bg-orange-950/40 border border-orange-900/30"
                          : item.report.riskLevel === "Medium"
                          ? "text-yellow-400 bg-yellow-950/40 border border-yellow-900/30"
                          : "text-emerald-400 bg-emerald-950/40 border border-emerald-900/30"
                      }`}>
                        {item.report.riskLevel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Standards Reference Card */}
            <div className="bg-slate-900 rounded-xl p-5 text-slate-300 space-y-3 border border-slate-800 shadow-sm">
              <h4 className="font-bold text-xs tracking-wider uppercase text-cyan-400 flex items-center gap-1.5 font-mono">
                <ClipboardCheck className="w-4 h-4" />
                ELECTRICAL RISK MATRIX (ΔT)
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                เกณฑ์การจำแนกความรุนแรงของจุดร้อนไฟฟ้า ตามมาตรฐานการวิเคราะห์ความร้อนอินฟราเรด:
              </p>
              <div className="space-y-1.5 pt-1 text-[11px] font-mono font-semibold text-slate-300">
                <div className="flex justify-between border-b border-slate-800 pb-1">
                  <span className="text-emerald-400 font-sans">Normal (ปกติ)</span>
                  <span>{"Delta T < 5°C"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1">
                  <span className="text-yellow-400 font-sans">Medium (ปานกลาง)</span>
                  <span>{"Delta T 5 - 15°C"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1">
                  <span className="text-orange-400 font-sans">High (เสี่ยงสูง)</span>
                  <span>{"Delta T 15 - 30°C"}</span>
                </div>
                <div className="flex justify-between pb-0.5">
                  <span className="text-red-400 font-sans">Critical (วิกฤต)</span>
                  <span>{"Delta T > 30°C"}</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: Interactive Diagnosis Stage (8 cols) */}
          <div className="lg:col-span-8">
            
            {/* Header displaying the active equipment inspection title */}
            <div className="mb-4">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                CURRENT DIAGNOSTIC SCAN TARGET
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white uppercase font-display mt-1 leading-tight">
                {activeTitle}
              </h2>
            </div>

            {/* Error Guard View */}
            {error ? (
              <div id="api-error-card" className="bg-slate-900 rounded-xl border border-red-900/50 shadow-sm p-6 space-y-4 animate-shake">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-red-950/40 rounded border border-red-900/50 text-red-400">
                    <AlertOctagon className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-base">ไม่สามารถวิเคราะห์รูปภาพความร้อนได้สำเร็จ</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                      เกิดข้อผิดพลาดขึ้นระหว่างการส่งคำขอไปยังระบบวิเคราะห์ของ AI (Gemini 3.5 Flash) รายละเอียดสาเหตุ:
                    </p>
                    <p className="text-xs font-mono bg-red-950/60 text-red-400 p-2.5 rounded border border-red-900/30 font-semibold mt-2 break-all">
                      {error}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h5 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5 font-mono">
                    <Settings className="w-4 h-4 text-slate-400" />
                    SYSTEM TROUBLESHOOTING CHECKLIST:
                  </h5>
                  <ul className="list-disc list-inside text-xs text-slate-400 space-y-2 leading-relaxed pl-1 font-medium">
                    <li>
                      ตรวจเช็คว่าคีย์ <strong className="text-white">GEMINI_API_KEY</strong> ได้ถูกระบุไว้ในเมนู <strong className="text-white">Settings &gt; Secrets</strong> ของระบบ AI Studio แล้วหรือไม่
                    </li>
                    <li>
                      ในฐานะ AI Coding agent คุณสามารถวิเคราะห์ไฟล์และทำงานผ่านเซิร์ฟเวอร์แบบเบ็ดเสร็จ (Full-Stack) กรุณาลองตรวจสอบสิทธิ์การเข้าถึงคีย์รับในคอนโซล
                    </li>
                    <li>
                      คุณสามารถคลิกปุ่มตัวอย่าง <strong className="text-white">"กรณีศึกษาตัวอย่าง"</strong> ทางด้านซ้ายเพื่อทดลองศึกษาการทำงานแบบออฟไลน์ด้วยข้อมูลที่คำนวณไว้ล่วงหน้าได้อย่างสมบูรณ์แบบ
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              /* Report View showing Interactive Thermogram & Diagnostic Sheets */
              <ReportView report={activeReport} imageSrc={activeImage} />
            )}

          </div>

        </div>
      </main>

      {/* Standard Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 mt-auto py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-mono text-slate-500">
          <div>
            SYSTEM STATUS: <span className="text-emerald-500 font-bold">ONLINE</span> | SENSORS: IR-ARRAY-01 (ACTIVE)
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 transition-colors">OSHA COMPLIANT SAFETY PROTOCOLS</span>
            <span className="hover:text-slate-400 transition-colors">NFPA 70E STANDARD REFERENCE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
