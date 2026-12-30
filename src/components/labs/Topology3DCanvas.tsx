import React, { useState } from 'react';
import {
  Building2,
  Cable,
  CheckCircle2,
  Cpu,
  Eye,
  GripVertical,
  Hand,
  Monitor,
  RotateCcw,
  Router,
  ShieldCheck,
  Wifi,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  DesignStageKey,
  TopologyChoices,
  TopologyGradeResult,
  TopologyScenario,
} from '../../utils/networkTopology';

interface Topology3DCanvasProps {
  scenario: TopologyScenario;
  choices: TopologyChoices;
  result: TopologyGradeResult | null;
  onDropChoice: (stageKey: DesignStageKey, optionId: string) => void;
}

const STAGE_COLORS: Record<DesignStageKey, { ring: string; bg: string; badge: string }> = {
  edge: {
    ring: 'border-sky-400',
    bg: 'from-sky-500/25 to-blue-600/20',
    badge: 'bg-sky-500 text-white',
  },
  backboneCable: {
    ring: 'border-amber-400',
    bg: 'from-amber-500/25 to-orange-600/20',
    badge: 'bg-amber-500 text-slate-950',
  },
  distribution: {
    ring: 'border-cyan-400',
    bg: 'from-cyan-500/25 to-teal-600/20',
    badge: 'bg-cyan-500 text-slate-950',
  },
  addressing: {
    ring: 'border-emerald-400',
    bg: 'from-emerald-500/25 to-green-600/20',
    badge: 'bg-emerald-500 text-slate-950',
  },
};

function getStageIcon(key: DesignStageKey) {
  switch (key) {
    case 'edge':
      return Router;
    case 'distribution':
      return Cpu;
    case 'backboneCable':
      return Cable;
    case 'addressing':
      return ShieldCheck;
  }
}

export function Topology3DCanvas({ scenario, choices, result, onDropChoice }: Topology3DCanvasProps) {
  const [pitch, setPitch] = useState(52);
  const [yaw, setYaw] = useState(-22);
  const [zoom, setZoom] = useState(1);

  const [draggingOrbiter, setDraggingOrbiter] = useState(false);
  const [lastPointer, setLastPointer] = useState<{ x: number; y: number } | null>(null);

  const [draggedItem, setDraggedItem] = useState<{ stageKey: DesignStageKey; optionId: string } | null>(null);
  const [hoverStage, setHoverStage] = useState<DesignStageKey | null>(null);
  const [paletteStageFilter, setPaletteStageFilter] = useState<DesignStageKey | 'all'>('all');
  const [dropNotice, setDropNotice] = useState<string>('');

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-drop-zone="true"]') || target.closest('button')) return;
    setDraggingOrbiter(true);
    setLastPointer({ x: e.clientX, y: e.clientY });
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingOrbiter || !lastPointer) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    setYaw((prev) => Math.max(-65, Math.min(65, prev + dx * 0.35)));
    setPitch((prev) => Math.max(20, Math.min(75, prev - dy * 0.35)));
    setLastPointer({ x: e.clientX, y: e.clientY });
  };

  const handleCanvasPointerUp = () => {
    setDraggingOrbiter(false);
    setLastPointer(null);
  };

  const handleDropOnZone = (zoneKey: DesignStageKey, e: React.DragEvent) => {
    e.preventDefault();
    setHoverStage(null);
    let payload = draggedItem;
    if (!payload) {
      try {
        const raw = e.dataTransfer.getData('application/json');
        if (raw) payload = JSON.parse(raw);
      } catch {
        // ignore parse failure
      }
    }
    if (!payload) return;

    if (payload.stageKey !== zoneKey) {
      setDropNotice('Thiết bị này thuộc nhóm khác — hãy kéo vào đúng ô đang phát sáng nhấp nháy!');
      setTimeout(() => setDropNotice(''), 2600);
    } else {
      setDropNotice('');
    }
    onDropChoice(payload.stageKey, payload.optionId);
    setDraggedItem(null);
  };

  const getOptionDetails = (key: DesignStageKey) => {
    const stage = scenario.stages.find((s) => s.key === key);
    return stage?.options.find((o) => o.id === choices[key]);
  };

  const getAuditForStage = (key: DesignStageKey) => result?.checks.find((c) => c.key === key);

  const stageOrder: { key: DesignStageKey; slotTitle: string; slotSub: string }[] =
    scenario.id === 'lab-room'
      ? [
          { key: 'edge', slotTitle: 'Bệ 1: Cổng Nhà mạng & Router', slotSub: 'Góc Cáp quang vào phòng' },
          { key: 'backboneCable', slotTitle: 'Bệ 2: Đường Dây Mạng Sàn', slotSub: 'Máng cáp đến 40 máy' },
          { key: 'distribution', slotTitle: 'Bệ 3: Tủ Rack Chia Cổng', slotSub: 'Switch trung tâm 40 PC' },
          { key: 'addressing', slotTitle: 'Bệ 4: Quy hoạch IP & Máy GV', slotSub: 'DHCP + Static Printer/GV' },
        ]
      : scenario.id === 'school-campus'
        ? [
            { key: 'edge', slotTitle: 'Tòa A: Biên & Firewall Trường', slotSub: 'Dual-WAN bảo vệ toàn trường' },
            { key: 'backboneCable', slotTitle: 'Sân trường: Trục nối 3 Tòa', slotSub: 'Kết nối ngoài trời >150m' },
            { key: 'distribution', slotTitle: 'Core Switch → Tòa B & Tòa C', slotSub: 'Chuyển mạch 3 Khu nhà' },
            { key: 'addressing', slotTitle: 'Phân vùng VLAN Toàn trường', slotSub: 'GV / Học sinh / Camera' },
          ]
        : scenario.id === 'office-building'
          ? [
              { key: 'edge', slotTitle: 'Tầng Hầm: NGFW & DMZ', slotSub: 'Bảo vệ Server công ty' },
              { key: 'backboneCable', slotTitle: 'Trục Đứng 5 Tầng (Riser)', slotSub: 'Cạnh dây điện thang máy' },
              { key: 'distribution', slotTitle: 'Tủ Switch Các Tầng 1–5', slotSub: 'Cấp LAN + Điện cho AP/Cam' },
              { key: 'addressing', slotTitle: 'Wi-Fi Roaming & Subnet Phòng', slotSub: 'Không rớt cuộc gọi liên tầng' },
            ]
          : [
              { key: 'edge', slotTitle: 'Router QoS Giới hạn Băng thông', slotSub: 'Chống 1 khách tải sập quán' },
              { key: 'backboneCable', slotTitle: 'Dây Cáp Lên Trần & Quầy', slotSub: 'Kết nối AP & Camera' },
              { key: 'distribution', slotTitle: 'AP Phát Sóng & Dây Quầy POS', slotSub: 'Chịu tải 80 bạn đọc + POS' },
              { key: 'addressing', slotTitle: 'Cô lập Guest VLAN & POS', slotSub: 'Chặn khách dò máy thu ngân' },
            ];

  const isFiberChosen = choices.backboneCable.includes('fiber') || choices.backboneCable.includes('cat6');

  const visibleStages =
    paletteStageFilter === 'all'
      ? scenario.stages
      : scenario.stages.filter((s) => s.key === paletteStageFilter);

  return (
    <div className="space-y-4">
      {/* Camera Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900/95 border border-slate-800 px-4 py-2.5 text-xs text-slate-200">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Kéo-thả</strong> thẻ bên phải vào đúng <strong>Bệ 3D phát sáng</strong> (hoặc giữ chuột kéo nền để
            xoay mô hình 3D).
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPitch(52);
              setYaw(-22);
              setZoom(1);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-medium"
          >
            <RotateCcw className="w-3 h-3" /> Góc 3D Chuẩn
          </button>
          <button
            type="button"
            onClick={() => {
              setPitch(24);
              setYaw(0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <Eye className="w-3 h-3" /> Nhìn Thẳng
          </button>
          <button
            type="button"
            onClick={() => {
              setPitch(72);
              setYaw(0);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Từ Trên
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ 3D"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Phóng to 3D"
            onClick={() => setZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {dropNotice && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-700 dark:text-amber-300">
          {dropNotice}
        </div>
      )}

      {/* Split 3D Stage & Draggable Palette */}
      <div className="grid gap-4 xl:grid-cols-12 items-start">
        <div
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
          className={`xl:col-span-7 relative min-h-[430px] sm:min-h-[470px] rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-950 via-[#091529] to-slate-950 overflow-hidden select-none flex items-center justify-center p-4 ${
            draggingOrbiter ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ perspective: '1150px' }}
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(56,189,248,0.45) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
            <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold">
              Mô hình 3D • {scenario.title}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900/80 text-slate-400 text-[10px] font-mono">
              Pitch {Math.round(pitch)}° • Yaw {Math.round(yaw)}°
            </span>
          </div>

          {/* 3D Isometric Plane */}
          <div
            className="relative transition-transform duration-150 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `scale(${zoom}) rotateX(${pitch}deg) rotateZ(${yaw}deg)`,
              width: '100%',
              maxWidth: '540px',
            }}
          >
            <div
              className="relative rounded-2xl border-2 border-cyan-500/40 bg-slate-900/95 p-5 shadow-2xl"
              style={{
                transformStyle: 'preserve-3d',
                boxShadow: '0 22px 45px rgba(2, 132, 199, 0.25), inset 0 0 32px rgba(14, 165, 233, 0.12)',
              }}
            >
              <div
                className="absolute inset-x-2 -bottom-3 h-3 rounded-b-xl bg-gradient-to-r from-cyan-800 via-sky-700 to-cyan-800 border-b border-x border-cyan-400/50 pointer-events-none"
                style={{ transform: 'rotateX(-75deg) translateY(2px)' }}
              />

              <div
                className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3"
                style={{ transform: 'translateZ(10px)' }}
              >
                <div className="flex items-center gap-2">
                  {scenario.id === 'lab-room' && <Monitor className="w-4 h-4 text-sky-400" />}
                  {scenario.id === 'office-building' && <Building2 className="w-4 h-4 text-amber-400" />}
                  {(scenario.id === 'school-campus' || scenario.id === 'cafe-library') && (
                    <Wifi className="w-4 h-4 text-emerald-400" />
                  )}
                  <span className="text-xs font-bold text-cyan-200 tracking-wide uppercase">
                    {scenario.id === 'lab-room' && 'Mặt bằng 3D Phòng Tin Học (40 PC)'}
                    {scenario.id === 'school-campus' && 'Khuôn viên 3D Trường Học (3 Tòa nhà)'}
                    {scenario.id === 'office-building' && 'Tháp Văn Phòng 3D (5 Tầng + Trục Đứng)'}
                    {scenario.id === 'cafe-library' && 'Mặt bằng 3D Thư viện / Quán Café'}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    isFiberChosen ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isFiberChosen ? 'Cáp tốc độ cao ACTIVE' : 'Cáp băng thông thấp'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 relative" style={{ transformStyle: 'preserve-3d' }}>
                {stageOrder.map((slot, idx) => {
                  const opt = getOptionDetails(slot.key);
                  const audit = getAuditForStage(slot.key);
                  const colors = STAGE_COLORS[slot.key];
                  const Icon = getStageIcon(slot.key);
                  const isTargetMatch = draggedItem?.stageKey === slot.key;
                  const isHovered = hoverStage === slot.key || isTargetMatch;
                  const zHeight = scenario.id === 'office-building' ? 28 - idx * 4 : 18;

                  return (
                    <div
                      key={slot.key}
                      data-drop-zone="true"
                      onClick={() => setPaletteStageFilter(slot.key)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setHoverStage(slot.key);
                      }}
                      onDragLeave={() => setHoverStage((prev) => (prev === slot.key ? null : prev))}
                      onDrop={(e) => handleDropOnZone(slot.key, e)}
                      className={`relative rounded-xl border-2 p-3 transition-all cursor-pointer bg-gradient-to-br ${colors.bg} ${
                        audit
                          ? audit.ok
                            ? 'border-emerald-400 shadow-lg shadow-emerald-500/25'
                            : 'border-rose-500 shadow-lg shadow-rose-500/25'
                          : isHovered
                            ? `${colors.ring} ring-4 ring-white/30 scale-[1.03]`
                            : 'border-slate-700/80 hover:border-sky-400'
                      }`}
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: `translateZ(${zHeight}px)`,
                      }}
                    >
                      <div
                        className="absolute inset-x-1 -bottom-2 h-2 rounded-b-lg bg-slate-800/95 border-b border-slate-600/60 pointer-events-none"
                        style={{ transform: 'translateZ(-8px)' }}
                      />

                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${colors.badge}`}>
                          Bệ #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          {audit &&
                            (audit.ok ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            ))}
                          <Icon className="w-4 h-4 text-white/90" />
                        </div>
                      </div>

                      <div className="text-xs font-bold text-white leading-snug">{slot.slotTitle}</div>
                      <div className="text-[10px] text-slate-300/80 mb-2">{slot.slotSub}</div>

                      <div className="rounded-lg bg-slate-950/90 border border-slate-700/80 px-2.5 py-2 flex items-center justify-between gap-2 shadow-inner">
                        <span className="text-[11px] font-semibold text-sky-200 truncate">
                          {opt?.shortTag || 'Kéo thả vào đây'}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="mt-4 rounded-xl bg-slate-950/90 border border-slate-800 px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                style={{ transform: 'translateZ(12px)' }}
              >
                <span className="text-slate-400 font-mono truncate">
                  Đường truyền 3D: ISP → {getOptionDetails('edge')?.shortTag} → {getOptionDetails('distribution')?.shortTag}
                </span>
                <span className="text-cyan-400 font-bold shrink-0">3D LIVE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Draggable Equipment Palette */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Kho Thiết bị &amp; Cáp 3D (Kéo &amp; Thả)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Kéo thẻ dưới đây thả vào ô Bệ #1–#4 trên mô hình 3D (hoặc bấm trực tiếp để lắp nhanh)
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteStageFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                paletteStageFilter === 'all'
                  ? 'bg-sky-500 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Tất cả (4 nhóm)
            </button>
            {scenario.stages.map((st, idx) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setPaletteStageFilter(st.key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  paletteStageFilter === st.key
                    ? 'bg-sky-500 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Bệ #{idx + 1}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[385px] overflow-y-auto pr-1">
            {visibleStages.map((stage) => {
              const colors = STAGE_COLORS[stage.key];
              const activeId = choices[stage.key];
              return (
                <div key={stage.key} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${colors.badge}`}>
                      Bệ #{scenario.stages.findIndex((s) => s.key === stage.key) + 1}
                    </span>
                    <span className="truncate">{stage.title.replace(/^\d+\.\s*/, '')}</span>
                  </div>
                  <div className="grid gap-1.5">
                    {stage.options.map((opt) => {
                      const isMounted = activeId === opt.id;
                      return (
                        <div
                          key={opt.id}
                          draggable
                          onDragStart={(e) => {
                            const payload = { stageKey: stage.key, optionId: opt.id };
                            setDraggedItem(payload);
                            e.dataTransfer.setData('application/json', JSON.stringify(payload));
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            setDraggedItem(null);
                            setHoverStage(null);
                          }}
                          onClick={() => onDropChoice(stage.key, opt.id)}
                          className={`group flex items-start gap-2.5 p-2.5 rounded-xl border cursor-grab active:cursor-grabbing transition ${
                            isMounted
                              ? 'border-sky-500 bg-sky-500/15 dark:bg-sky-500/20 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
                          }`}
                        >
                          <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-sky-500 shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-xs text-slate-900 dark:text-white leading-snug">
                                {opt.label}
                              </span>
                              {isMounted && (
                                <span className="shrink-0 px-1.5 py-0.5 rounded bg-sky-500 text-white text-[10px] font-bold">
                                  Đã lắp
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
