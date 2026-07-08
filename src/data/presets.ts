import { PresetSample } from "../types";

// Helper to generate a detailed SVG thermal image as a Data URL
const createThermalSvg = (
  title: string,
  hotSpotX: number,
  hotSpotY: number,
  hotColor: string = "#ffffff", // Center of hot spot
  midColor: string = "#facc15", // Warm glow
  maxTemp: number = 85,
  minTemp: number = 25
): string => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%" style="background-color: #0d0a21; font-family: monospace;">
      <defs>
        <!-- Background thermal gradient (ambient purple to cool blue) -->
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020024" />
          <stop offset="40%" stop-color="#14022a" />
          <stop offset="80%" stop-color="#1b1c54" />
          <stop offset="100%" stop-color="#05336b" />
        </linearGradient>

        <!-- Hotspot radial gradient -->
        <radialGradient id="hotspotGrad" cx="${hotSpotX}%" cy="${hotSpotY}%" r="28%">
          <stop offset="0%" stop-color="${hotColor}" stop-opacity="1" />
          <stop offset="15%" stop-color="#facc15" stop-opacity="1" /> <!-- Yellow -->
          <stop offset="35%" stop-color="#ea580c" stop-opacity="0.9" /> <!-- Orange -->
          <stop offset="60%" stop-color="#dc2626" stop-opacity="0.8" /> <!-- Red -->
          <stop offset="85%" stop-color="#7c1fa2" stop-opacity="0.5" /> <!-- Purple -->
          <stop offset="100%" stop-color="#1d1b82" stop-opacity="0" /> <!-- Fade to blue -->
        </radialGradient>

        <!-- Color scale bar gradient -->
        <linearGradient id="scaleGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#05336b" />   <!-- Cool blue -->
          <stop offset="25%" stop-color="#7c1fa2" />  <!-- Purple -->
          <stop offset="50%" stop-color="#dc2626" />  <!-- Red -->
          <stop offset="75%" stop-color="#ea580c" />  <!-- Orange -->
          <stop offset="90%" stop-color="#facc15" />  <!-- Yellow -->
          <stop offset="100%" stop-color="#ffffff" /> <!-- White Hot -->
        </linearGradient>

        <!-- Soft grid pattern to simulate camera resolution -->
        <pattern id="pixelGrid" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="none" stroke="#ffffff" stroke-width="0.1" stroke-opacity="0.15" />
        </pattern>
      </defs>

      <!-- Draw thermal background -->
      <rect width="800" height="600" fill="url(#bgGrad)" />

      <!-- Draw some faint structural schematics representing electrical cabinet -->
      <g stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.12" fill="none">
        <!-- Vertical Busbars -->
        <rect x="220" y="80" width="50" height="420" rx="3" />
        <rect x="375" y="80" width="50" height="420" rx="3" />
        <rect x="530" y="80" width="50" height="420" rx="3" />
        
        <!-- Connection terminals -->
        <circle cx="245" cy="180" r="14" />
        <circle cx="400" cy="180" r="14" />
        <circle cx="555" cy="180" r="14" />
        
        <circle cx="245" cy="350" r="14" />
        <circle cx="400" cy="350" r="14" />
        <circle cx="555" cy="350" r="14" />

        <!-- Wiring connections -->
        <path d="M 245,180 L 245,280 L 150,280" />
        <path d="M 400,180 L 400,280 L 150,300" />
        <path d="M 555,180 L 555,280 L 150,320" />
      </g>

      <!-- Overlay the hotspot glow -->
      <rect width="800" height="600" fill="url(#hotspotGrad)" />

      <!-- Apply pixelation overlay for authentic camera sensor aesthetic -->
      <rect width="800" height="600" fill="url(#pixelGrid)" />

      <!-- Thermography Crosshair SP01 -->
      <g transform="translate(${(hotSpotX / 100) * 800}, ${(hotSpotY / 100) * 600})">
        <!-- Target circles -->
        <circle cx="0" cy="0" r="8" fill="none" stroke="#ffffff" stroke-width="1" />
        <circle cx="0" cy="0" r="2" fill="#ffffff" />
        <!-- Cross lines -->
        <line x1="-18" y1="0" x2="-5" y2="0" stroke="#ffffff" stroke-width="1" />
        <line x1="5" y1="0" x2="18" y2="0" stroke="#ffffff" stroke-width="1" />
        <line x1="0" y1="-18" x2="0" y2="-5" stroke="#ffffff" stroke-width="1" />
        <line x1="0" y1="5" x2="0" y2="18" stroke="#ffffff" stroke-width="1" />
        <!-- Temp Tag -->
        <rect x="22" y="-12" width="90" height="24" rx="3" fill="#000000" fill-opacity="0.75" stroke="#ffffff" stroke-width="0.7" />
        <text x="28" y="4" fill="#ffffff" font-size="11" font-weight="bold">SP01:${maxTemp.toFixed(1)}°C</text>
      </g>

      <!-- Reference point SP02 (Cool/Normal spot) -->
      <g transform="translate(${(hotSpotX < 50 ? hotSpotX + 25 : hotSpotX - 25) / 100 * 800}, ${450})">
        <circle cx="0" cy="0" r="4" fill="none" stroke="#60a5fa" stroke-width="1" />
        <circle cx="0" cy="0" r="1.5" fill="#60a5fa" />
        <line x1="-10" y1="0" x2="-3" y2="0" stroke="#60a5fa" stroke-width="0.8" />
        <line x1="3" y1="0" x2="10" y2="0" stroke="#60a5fa" stroke-width="0.8" />
        <line x1="0" y1="-10" x2="0" y2="-3" stroke="#60a5fa" stroke-width="0.8" />
        <line x1="0" y1="3" x2="0" y2="10" stroke="#60a5fa" stroke-width="0.8" />
        <rect x="14" y="-10" width="90" height="20" rx="3" fill="#000000" fill-opacity="0.7" stroke="#60a5fa" stroke-width="0.7" />
        <text x="20" y="4" fill="#60a5fa" font-size="10">SP02:${minTemp.toFixed(1)}°C</text>
      </g>

      <!-- Thermography Legend Panel on Right -->
      <g transform="translate(730, 80)">
        <!-- Scale Bar -->
        <rect x="0" y="0" width="18" height="420" rx="2" fill="url(#scaleGrad)" stroke="#ffffff" stroke-width="1" stroke-opacity="0.5" />
        
        <!-- Scale Ticks -->
        <text x="26" y="10" fill="#ffffff" font-size="11" font-weight="bold">${maxTemp}°C</text>
        <text x="26" y="115" fill="#e2e8f0" font-size="10">${((maxTemp - minTemp) * 0.75 + minTemp).toFixed(0)}°C</text>
        <text x="26" y="220" fill="#e2e8f0" font-size="10">${((maxTemp - minTemp) * 0.5 + minTemp).toFixed(0)}°C</text>
        <text x="26" y="325" fill="#e2e8f0" font-size="10">${((maxTemp - minTemp) * 0.25 + minTemp).toFixed(0)}°C</text>
        <text x="26" y="420" fill="#60a5fa" font-size="11" font-weight="bold">${minTemp}°C</text>
      </g>

      <!-- Camera Info Overlay -->
      <g transform="translate(25, 45)" fill="#00ff00" font-size="11" font-weight="bold">
        <text x="0" y="0" fill-opacity="0.85">IR THERMOGRAPHY CAMERA</text>
        <text x="0" y="18" fill-opacity="0.75" font-size="10">E: 0.95  BgTemp: 25.0°C</text>
        <text x="0" y="34" fill-opacity="0.75" font-size="10">FOV: 24° x 18°</text>
      </g>

      <g transform="translate(25, 545)" fill="#ffffff" font-size="11">
        <text x="0" y="0" fill="#facc15" font-weight="bold">STATUS: OVERHEAT DETECTED</text>
        <text x="0" y="18" fill-opacity="0.6">DATE: 2026-07-07</text>
        <text x="0" y="34" fill-opacity="0.6">TIME: 19:35:47 UTC</text>
      </g>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const PRESET_SAMPLES: PresetSample[] = [
  {
    id: "sample_breaker_critical",
    title: "จุดต่อขั้วสายเมนเบรกเกอร์ (Main Breaker Connection)",
    description: "ขั้วต่อสายไฟเบรกเกอร์หลักขนาด 250A เกิดความร้อนสูงจัดผิดปกติที่ขั้วเฟส B (Phase B)",
    imageUrl: createThermalSvg("Main Breaker Phase B Hotspot", 50, 30, "#ffffff", "#facc15", 88.5, 26.2),
    report: {
      riskLevel: "Critical",
      generalAssessment: "จากการวิเคราะห์ภาพถ่ายความร้อนอินฟราเรดของชุดแผงควบคุมหลัก พบจุดร้อนวิกฤต (Critical Hotspot) บริเวณจุดต่อสายไฟ Phase B ของเมนเบรกเกอร์หลัก มีอุณหภูมิสูงสุดถึง 88.5°C และผลต่างอุณหภูมิ (Delta T) สูงถึง 62.3°C ถือเป็นความเสี่ยงขั้นวิกฤตที่อาจส่งผลให้พลาสติกหุ้มสายไฟหลอมละลาย เกิดไฟฟ้าลัดวงจร หรือเกิดเพลิงไหม้ได้ในเวลาอันสั้น คาดว่าเกิดจากแรงบิดสัมผัสหลวมหรือการเกิดปฏิกิริยาออกซิเดชันสูงที่หน้าสัมผัส",
      spots: [
        {
          componentName: "ขั้วต่อสายไฟฟ้าเฟส B เมนเบรกเกอร์ (Main Breaker Phase B Lug)",
          measuredTempCelsius: 88.5,
          referenceTempCelsius: 26.2,
          tempDifferenceCelsius: 62.3,
          coordinatePercent: { x: 50.0, y: 30.0 },
          severityDescription: "อุณหภูมิสูงจัด 88.5°C (ขีดจำกัดปลอดภัยไม่ควรเกิน 55°C สำหรับสภาพแวดล้อม 25°C) พลาสติกฉนวนเริ่มเสียสภาพ ควรรีบตัดไฟและซ่อมบำรุงทันที"
        }
      ],
      keyIssues: [
        "น็อตยึดสายไฟ (Terminal Screw) เฟส B หลวมหรือขันด้วยแรงบิดไม่แน่นหนาพอตามมาตรฐานสเปก",
        "เกิดคราบออกไซด์หรือสนิมเกาะที่ขั้วสัมผัสทองแดง ทำให้อิมพีแดนซ์ (ความต้านทานสัมผัส) สูงขึ้นอย่างมาก",
        "อาจเกิดกระแสไหลเกินในเฟส B หรือสภาวะโหลดไม่สมดุล (Unbalanced Load) ชั่วขณะ"
      ],
      recommendations: [
        {
          action: "ทำการตัดกระแสไฟฟ้า (Shutdown/Isolate) อุปกรณ์เมนเบรกเกอร์ชุดนี้ทันทีเพื่อความปลอดภัยสูงสุง",
          timeframe: "ทันทีภายใน 24 ชั่วโมง",
          safetyPrecaution: "ต้องทำ LOTO (Lockout/Tagout) และใช้เครื่องมือตรวจเช็คแรงดันไฟฟ้ากระแสสลับจนมั่นใจว่าเป็นศูนย์ก่อนสัมผัสอุปกรณ์"
        },
        {
          action: "ถอดประกอบขั้วสายไฟเพื่อขัดทำความสะอาดผิวหน้าสัมผัส ขจัดคราบออกไซด์ด้วยกระดาษทรายละเอียดหรือน้ำยาทำความสะอาดหน้าสัมผัสเคมีโดยเฉพาะ",
          timeframe: "ระหว่างการซ่อมบำรุงในขั้นตอนแรก",
          safetyPrecaution: "สวมถุงมือป้องกันสารเคมีและแว่นตานิรภัยขณะปฏิบัติงาน"
        },
        {
          action: "เปลี่ยนหางปลาหรือตัวนำสัมผัสหากพบว่ามีรอยไหม้หรือเสียรูปถาวร จากนั้นประกอบกลับและขันกวดด้วยประแจทอร์ค (Torque Wrench) ตามแรงบิดที่ผู้ผลิตระบุ",
          timeframe: "ในขั้นตอนการประกอบกลับ",
          safetyPrecaution: "ห้ามใช้ความรู้สึกในการขันแน่น ให้ยึดตามค่าแรงบิดมาตรฐานทางวิศวกรรมไฟฟ้าเท่านั้น"
        }
      ]
    }
  },
  {
    id: "sample_transformer_high",
    title: "จุดต่อบูชชิ่งหม้อแปลงไฟฟ้า (Transformer Bushing Connection)",
    description: "จุดต่อสายไฟทางด้านแรงต่ำ (Low Voltage Bushing) ของหม้อแปลงจำหน่าย เกิดความร้อนสะสมสูง",
    imageUrl: createThermalSvg("Transformer Bushing Hotspot", 31, 30, "#fde047", "#ea580c", 62.4, 31.8),
    report: {
      riskLevel: "High",
      generalAssessment: "พบจุดร้อนความเสี่ยงสูง (High Risk) บริเวณขั้วต่อบุชชิ่งด้านแรงต่ำเฟส A ของหม้อแปลงจำหน่าย อุณหภูมิสะสมวัดได้ 62.4°C ผลต่างอุณหภูมิเปรียบเทียบกับขั้วเฟสอื่นที่โหลดใกล้เคียงกัน (Delta T = 30.6°C) อยู่ในเกณฑ์อันตรายที่ระบุว่าเกิดความร้อนสะสมแบบผิดปกติอย่างมีนัยสำคัญ หากปล่อยทิ้งไว้อาจทำให้ชิ้นส่วนซีลยาง (Gasket) สึกหรอ เสื่อมสภาพ และนำไปสู่ปัญหาน้ำมันหม้อแปลงรั่วซึมรวมถึงความเสียหายทางโครงสร้างที่รุนแรงขึ้น",
      spots: [
        {
          componentName: "ขั้วต่อบูชชิ่งด้านแรงต่ำ เฟส A (LV Bushing Phase A Terminal)",
          measuredTempCelsius: 62.4,
          referenceTempCelsius: 31.8,
          tempDifferenceCelsius: 30.6,
          coordinatePercent: { x: 31.0, y: 30.0 },
          severityDescription: "อุณหภูมิ 62.4°C มีความต่างกับขั้วอื่นชัดเจน (Delta T > 30°C) ชี้ถึงการสัมผัสที่ไม่ดี มีความร้อนแผ่ออกมาสะสม"
        }
      ],
      keyIssues: [
        "การสัมผัสระหว่างแกนเกลียวทองเหลืองของบูชชิ่งกับแคลมป์ยึด (Spade Terminal) หลวมเนื่องจากการสั่นสะเทือนต่อเนื่องของหม้อแปลง",
        "ซีลยางกันซึมเริ่มมีความร้อนผ่านเข้าไปรบกวน อาจเริ่มหมดอายุการใช้งานทำให้เกิดการสึกหรอสะสม"
      ],
      recommendations: [
        {
          action: "วางแผนการดับไฟเพื่อขันกวดแคลมป์ยึดบูชชิ่งหม้อแปลงด้วยประแจทอร์ค และเปลี่ยนซีลยางโอริงหากตรวจพบการเสื่อมสภาพทางกายภาพ",
          timeframe: "กำหนดแผนซ่อมแซมเร่งด่วนภายใน 3-7 วัน",
          safetyPrecaution: "ต้องประสานงานปลดไฟแรงสูงจากดรอปเอาท์ฟิวส์ลิ้งค์ (Drop-out Fuse) ด้านแรงสูงก่อน และทำการต่อสายดินชั่วคราว (Safety Grounding) เสมอ"
        },
        {
          action: "ตรวจสอบสภาวะความสมดุลของกระแสไฟฟ้าของแต่ละเฟส เพื่อยืนยันว่ากระแสไม่ได้โหลดเกินพิกัดในเฟส A เป็นกรณีพิเศษ",
          timeframe: "ตรวจสอบทันทีในเวลาทำงานปกติ",
          safetyPrecaution: "ใช้แคลมป์มิเตอร์วัดกระแสไฟฟ้าด้วยความระมัดระวังและสวมใส่ถุงมือกันไฟฟ้าแรงต่ำพิกัดที่เหมาะสม"
        }
      ]
    }
  },
  {
    id: "sample_busbar_medium",
    title: "จุดเชื่อมต่อบัสบาร์ทองแดง (Copper Busbar Splice Joint)",
    description: "พบจุดร้อนปานกลางบริเวณรอยต่อ (Splice Joint) ของบัสบาร์จ่ายกำลังไฟฟ้าในตู้ MDB",
    imageUrl: createThermalSvg("Copper Busbar Splice Hotspot", 69.5, 58.5, "#ea580c", "#dc2626", 48.7, 34.1),
    report: {
      riskLevel: "Medium",
      generalAssessment: "ตรวจพบจุดร้อนระดับความเสี่ยงปานกลาง (Medium Risk) บริเวณสลักเกลียวเชื่อมต่อบัสบาร์จ่ายกำลังไฟฟ้า อุณหภูมิสูงสุดอยู่ที่ 48.7°C และมีผลต่างอุณหภูมิ Delta T เท่ากับ 14.6°C เมื่อเทียบกับระนาบใกล้เคียง แม้ว่าจะยังไม่ถึงระดับวิกฤตทันที แต่แสดงถึงความผิดปกติในการกระจายความร้อนและแรงสัมผัสที่เริ่มเสื่อมสภาพ ควรบันทึกเข้าแผนงานซ่อมบำรุงเพื่อรักษาเสถียรภาพและยืดอายุการใช้งานระยะยาวของบัสบาร์หลัก",
      spots: [
        {
          componentName: "สลักเกลียวยึดบัสบาร์ช่วงต่อขยาย (Busbar Joint Splice Bolt)",
          measuredTempCelsius: 48.7,
          referenceTempCelsius: 34.1,
          tempDifferenceCelsius: 14.6,
          coordinatePercent: { x: 69.5, y: 58.5 },
          severityDescription: "ความร้อนปานกลาง 48.7°C เริ่มส่งผลกระทบต่อประสิทธิภาพการส่งผ่านกำลังไฟฟ้าสะสม"
        }
      ],
      keyIssues: [
        "สลักเกลียวต่อร่วมเริ่มคลายตัวช้าๆ จากผลของความร้อนยืดหดตัวซ้ำๆ (Thermal Cycling) ระหว่างช่วงโหลดสูงและโหลดต่ำ",
        "หน้าสัมผัสบัสบาร์ทองแดงไม่มีการทาสารเคลือบหน้าสัมผัสเพื่อป้องกันการเกิดออกซิเดชัน (Joint Compound)"
      ],
      recommendations: [
        {
          action: "ทำการขันกวดสลักเกลียวด้วยค่าแรงบิดที่เหมาะสม และทำความสะอาดบัสบาร์พร้อมทั้งทา Joint Compound เพื่อป้องกันออกไซด์ในอนาคต",
          timeframe: "ในรอบแผนซ่อมบำรุงประจำเดือนถัดไป หรือสัปดาห์หน้า",
          safetyPrecaution: "ตัดกระแสไฟหลักของชุดบัสบาร์นี้ ตรวจวัดไฟให้แน่ใจว่าปิดสนิท และทำงานตามขั้นตอนบำรุงรักษาอย่างรอบคอบ"
        }
      ]
    }
  }
];
