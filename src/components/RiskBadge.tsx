import React from "react";
import { AlertTriangle, ShieldCheck, Flame, AlertCircle } from "lucide-react";
import { RiskLevel } from "../types";

interface RiskBadgeProps {
  level: RiskLevel;
}

export default function RiskBadge({ level }: RiskBadgeProps) {
  const getBadgeConfig = () => {
    switch (level) {
      case "Critical":
        return {
          bg: "bg-red-950/40 text-red-400 border-red-900/50",
          accentBg: "bg-red-600",
          text: "อันตรายขั้นวิกฤต (Critical)",
          icon: <Flame className="w-5 h-5 animate-pulse text-red-400" />,
          description: "ต้องแก้ไขทันทีเพื่อป้องกันอัคคีภัยหรืออุปกรณ์ละลายเสียหายรุนแรง",
        };
      case "High":
        return {
          bg: "bg-orange-950/40 text-orange-400 border-orange-900/50",
          accentBg: "bg-orange-500",
          text: "ความเสี่ยงสูง (High)",
          icon: <AlertCircle className="w-5 h-5 text-orange-400" />,
          description: "ควรกำหนดแผนและเร่งดำเนินซ่อมบำรุงโดยเร็วที่สุด",
        };
      case "Medium":
        return {
          bg: "bg-yellow-950/40 text-yellow-400 border-yellow-900/50",
          accentBg: "bg-yellow-500",
          text: "ความเสี่ยงปานกลาง (Medium)",
          icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
          description: "ควรบันทึกลงในแผนซ่อมบำรุงรอบถัดไปและคอยเฝ้าระวังอุณหภูมิ",
        };
      case "Normal":
      default:
        return {
          bg: "bg-emerald-950/40 text-emerald-400 border-emerald-900/50",
          accentBg: "bg-emerald-600",
          text: "ปกติ / เฝ้าระวัง (Normal)",
          icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
          description: "อุณหภูมิอยู่ในระดับปกติหรือมีความต่างน้อยมาก ทำการบำรุงรักษาเชิงป้องกันตามปกติ",
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <div id={`risk-badge-${level}`} className={`flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl border ${config.bg} transition-all duration-300`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center`}>
          {config.icon}
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold opacity-60">RISK STATE LEVEL</span>
          <h3 className="text-sm font-bold leading-tight text-white">{config.text}</h3>
        </div>
      </div>
      <div className="hidden md:block h-8 w-px bg-slate-800"></div>
      <div className="text-xs font-semibold leading-relaxed text-slate-300 flex-1">
        {config.description}
      </div>
    </div>
  );
}
