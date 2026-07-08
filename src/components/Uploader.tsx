import React, { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, AlertCircle, RefreshCw } from "lucide-react";

interface UploaderProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  isLoading: boolean;
}

export default function Uploader({ onImageSelected, isLoading }: UploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("กรุณาอัปโหลดไฟล์รูปภาพที่ถูกต้องเท่านั้น (เช่น PNG, JPEG, WebP)");
      return;
    }

    // Validate size (max 12MB)
    if (file.size > 12 * 1024 * 1024) {
      setError("ขนาดรูปภาพต้องไม่เกิน 12MB");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageSelected(reader.result, file.type);
      } else {
        setError("ไม่สามารถอ่านข้อมูลรูปภาพได้สำเร็จ");
      }
    };
    reader.onerror = () => {
      setError("เกิดข้อผิดพลาดในการโหลดไฟล์รูปภาพ");
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="file-uploader-container" className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`relative group border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer min-h-[200px] ${
          isDragActive
            ? "border-cyan-500 bg-cyan-950/20 scale-[0.99]"
            : "border-slate-800 hover:border-cyan-500 hover:bg-slate-900/50 bg-slate-950"
        } ${isLoading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={isLoading}
        />

        {isLoading ? (
          <div className="flex flex-col items-center space-y-3 animate-pulse">
            <div className="p-3 bg-slate-900 rounded border border-slate-800 flex items-center justify-center relative">
              <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
            </div>
            <div className="text-center">
              <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono">ANALYZE_STREAMING_DATA...</h4>
              <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">
                ระบบกำลังวิเคราะห์ภาพถ่ายความร้อนด้วยพลัง AI เพื่อวัดระดับอุณหภูมิและความต้านทานความร้อนสะสม
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="p-3 bg-slate-900 group-hover:bg-cyan-950 group-hover:border-cyan-500/50 rounded border border-slate-800 flex items-center justify-center transition-colors duration-300">
              <UploadCloud className="w-6 h-6 text-slate-500 group-hover:text-cyan-400 transition-colors duration-300" />
            </div>
            <div>
              <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center justify-center gap-1">
                ลากภาพที่นี่ หรือ <span className="text-cyan-400 group-hover:underline">คลิกเพื่ออัปโหลด</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1 font-mono">
                PNG, JPG, WEBP (MAX 12MB)
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-950/40 border border-red-900/40 flex items-center gap-2 text-red-400 text-xs font-semibold animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
