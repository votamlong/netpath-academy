import { useState } from 'react';
import {
  Box,
  Building2,
  Cable,
  CheckCircle2,
  Coffee,
  Cpu,
  ListChecks,
  Monitor,
  Network,
  Play,
  Router,
  School,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Topology3DCanvas } from './Topology3DCanvas';
import { PacketTracerCanvas } from './PacketTracerCanvas';
import { DeviceInspectorModal } from './DeviceInspectorModal';
import {
  getScenarioDevices,
  type VirtualDeviceConfig,
} from '../../utils/virtualDevices';
import {
  TOPOLOGY_SCENARIOS,
  getDefaultChoices,
  getOptimalChoices,
  gradeTopologyDesign,
  type ScenarioId,
  type TopologyChoices,
  type TopologyGradeResult,
} from '../../utils/networkTopology';

const SCENARIO_ICONS: Record<ScenarioId, typeof Monitor> = {
  'lab-room': Monitor,
  'school-campus': School,
  'office-building': Building2,
  'cafe-library': Coffee,
};

export default function NetworkDesignLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('lab-room');
  const scenario = TOPOLOGY_SCENARIOS.find((s) => s.id === scenarioId) || TOPOLOGY_SCENARIOS[0];

  const [choices, setChoices] = useState<TopologyChoices>(() => getDefaultChoices(TOPOLOGY_SCENARIOS[0]));
  const [result, setResult] = useState<TopologyGradeResult | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'pt' | 'cards'>('3d');
  const [devices, setDevices] = useState<VirtualDeviceConfig[]>(() => getScenarioDevices(TOPOLOGY_SCENARIOS[0].id));
  const [inspectingDeviceId, setInspectingDeviceId] = useState<string | null>(null);

  const handleSelectScenario = (id: ScenarioId) => {
    const target = TOPOLOGY_SCENARIOS.find((s) => s.id === id) || TOPOLOGY_SCENARIOS[0];
    setScenarioId(id);
    setChoices(getDefaultChoices(target));
    setDevices(getScenarioDevices(id));
    setInspectingDeviceId(null);
    setResult(null);
  };

  const handlePickOption = (key: keyof TopologyChoices, optId: string) => {
    setChoices((prev) => ({ ...prev, [key]: optId }));
    setResult(null);
  };

  const handleRunGrader = () => {
    const graded = gradeTopologyDesign(scenario.id, choices);
    setResult(graded);
    if (graded.passed) {
      onLabComplete?.();
    }
  };

  const handleApplyOptimal = () => {
    const best = getOptimalChoices(scenario);
    setChoices(best);
    const graded = gradeTopologyDesign(scenario.id, best);
    setResult(graded);
    onLabComplete?.();
  };

  const stageStatus = (key: keyof TopologyChoices) => {
    if (!result) return 'pending';
    const item = result.checks.find((c) => c.key === key);
    return item?.ok ? 'ok' : 'fail';
  };

  const getPickedShort = (idx: number) => {
    const st = scenario.stages[idx];
    return st.options.find((o) => o.id === choices[st.key])?.shortTag || '';
  };

  const cableIsOptimal = choices.backboneCable === scenario.stages[2].correctId;
  const edgeStatus = stageStatus('edge');
  const distStatus = stageStatus('distribution');
  const cableStatus = stageStatus('backboneCable');
  const addrStatus = stageStatus('addressing');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-cyan-500" />
            Thiết kế &amp; Lắp đặt Mạng Thực tế (Phòng máy • Trường học • Tòa nhà)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Chọn quy mô công trình, lắp thiết bị theo từng tầng kết nối, chọn cáp và chia VLAN/IP rồi bấm{' '}
            <strong>Chấm điểm Thiết kế</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === '3d'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> Mô hình 3D Thực tế
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pt')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'pt'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Network className="w-3.5 h-3.5" /> Cisco Packet Tracer
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'cards'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" /> Dạng Bảng 4 Bước
            </button>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
            Auto-Grader 3D
          </span>
        </div>
      </div>

      {/* Scenario Switcher */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {TOPOLOGY_SCENARIOS.map((sc) => {
          const Icon = SCENARIO_ICONS[sc.id];
          const active = sc.id === scenario.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`text-left p-3.5 rounded-xl border transition space-y-1.5 ${
                active
                  ? 'border-sky-500 bg-sky-500/10 dark:bg-sky-500/15 ring-2 ring-sky-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-sky-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-500' : 'text-slate-500'}`} />
                <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug">
                  {sc.title}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{sc.badge}</div>
            </button>
          );
        })}
      </div>

      {/* 3D WebGL View OR Cisco Packet Tracer Logical View OR 4-Step Cards */}
      {viewMode === '3d' ? (
        <Topology3DCanvas
          scenario={scenario}
          choices={choices}
          result={result}
          devices={devices}
          onDropChoice={handlePickOption}
          onInspectDevice={setInspectingDeviceId}
        />
      ) : viewMode === 'pt' ? (
        <PacketTracerCanvas
          scenario={scenario}
          choices={choices}
          devices={devices}
          onInspectDevice={setInspectingDeviceId}
        />
      ) : (
        <>
          {/* Scenario Brief + Visual Topology Diagram */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">{scenario.scaleLabel}</div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">{scenario.description}</p>
          </div>
        </div>

        {/* Interactive Node Chain Diagram */}
        <div className="grid gap-3 md:grid-cols-4 items-stretch pt-2">
          {/* Node 1: ISP & Edge */}
          <div
            className={`rounded-xl p-3 border ${
              edgeStatus === 'ok'
                ? 'border-emerald-500 bg-emerald-500/10'
                : edgeStatus === 'fail'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-slate-800 bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Chặng 1 • Biên mạng</span>
              <Router className="w-4 h-4 text-sky-400" />
            </div>
            <div className="font-bold text-xs sm:text-sm text-white">ISP → Thiết bị Biên</div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-slate-800 text-[11px] text-sky-300 font-semibold">
              {getPickedShort(0)}
            </div>
          </div>

          {/* Node 2: Cable Backbone */}
          <div
            className={`rounded-xl p-3 border ${
              cableStatus === 'ok'
                ? 'border-emerald-500 bg-emerald-500/10'
                : cableStatus === 'fail'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-slate-800 bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Chặng 2 • Hạ tầng dây</span>
              <Cable className={`w-4 h-4 ${cableIsOptimal ? 'text-amber-400' : 'text-slate-400'}`} />
            </div>
            <div className="font-bold text-xs sm:text-sm text-white">Đường truyền dẫn</div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-slate-800 text-[11px] text-amber-300 font-semibold">
              {getPickedShort(2)}
            </div>
          </div>

          {/* Node 3: Distribution / Core */}
          <div
            className={`rounded-xl p-3 border ${
              distStatus === 'ok'
                ? 'border-emerald-500 bg-emerald-500/10'
                : distStatus === 'fail'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-slate-800 bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Chặng 3 • Chia cổng</span>
              <Cpu className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="font-bold text-xs sm:text-sm text-white">Core / Access Switch</div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-slate-800 text-[11px] text-cyan-300 font-semibold">
              {getPickedShort(1)}
            </div>
          </div>

          {/* Node 4: End Zones & VLAN/IP */}
          <div
            className={`rounded-xl p-3 border ${
              addrStatus === 'ok'
                ? 'border-emerald-500 bg-emerald-500/10'
                : addrStatus === 'fail'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-slate-800 bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Chặng 4 • Khu vực &amp; IP</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="font-bold text-xs text-white truncate">{scenario.zones[0]}</div>
            <div className="text-[11px] text-slate-400 truncate">{scenario.zones.slice(1).join(' • ')}</div>
            <div className="mt-1.5 inline-block px-2 py-0.5 rounded bg-slate-800 text-[11px] text-emerald-300 font-semibold">
              {getPickedShort(3)}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Configuration Steps */}
      <div className="grid gap-4 md:grid-cols-2">
        {scenario.stages.map((stage) => {
          const picked = choices[stage.key];
          return (
            <div
              key={stage.key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3"
            >
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{stage.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stage.hint}</p>
              </div>
              <div className="space-y-2">
                {stage.options.map((opt) => {
                  const isPicked = picked === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickOption(stage.key, opt.id)}
                      className={`w-full text-left p-3 rounded-xl border transition space-y-1 ${
                        isPicked
                          ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs sm:text-sm">{opt.label}</span>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold ${
                            isPicked
                              ? 'bg-sky-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isPicked ? 'Đang chọn' : 'Chọn'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={handleApplyOptimal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500 transition"
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          Nạp phương án chuẩn Kỹ sư
        </button>

        <button
          type="button"
          onClick={handleRunGrader}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold transition shadow-md shadow-sky-500/20"
        >
          <Play className="w-4 h-4" />
          Kiểm tra &amp; Chấm điểm Thiết kế
        </button>
      </div>

      {/* Auto-Grader Feedback Report */}
      {result && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
            result.passed
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-rose-500/40 bg-rose-500/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-base text-slate-900 dark:text-white">{result.summary}</div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                result.passed ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {result.score} / 100 điểm
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {result.checks.map((item) => (
              <div
                key={item.key}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800"
              >
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.message}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-950/50 rounded-xl p-3 font-mono">
            Sơ đồ tham chiếu: {scenario.recommendedDiagramLabel}
          </div>
        </div>
      )}

      <DeviceInspectorModal
        device={devices.find((d) => d.id === inspectingDeviceId) || null}
        allDevices={devices}
        topologyValid={scenario.stages.every((s) => choices[s.key] === s.correctId)}
        onUpdateDevice={(updated) =>
          setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
        }
        onResetDevice={(devId) => {
          const def = getScenarioDevices(scenario.id).find((d) => d.id === devId);
          if (def) setDevices((prev) => prev.map((d) => (d.id === devId ? def : d)));
        }}
        onClose={() => setInspectingDeviceId(null)}
      />
    </div>
  );
}
