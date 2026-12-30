import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Activity,
  CheckCircle2,
  Eye,
  GripVertical,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  XCircle,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  DesignStageKey,
  TopologyChoices,
  TopologyGradeResult,
  TopologyScenario,
} from '../../utils/networkTopology';
import { validateDeviceConnection, type VirtualDeviceConfig } from '../../utils/virtualDevices';
import { buildScenario3D, type LabelAnchor, type PacketPathSpec } from './three/sceneBuilders';

interface Topology3DCanvasProps {
  scenario: TopologyScenario;
  choices: TopologyChoices;
  result: TopologyGradeResult | null;
  devices?: VirtualDeviceConfig[];
  onDropChoice: (stageKey: DesignStageKey, optionId: string) => void;
  onInspectDevice?: (deviceId: string) => void;
}

interface ProjectedPin {
  id: string;
  stageKey: DesignStageKey | 'info';
  title: string;
  sub?: string;
  x: number;
  y: number;
  visible: boolean;
}

interface ActivePacketMesh {
  core: THREE.Mesh;
  halo: THREE.Mesh;
  path: PacketPathSpec;
  offset: number;
}

const STAGE_BADGE: Record<DesignStageKey, string> = {
  edge: 'bg-sky-500 text-white',
  backboneCable: 'bg-amber-500 text-slate-950',
  distribution: 'bg-cyan-500 text-slate-950',
  addressing: 'bg-emerald-500 text-slate-950',
};

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) m.dispose();
    }
  });
}

export function Topology3DCanvas({
  scenario,
  choices,
  result,
  devices = [],
  onDropChoice,
  onInspectDevice,
}: Topology3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCamRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 }>({
    pos: new THREE.Vector3(10.5, 9.8, 12.2),
    target: new THREE.Vector3(0, 1, 0),
  });

  const [webglError, setWebglError] = useState(false);
  const [packetsRunning, setPacketsRunning] = useState(true);
  const runningRef = useRef(true);
  const [burstBoost, setBurstBoost] = useState(0);
  const burstRef = useRef(0);

  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [draggedItem, setDraggedItem] = useState<{ stageKey: DesignStageKey; optionId: string } | null>(null);
  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [paletteStageFilter, setPaletteStageFilter] = useState<DesignStageKey | 'all'>('all');
  const [dropBanner, setDropBanner] = useState('');

  useEffect(() => {
    runningRef.current = packetsRunning;
  }, [packetsRunning]);

  useEffect(() => {
    burstRef.current = burstBoost;
  }, [burstBoost]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060d1f);
    scene.fog = new THREE.FogExp2(0x060d1f, 0.018);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 32;
    controlsRef.current = controls;

    // Three-point architectural lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(14, 22, 16);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    fillLight.position.set(-14, 10, -12);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(32, 32, 0x1e3a5f, 0x0f172a);
    grid.position.y = -0.36;
    scene.add(grid);

    // Build real 3D scenario architecture & packet curves
    const built = buildScenario3D(scenario.id, choices);
    scene.add(built.root);

    defaultCamRef.current = {
      pos: built.cameraDefaultPos.clone(),
      target: built.cameraTarget.clone(),
    };
    camera.position.copy(built.cameraDefaultPos);
    controls.target.copy(built.cameraTarget);
    controls.update();

    // Create 3D glowing packet spheres (2 per path for continuous visible streams!)
    const packetGroup = new THREE.Group();
    const packetMeshes: ActivePacketMesh[] = [];
    const sphereCoreGeo = new THREE.SphereGeometry(0.16, 14, 12);
    const sphereHaloGeo = new THREE.SphereGeometry(0.29, 14, 12);

    built.packetPaths.forEach((spec) => {
      for (let copy = 0; copy < 2; copy += 1) {
        const coreMat = new THREE.MeshBasicMaterial({ color: spec.color });
        const haloMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0.35,
        });
        const core = new THREE.Mesh(sphereCoreGeo, coreMat);
        const halo = new THREE.Mesh(sphereHaloGeo, haloMat);
        packetGroup.add(core);
        packetGroup.add(halo);
        packetMeshes.push({
          core,
          halo,
          path: spec,
          offset: (spec.staggerOffset + copy * 0.5) % 1,
        });
      }
    });
    scene.add(packetGroup);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    let frameCounter = 0;

    const projectAnchors = (anchors: LabelAnchor[]) => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      const next: ProjectedPin[] = anchors.map((a) => {
        const v = a.position.clone().project(camera);
        return {
          id: a.id,
          stageKey: a.stageKey,
          title: a.title,
          sub: a.sub,
          x: (v.x * 0.5 + 0.5) * w,
          y: (-v.y * 0.5 + 0.5) * h,
          visible: v.z < 1 && v.x >= -1.05 && v.x <= 1.05 && v.y >= -1.05 && v.y <= 1.05,
        };
      });
      setPins(next);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      controls.update();

      // Blinking Rack LEDs
      built.blinkingLights.forEach((led, idx) => {
        const mat = led.material as THREE.MeshStandardMaterial;
        const pulse = 0.4 + 0.9 * Math.abs(Math.sin(elapsed * 4.2 + idx * 0.7));
        mat.emissiveIntensity = pulse;
      });

      // Expanding Wi-Fi AP radio rings
      built.wifiRings.forEach((ring, idx) => {
        const phase = (elapsed * 0.65 + idx * 0.4) % 1;
        const sc = 0.6 + phase * 1.45;
        ring.scale.set(sc, sc, 1);
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.7 * (1 - phase));
      });

      // Move 3D Packets along every network cable tube!
      if (runningRef.current) {
        const boostFactor = burstRef.current > 0 ? 1.85 : 1;
        packetMeshes.forEach((p) => {
          const t = (elapsed * p.path.speed * boostFactor + p.offset) % 1;
          const pt = p.path.curve.getPointAt(t);

          if (p.path.dropsMidway && t > 0.55) {
            // Visual packet loss: drop downward and glow bright red!
            const dropFall = (t - 0.55) * 4.5;
            p.core.position.set(pt.x, Math.max(0.05, pt.y - dropFall), pt.z);
            p.halo.position.copy(p.core.position);
            (p.core.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
            (p.halo.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
            const fadeScale = Math.max(0.15, 1 - (t - 0.55) * 2.1);
            p.core.scale.setScalar(fadeScale);
            p.halo.scale.setScalar(fadeScale);
          } else {
            p.core.position.copy(pt);
            p.halo.position.copy(pt);
            (p.core.material as THREE.MeshBasicMaterial).color.setHex(p.path.color);
            (p.halo.material as THREE.MeshBasicMaterial).color.setHex(p.path.color);
            p.core.scale.setScalar(1);
            p.halo.scale.setScalar(1 + 0.15 * Math.sin(elapsed * 8));
          }
        });
      }

      if (frameCounter % 3 === 0) {
        projectAnchors(built.anchors);
      }
      frameCounter += 1;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeObject3D(scene);
      sphereCoreGeo.dispose();
      sphereHaloGeo.dispose();
      renderer.dispose();
    };
  }, [scenario.id, choices]);

  const setCameraPreset = (mode: 'default' | 'top' | 'rack') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const { pos, target } = defaultCamRef.current;
    if (mode === 'default') {
      cam.position.copy(pos);
      ctrl.target.copy(target);
    } else if (mode === 'top') {
      cam.position.set(target.x, 18.5, target.z + 2.2);
      ctrl.target.copy(target);
    } else {
      cam.position.set(target.x - 4.5, target.y + 4.0, target.z + 6.5);
      ctrl.target.copy(target);
    }
    ctrl.update();
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    if (offset.length() >= 4.5 && offset.length() <= 32) {
      cam.position.copy(ctrl.target).add(offset);
      ctrl.update();
    }
  };

  const triggerDrop = (rawJson?: string) => {
    let payload = draggedItem;
    if (!payload && rawJson) {
      try {
        payload = JSON.parse(rawJson);
      } catch {
        // ignore
      }
    }
    if (!payload) return;
    onDropChoice(payload.stageKey, payload.optionId);
    const stTitle = scenario.stages.find((s) => s.key === payload?.stageKey)?.title || '';
    setDropBanner(`Đã lắp thiết bị mới vào mô hình 3D: ${stTitle}`);
    setTimeout(() => setDropBanner(''), 2600);
    setDraggedItem(null);
    setIsDragOverStage(false);
  };

  const handleTriggerBurst = () => {
    setPacketsRunning(true);
    setBurstBoost(1);
    setTimeout(() => setBurstBoost(0), 3000);
  };

  const visibleStages =
    paletteStageFilter === 'all'
      ? scenario.stages
      : scenario.stages.filter((s) => s.key === paletteStageFilter);

  const stageCorrectCount = scenario.stages.filter((s) => choices[s.key] === s.correctId).length;

  return (
    <div className="space-y-4">
      {/* Camera & Simulation Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2.5 text-xs text-slate-200">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Chuột trái</strong> kéo để xoay 360° • <strong>Cuộn</strong> để Zoom từng máy PC •{' '}
            <strong>Kéo-thả</strong> thiết bị bên phải thẳng vào mô hình 3D!
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPacketsRunning((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
              packetsRunning ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {packetsRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {packetsRunning ? 'Gói tin đang chạy' : 'Tiếp tục chạy gói'}
          </button>
          <button
            type="button"
            onClick={handleTriggerBurst}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold"
          >
            <Zap className="w-3 h-3" /> Bắn đợt gói tin
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('default')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300"
          >
            <RotateCcw className="w-3 h-3" /> Toàn cảnh 3D
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('rack')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <Eye className="w-3 h-3" /> Cận cảnh
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('top')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Từ Trên
          </button>
          <button
            type="button"
            aria-label="Phóng to 3D"
            onClick={() => adjustZoom(0.82)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ 3D"
            onClick={() => adjustZoom(1.22)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {dropBanner && (
        <div className="px-3.5 py-2 rounded-xl bg-sky-500/15 border border-sky-500/35 text-xs font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-500" />
          {dropBanner}
        </div>
      )}

      {devices.length > 0 && onInspectDevice && (
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 mr-1">
            <Settings className="w-3.5 h-3.5 text-sky-500" />
            Bấm thiết bị thật để xem mặt LED &amp; cài thông số:
          </span>
          {devices.map((dev) => {
            const diag = validateDeviceConnection(dev, devices);
            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => onInspectDevice(dev.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  diag.ok
                    ? 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${diag.ok ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                {dev.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Split: Real 3D WebGL Canvas + Draggable Hardware Rack */}
      <div className="grid gap-4 xl:grid-cols-12 items-start">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOverStage(true);
          }}
          onDragLeave={() => setIsDragOverStage(false)}
          onDrop={(e) => {
            e.preventDefault();
            triggerDrop(e.dataTransfer.getData('application/json'));
          }}
          className={`xl:col-span-7 relative h-[440px] sm:h-[500px] rounded-2xl border-2 overflow-hidden bg-slate-950 transition ${
            isDragOverStage ? 'border-cyan-400 ring-4 ring-cyan-500/30' : 'border-slate-800'
          }`}
        >
          {webglError ? (
            <div className="h-full flex items-center justify-center p-6 text-center text-sm text-slate-300">
              Trình duyệt chưa hỗ trợ WebGL để hiển thị cảnh 3D. Vui lòng bật tăng tốc phần cứng hoặc chuyển sang tab Dạng
              Bảng 4 Bước.
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Projected Floating 3D Component Pins */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {pins.map((pin) => {
              if (!pin.visible) return null;
              const audit = result?.checks.find((c) => c.key === pin.stageKey);
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => {
                    if (pin.stageKey !== 'info') setPaletteStageFilter(pin.stageKey);
                  }}
                  style={{ left: `${pin.x}px`, top: `${pin.y}px`, transform: 'translate(-50%, -100%)' }}
                  className={`pointer-events-auto absolute px-2.5 py-1 rounded-lg border text-left shadow-lg backdrop-blur-md transition hover:scale-105 ${
                    audit
                      ? audit.ok
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                        : 'bg-rose-950/90 border-rose-500 text-rose-100'
                      : 'bg-slate-900/85 border-cyan-500/50 text-white'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[10px] font-bold leading-tight whitespace-nowrap">
                    {audit &&
                      (audit.ok ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <XCircle className="w-3 h-3 text-rose-400" />
                      ))}
                    {pin.title}
                  </div>
                  {pin.sub && <div className="text-[9px] text-cyan-300 leading-tight whitespace-nowrap">{pin.sub}</div>}
                </button>
              );
            })}
          </div>

          {/* Live 3D Packet Telemetry HUD Overlay */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800 backdrop-blur-md text-[11px] text-slate-200 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Gói tin 3D:
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <span className="w-2 h-2 rounded-full bg-sky-400" /> Tốt
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Quang/VLAN
              </span>
              <span className="inline-flex items-center gap-1 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Rớt gói (Lỗi!)
              </span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800 backdrop-blur-md text-[11px] font-bold">
              Cấu hình đạt:{' '}
              <span className={stageCorrectCount === 4 ? 'text-emerald-400' : 'text-amber-400'}>
                {stageCorrectCount}/4 thành phần
              </span>
            </div>
          </div>

          {isDragOverStage && (
            <div className="pointer-events-none absolute inset-0 bg-cyan-500/15 flex items-center justify-center">
              <div className="px-4 py-2 rounded-xl bg-slate-950/95 border border-cyan-400 text-cyan-300 text-sm font-bold shadow-2xl">
                Thả vào đây để lắp ngay vào mô hình 3D!
              </div>
            </div>
          )}
        </div>

        {/* Draggable Equipment Rack */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Kho Thiết bị &amp; Cáp 3D (Kéo thả vào phòng/tòa nhà)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Khi đổi thiết bị sai → thấy ngay <strong>hạt gói tin đỏ bị rớt giữa dây</strong>; đổi sang thiết bị chuẩn →
              thấy từng PC &amp; tầng nhà truyền gói tin xanh thông suốt!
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
                Mục #{idx + 1}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[405px] overflow-y-auto pr-1">
            {visibleStages.map((stage) => {
              const badgeColor = STAGE_BADGE[stage.key];
              const activeId = choices[stage.key];
              const stNum = scenario.stages.findIndex((s) => s.key === stage.key) + 1;
              return (
                <div key={stage.key} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${badgeColor}`}>#{stNum}</span>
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
                            setIsDragOverStage(false);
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
