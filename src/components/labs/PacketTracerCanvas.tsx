import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cable,
  CheckCircle2,
  Cloud,
  Cpu,
  Laptop,
  Mail,
  Monitor,
  MousePointer,
  Play,
  Printer,
  Router,
  Server,
  Settings,
  Terminal,
  Trash2,
  Wifi,
  X,
  XCircle,
} from 'lucide-react';
import type { ScenarioId, TopologyChoices, TopologyScenario } from '../../utils/networkTopology';
import {
  runVirtualCli,
  validateDeviceConnection,
  type VirtualDeviceConfig,
} from '../../utils/virtualDevices';

interface PtNode {
  id: string;
  label: string;
  kind: 'cloud' | 'router' | 'switch' | 'pc' | 'server' | 'printer' | 'ap';
  x: number;
  y: number;
  ip: string;
  subnet: string;
  gateway: string;
  vlan?: string;
}

type WireType = 'straight' | 'fiber' | 'wireless';

interface PtLink {
  id: string;
  from: string;
  to: string;
  type: WireType;
  fromPort: string;
  toPort: string;
}

interface PduEvent {
  id: number;
  time: string;
  status: 'Successful' | 'Failed';
  source: string;
  destination: string;
  protocol: string;
  note: string;
}

interface ActiveEnvelope {
  id: number;
  hops: string[];
  protocol: string;
  willFail: boolean;
  startedAt: number;
}

interface PacketTracerCanvasProps {
  scenario: TopologyScenario;
  choices: TopologyChoices;
  devices?: VirtualDeviceConfig[];
  onInspectDevice?: (deviceId: string) => void;
}

function getScenarioTemplate(scenarioId: ScenarioId): { nodes: PtNode[]; links: PtLink[] } {
  if (scenarioId === 'lab-room') {
    return {
      nodes: [
        { id: 'isp', label: 'ISP-Cloud0', kind: 'cloud', x: 110, y: 70, ip: '203.113.131.1', subnet: '255.255.255.0', gateway: '—' },
        { id: 'rtr', label: 'Router-2911', kind: 'router', x: 290, y: 70, ip: '192.168.10.1', subnet: '255.255.255.0', gateway: '203.113.131.1' },
        { id: 'sw', label: 'Switch-48P', kind: 'switch', x: 290, y: 205, ip: '192.168.10.2', subnet: '255.255.255.0', gateway: '192.168.10.1', vlan: 'VLAN 1' },
        { id: 'gv', label: 'PC-GiaoVien', kind: 'server', x: 95, y: 315, ip: '192.168.10.10 (Static)', subnet: '255.255.255.0', gateway: '192.168.10.1' },
        { id: 'prt', label: 'Printer-LAN', kind: 'printer', x: 200, y: 345, ip: '192.168.10.11 (Static)', subnet: '255.255.255.0', gateway: '192.168.10.1' },
        { id: 'pc1', label: 'PC-HS01', kind: 'pc', x: 350, y: 340, ip: '192.168.10.21 (DHCP)', subnet: '255.255.255.0', gateway: '192.168.10.1' },
        { id: 'pc2', label: 'PC-HS40', kind: 'pc', x: 485, y: 315, ip: '192.168.10.60 (DHCP)', subnet: '255.255.255.0', gateway: '192.168.10.1' },
        { id: 'ap', label: 'AP-WiFi0', kind: 'ap', x: 515, y: 170, ip: '192.168.10.5', subnet: '255.255.255.0', gateway: '192.168.10.1' },
      ],
      links: [
        { id: 'l1', from: 'isp', to: 'rtr', type: 'fiber', fromPort: 'SFP0/0', toPort: 'Gi0/0' },
        { id: 'l2', from: 'rtr', to: 'sw', type: 'straight', fromPort: 'Gi0/1', toPort: 'Gi0/1' },
        { id: 'l3', from: 'sw', to: 'gv', type: 'straight', fromPort: 'Fa0/1', toPort: 'Eth0' },
        { id: 'l4', from: 'sw', to: 'prt', type: 'straight', fromPort: 'Fa0/2', toPort: 'Eth0' },
        { id: 'l5', from: 'sw', to: 'pc1', type: 'straight', fromPort: 'Fa0/10', toPort: 'Eth0' },
        { id: 'l6', from: 'sw', to: 'pc2', type: 'straight', fromPort: 'Fa0/48', toPort: 'Eth0' },
        { id: 'l7', from: 'sw', to: 'ap', type: 'straight', fromPort: 'Gi0/2', toPort: 'Eth0' },
      ],
    };
  }

  if (scenarioId === 'school-campus') {
    return {
      nodes: [
        { id: 'isp', label: 'Dual-ISP', kind: 'cloud', x: 110, y: 65, ip: '14.160.12.1', subnet: '255.255.255.0', gateway: '—' },
        { id: 'rtr', label: 'FW-Router', kind: 'router', x: 300, y: 65, ip: '10.10.0.1', subnet: '255.255.0.0', gateway: '14.160.12.1' },
        { id: 'core', label: 'Core-L3-ToaA', kind: 'switch', x: 300, y: 185, ip: '10.10.0.2', subnet: '255.255.0.0', gateway: '10.10.0.1', vlan: 'Trunk 10,20,30' },
        { id: 'swB', label: 'Switch-ToaB', kind: 'switch', x: 130, y: 295, ip: '10.10.20.2', subnet: '255.255.252.0', gateway: '10.10.0.1', vlan: 'VLAN 20' },
        { id: 'swC', label: 'Switch-ToaC', kind: 'switch', x: 475, y: 295, ip: '10.10.30.2', subnet: '255.255.255.0', gateway: '10.10.0.1', vlan: 'VLAN 20/30' },
        { id: 'gv', label: 'Server-Diem', kind: 'server', x: 490, y: 145, ip: '10.10.10.10', subnet: '255.255.255.0', gateway: '10.10.10.1', vlan: 'VLAN 10 GV' },
        { id: 'pc1', label: 'PC-TinHoc', kind: 'pc', x: 475, y: 380, ip: '10.10.20.55', subnet: '255.255.252.0', gateway: '10.10.20.1', vlan: 'VLAN 20 HS' },
        { id: 'ap', label: 'AP-LopHoc', kind: 'ap', x: 130, y: 380, ip: '10.10.20.3', subnet: '255.255.252.0', gateway: '10.10.20.1', vlan: 'VLAN 20 HS' },
      ],
      links: [
        { id: 'l1', from: 'isp', to: 'rtr', type: 'fiber', fromPort: 'SFP0', toPort: 'Gi0/0' },
        { id: 'l2', from: 'rtr', to: 'core', type: 'fiber', fromPort: 'Gi0/1', toPort: 'Te0/1' },
        { id: 'l3', from: 'core', to: 'gv', type: 'straight', fromPort: 'Gi0/2', toPort: 'Eth0' },
        { id: 'l4', from: 'core', to: 'swB', type: 'fiber', fromPort: 'SFP0/1', toPort: 'SFP0/1' },
        { id: 'l5', from: 'core', to: 'swC', type: 'fiber', fromPort: 'SFP0/2', toPort: 'SFP0/1' },
        { id: 'l6', from: 'swB', to: 'ap', type: 'straight', fromPort: 'Fa0/1', toPort: 'Eth0' },
        { id: 'l7', from: 'swC', to: 'pc1', type: 'straight', fromPort: 'Fa0/12', toPort: 'Eth0' },
      ],
    };
  }

  if (scenarioId === 'office-building') {
    return {
      nodes: [
        { id: 'isp', label: 'Dual-ISP-Wan', kind: 'cloud', x: 95, y: 70, ip: '118.69.10.1', subnet: '255.255.255.0', gateway: '—' },
        { id: 'rtr', label: 'NGFW-Firewall', kind: 'router', x: 280, y: 70, ip: '172.16.0.1', subnet: '255.255.0.0', gateway: '118.69.10.1' },
        { id: 'dmz', label: 'DMZ-WebERP', kind: 'server', x: 475, y: 70, ip: '172.16.99.10', subnet: '255.255.255.0', gateway: '172.16.99.1', vlan: 'DMZ Zone' },
        { id: 'core', label: 'Core-TangHam', kind: 'switch', x: 280, y: 185, ip: '172.16.0.2', subnet: '255.255.0.0', gateway: '172.16.0.1', vlan: 'Backbone' },
        { id: 'sw2', label: 'SwitchPoE-T3', kind: 'switch', x: 150, y: 300, ip: '172.16.3.2', subnet: '255.255.255.0', gateway: '172.16.3.1', vlan: 'VLAN 30' },
        { id: 'sw5', label: 'SwitchPoE-T5', kind: 'switch', x: 430, y: 300, ip: '172.16.5.2', subnet: '255.255.255.0', gateway: '172.16.5.1', vlan: 'VLAN 50' },
        { id: 'ap', label: 'AP-Roaming5', kind: 'ap', x: 430, y: 385, ip: '172.16.5.5', subnet: '255.255.255.0', gateway: '172.16.5.1' },
        { id: 'pc1', label: 'Laptop-KeToan', kind: 'pc', x: 150, y: 385, ip: '172.16.3.42', subnet: '255.255.255.0', gateway: '172.16.3.1' },
      ],
      links: [
        { id: 'l1', from: 'isp', to: 'rtr', type: 'fiber', fromPort: 'SFP0', toPort: 'Wan0' },
        { id: 'l2', from: 'rtr', to: 'dmz', type: 'straight', fromPort: 'DMZ0', toPort: 'Eth0' },
        { id: 'l3', from: 'rtr', to: 'core', type: 'fiber', fromPort: 'Gi0/1', toPort: 'Te0/1' },
        { id: 'l4', from: 'core', to: 'sw2', type: 'fiber', fromPort: 'SFP0/3', toPort: 'SFP0/1' },
        { id: 'l5', from: 'core', to: 'sw5', type: 'fiber', fromPort: 'SFP0/5', toPort: 'SFP0/1' },
        { id: 'l6', from: 'sw2', to: 'pc1', type: 'straight', fromPort: 'Fa0/8', toPort: 'Eth0' },
        { id: 'l7', from: 'sw5', to: 'ap', type: 'straight', fromPort: 'PoE0/2', toPort: 'Eth0' },
      ],
    };
  }

  return {
    nodes: [
      { id: 'isp', label: 'FTTH-ISP', kind: 'cloud', x: 100, y: 75, ip: '113.161.5.1', subnet: '255.255.255.0', gateway: '—' },
      { id: 'rtr', label: 'Router-QoS', kind: 'router', x: 290, y: 75, ip: '192.168.1.1', subnet: '255.255.255.0', gateway: '113.161.5.1' },
      { id: 'sw', label: 'Switch-PoE', kind: 'switch', x: 290, y: 205, ip: '192.168.1.2', subnet: '255.255.255.0', gateway: '192.168.1.1' },
      { id: 'pos', label: 'May-POS-Quay', kind: 'server', x: 115, y: 325, ip: '192.168.1.10 (Nội bộ)', subnet: '255.255.255.0', gateway: '192.168.1.1', vlan: 'VLAN 10 POS' },
      { id: 'prt', label: 'Printer-Bill', kind: 'printer', x: 225, y: 350, ip: '192.168.1.11 (Nội bộ)', subnet: '255.255.255.0', gateway: '192.168.1.1', vlan: 'VLAN 10 POS' },
      { id: 'ap', label: 'AP-Khach-1', kind: 'ap', x: 455, y: 205, ip: '192.168.50.2', subnet: '255.255.255.0', gateway: '192.168.50.1', vlan: 'Guest Isolated' },
      { id: 'pc1', label: 'Laptop-Khach', kind: 'pc', x: 455, y: 340, ip: '192.168.50.88 (DHCP)', subnet: '255.255.255.0', gateway: '192.168.50.1', vlan: 'Guest Isolated' },
    ],
    links: [
      { id: 'l1', from: 'isp', to: 'rtr', type: 'fiber', fromPort: 'PON', toPort: 'Wan0' },
      { id: 'l2', from: 'rtr', to: 'sw', type: 'straight', fromPort: 'Gi0/1', toPort: 'Gi0/1' },
      { id: 'l3', from: 'sw', to: 'pos', type: 'straight', fromPort: 'Fa0/1', toPort: 'Eth0' },
      { id: 'l4', from: 'sw', to: 'prt', type: 'straight', fromPort: 'Fa0/2', toPort: 'Eth0' },
      { id: 'l5', from: 'sw', to: 'ap', type: 'straight', fromPort: 'PoE0/5', toPort: 'Eth0' },
      { id: 'l6', from: 'ap', to: 'pc1', type: 'wireless', fromPort: 'WiFi6', toPort: 'Wlan0' },
    ],
  };
}

function NodeIcon({ kind }: { kind: PtNode['kind'] }) {
  switch (kind) {
    case 'cloud':
      return <Cloud className="w-6 h-6 text-sky-400" />;
    case 'router':
      return <Router className="w-6 h-6 text-amber-400" />;
    case 'switch':
      return <Cpu className="w-6 h-6 text-cyan-400" />;
    case 'server':
      return <Server className="w-6 h-6 text-emerald-400" />;
    case 'printer':
      return <Printer className="w-6 h-6 text-slate-300" />;
    case 'ap':
      return <Wifi className="w-6 h-6 text-indigo-400" />;
    default:
      return <Laptop className="w-6 h-6 text-sky-300" />;
  }
}

export function PacketTracerCanvas({
  scenario,
  choices,
  devices = [],
  onInspectDevice,
}: PacketTracerCanvasProps) {
  const [nodes, setNodes] = useState<PtNode[]>(() => getScenarioTemplate(scenario.id).nodes);
  const [links, setLinks] = useState<PtLink[]>(() => getScenarioTemplate(scenario.id).links);

  const [tool, setTool] = useState<'move' | 'straight' | 'fiber' | 'pdu'>('move');
  const [pendingWireStart, setPendingWireStart] = useState<string | null>(null);
  const [pendingPduSrc, setPendingPduSrc] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragMovedRef = useRef(false);
  const boardRef = useRef<HTMLDivElement | null>(null);

  const [events, setEvents] = useState<PduEvent[]>([]);
  const [envelopes, setEnvelopes] = useState<ActiveEnvelope[]>([]);
  const [animProgress, setAnimProgress] = useState<Record<number, number>>({});
  const [pingInput, setPingInput] = useState('');
  const [pingLog, setPingLog] = useState<string[]>([]);

  useEffect(() => {
    const tpl = getScenarioTemplate(scenario.id);
    setNodes(tpl.nodes);
    setLinks(tpl.links);
    setPendingWireStart(null);
    setPendingPduSrc(null);
    setSelectedNodeId(null);
    setEvents([]);
    setEnvelopes([]);
    setPingLog([]);
  }, [scenario.id]);

  // Evaluate link health based on user's current choices
  const allChoicesCorrect = useMemo(
    () => scenario.stages.every((st) => choices[st.key] === st.correctId),
    [scenario, choices],
  );
  const cableCorrect = choices.backboneCable === scenario.stages[2].correctId;
  const edgeCorrect = choices.edge === scenario.stages[0].correctId;
  const distCorrect = choices.distribution === scenario.stages[1].correctId;

  const getDeviceForNode = (nodeId: string) => devices.find((d) => d.id === nodeId);

  const getLinkState = (link: PtLink): 'up' | 'warn' | 'down' => {
    const devA = getDeviceForNode(link.from);
    const devB = getDeviceForNode(link.to);
    if ((devA && !validateDeviceConnection(devA, devices).ok) || (devB && !validateDeviceConnection(devB, devices).ok)) {
      return 'down';
    }
    if (link.from === 'isp' || link.to === 'isp') return edgeCorrect ? 'up' : 'warn';
    if (link.type === 'fiber' || link.from === 'core' || link.to === 'core') {
      if (!cableCorrect) return 'down';
      return distCorrect ? 'up' : 'warn';
    }
    return distCorrect ? 'up' : 'warn';
  };

  // BFS path finder between 2 nodes
  const findPathHops = (srcId: string, dstId: string): string[] | null => {
    const adj = new Map<string, string[]>();
    for (const l of links) {
      if (!adj.has(l.from)) adj.set(l.from, []);
      if (!adj.has(l.to)) adj.set(l.to, []);
      adj.get(l.from)!.push(l.to);
      adj.get(l.to)!.push(l.from);
    }
    const q: string[][] = [[srcId]];
    const seen = new Set([srcId]);
    while (q.length) {
      const path = q.shift()!;
      const cur = path[path.length - 1];
      if (cur === dstId) return path;
      for (const nxt of adj.get(cur) || []) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          q.push([...path, nxt]);
        }
      }
    }
    return null;
  };

  // Envelope animation ticker
  useEffect(() => {
    if (envelopes.length === 0) return undefined;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setAnimProgress(() => {
        const next: Record<number, number> = {};
        for (const env of envelopes) {
          const duration = Math.max(1200, (env.hops.length - 1) * 700);
          const p = Math.min(1, (now - env.startedAt) / duration);
          next[env.id] = p;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(timer);
  }, [envelopes]);

  const launchSimplePdu = (srcId: string, dstId: string, protocol = 'ICMP') => {
    const src = nodes.find((n) => n.id === srcId);
    const dst = nodes.find((n) => n.id === dstId);
    if (!src || !dst) return;
    const hops = findPathHops(srcId, dstId);

    const id = Date.now() + Math.floor(Math.random() * 100);
    if (!hops) {
      setEvents((prev) => [
        {
          id,
          time: '0.000s',
          status: 'Failed',
          source: src.label,
          destination: dst.label,
          protocol,
          note: 'Không có dây cáp kết nối giữa 2 thiết bị!',
        },
        ...prev.slice(0, 7),
      ]);
      return;
    }

    const srcDev = getDeviceForNode(srcId);
    const dstDev = getDeviceForNode(dstId);
    const devOk =
      (!srcDev || validateDeviceConnection(srcDev, devices).ok) &&
      (!dstDev || validateDeviceConnection(dstDev, devices).ok);
    const willFail = !allChoicesCorrect || !devOk;
    setEnvelopes((prev) => [...prev, { id, hops, protocol, willFail, startedAt: Date.now() }]);

    const totalTime = Math.max(1200, (hops.length - 1) * 700);
    window.setTimeout(() => {
      setEnvelopes((prev) => prev.filter((e) => e.id !== id));
      setEvents((prev) => [
        {
          id,
          time: `${(totalTime / 1000).toFixed(3)}s`,
          status: willFail ? 'Failed' : 'Successful',
          source: src.label,
          destination: dst.label,
          protocol,
          note: !devOk
            ? 'Gói tin lỗi do thiết bị tắt nguồn / cổng Switch tắt / trùng IP!'
            : willFail
              ? 'Gói tin bị rớt / nghẽn do cấu hình thiết bị/cáp/VLAN chưa đạt chuẩn!'
              : `Đi qua ${hops.length} chặng thông suốt • RTT 12ms`,
        },
        ...prev.slice(0, 7),
      ]);
    }, totalTime + 80);
  };

  const handleQuickDemoPdu = () => {
    const pc = nodes.find((n) => n.kind === 'pc');
    const target = nodes.find((n) => n.kind === 'cloud') || nodes.find((n) => n.kind === 'server');
    if (pc && target) {
      launchSimplePdu(pc.id, target.id, 'HTTP/ICMP');
    }
  };

  const handleNodePointerDown = (nodeId: string, e: React.PointerEvent) => {
    if (tool !== 'move') return;
    e.stopPropagation();
    dragMovedRef.current = false;
    setDraggingId(nodeId);
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !boardRef.current) return;
    dragMovedRef.current = true;
    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.max(42, Math.min(rect.width - 42, e.clientX - rect.left));
    const y = Math.max(42, Math.min(rect.height - 42, e.clientY - rect.top));
    setNodes((prev) => prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n)));
  };

  const handleBoardPointerUp = () => {
    setDraggingId(null);
  };

  const handleNodeClick = (nodeId: string) => {
    if (dragMovedRef.current) return;

    if (tool === 'straight' || tool === 'fiber') {
      if (!pendingWireStart) {
        setPendingWireStart(nodeId);
      } else if (pendingWireStart === nodeId) {
        setPendingWireStart(null);
      } else {
        const newLink: PtLink = {
          id: `user-${Date.now()}`,
          from: pendingWireStart,
          to: nodeId,
          type: tool,
          fromPort: `Gi0/${links.length + 1}`,
          toPort: 'Eth0',
        };
        setLinks((prev) => [...prev, newLink]);
        setPendingWireStart(null);
      }
      return;
    }

    if (tool === 'pdu') {
      if (!pendingPduSrc) {
        setPendingPduSrc(nodeId);
      } else if (pendingPduSrc === nodeId) {
        setPendingPduSrc(null);
      } else {
        launchSimplePdu(pendingPduSrc, nodeId, 'ICMP');
        setPendingPduSrc(null);
      }
      return;
    }

    setSelectedNodeId(nodeId);
    const clicked = nodes.find((n) => n.id === nodeId);
    if (clicked) {
      setPingInput(nodes.find((n) => n.kind === 'router')?.ip.split(' ')[0] || '192.168.10.1');
      setPingLog([]);
    }
  };

  const selectedNodeRaw = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedLiveDev = selectedNodeRaw ? getDeviceForNode(selectedNodeRaw.id) : undefined;
  const selectedNode = selectedNodeRaw
    ? {
        ...selectedNodeRaw,
        ip: selectedLiveDev ? `${selectedLiveDev.ip} (${selectedLiveDev.ipMode.toUpperCase()})` : selectedNodeRaw.ip,
        subnet: selectedLiveDev?.subnet ?? selectedNodeRaw.subnet,
        gateway: selectedLiveDev?.gateway ?? selectedNodeRaw.gateway,
        vlan: selectedLiveDev ? `VLAN ${selectedLiveDev.vlanId}` : selectedNodeRaw.vlan,
      }
    : null;

  const runMiniPing = (e: React.FormEvent) => {
    e.preventDefault();
    const target = pingInput.trim();
    if (!target || !selectedNode) return;
    if (selectedLiveDev) {
      setPingLog(runVirtualCli(selectedLiveDev, `ping ${target}`, devices, allChoicesCorrect));
      return;
    }
    if (allChoicesCorrect) {
      setPingLog([
        `Pinging ${target} with 32 bytes of data:`,
        `Reply from ${target}: bytes=32 time=2ms TTL=128`,
        `Reply from ${target}: bytes=32 time=1ms TTL=128`,
        `Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)`,
      ]);
    } else {
      setPingLog([
        `Pinging ${target} with 32 bytes of data:`,
        `Request timed out.`,
        `Reply from ${selectedNode.ip.split(' ')[0]}: Destination host unreachable (Lỗi thiết bị/cáp/VLAN).`,
      ]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Cisco Packet Tracer Style Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-200">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-cyan-400 mr-1 hidden sm:inline">Packet Tracer Logical:</span>
          <button
            type="button"
            onClick={() => {
              setTool('move');
              setPendingWireStart(null);
              setPendingPduSrc(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold ${
              tool === 'move' ? 'bg-sky-500 text-white' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" /> Chọn &amp; Kéo vị trí
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('straight');
              setPendingWireStart(null);
              setPendingPduSrc(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold ${
              tool === 'straight' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Cable className="w-3.5 h-3.5" /> Nối Cáp Thẳng
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('fiber');
              setPendingWireStart(null);
              setPendingPduSrc(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold ${
              tool === 'fiber' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Cable className="w-3.5 h-3.5" /> Nối Cáp Quang
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('pdu');
              setPendingWireStart(null);
              setPendingPduSrc(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold ${
              tool === 'pdu' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Gửi Phong bì PDU ✉
          </button>
        </div>

        <button
          type="button"
          onClick={handleQuickDemoPdu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
        >
          <Play className="w-3.5 h-3.5" /> Mô phỏng Ping / HTTP ✉
        </button>
      </div>

      {/* Tool Action Hint */}
      {(pendingWireStart || pendingPduSrc) && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-700 dark:text-amber-300 font-medium">
          {pendingWireStart && 'Đã chọn cổng đầu — hãy bấm vào thiết bị thứ 2 để nối dây!'}
          {pendingPduSrc && 'Đã đặt Phong bì ✉ ở thiết bị nguồn — hãy bấm vào thiết bị đích (Server/ISP) để gửi!'}
        </div>
      )}

      {/* Logical Workspace Grid + Device Inspector Split */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* Logical Canvas */}
        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerLeave={handleBoardPointerUp}
          className="lg:col-span-8 relative h-[430px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-[#0b1324] overflow-hidden select-none shadow-inner"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.2) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        >
          {/* SVG Wires & Packet Tracer Green/Red Link Triangles */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {links.map((link) => {
              const a = nodes.find((n) => n.id === link.from);
              const b = nodes.find((n) => n.id === link.to);
              if (!a || !b) return null;
              const state = getLinkState(link);
              const stroke =
                state === 'down'
                  ? '#ef4444'
                  : link.type === 'fiber'
                    ? '#f59e0b'
                    : link.type === 'wireless'
                      ? '#a855f7'
                      : '#38bdf8';

              // Point near node A & B for link status triangles
              const p1x = a.x + (b.x - a.x) * 0.22;
              const p1y = a.y + (b.y - a.y) * 0.22;
              const p2x = a.x + (b.x - a.x) * 0.78;
              const p2y = a.y + (b.y - a.y) * 0.78;
              const triColor = state === 'up' ? '#22c55e' : state === 'warn' ? '#f59e0b' : '#ef4444';

              return (
                <g key={link.id}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeWidth={link.type === 'fiber' ? 3.5 : 2.5}
                    strokeDasharray={link.type === 'wireless' || state === 'down' ? '6 5' : undefined}
                    opacity={0.85}
                  />
                  {/* Cisco Packet Tracer signature link triangles */}
                  <polygon
                    points={`${p1x},${p1y - 5} ${p1x - 5},${p1y + 4} ${p1x + 5},${p1y + 4}`}
                    fill={triColor}
                  />
                  <polygon
                    points={`${p2x},${p2y - 5} ${p2x - 5},${p2y + 4} ${p2x + 5},${p2y + 4}`}
                    fill={triColor}
                  />
                </g>
              );
            })}
          </svg>

          {/* Animated Envelopes (Simple PDU) */}
          {envelopes.map((env) => {
            const p = animProgress[env.id] ?? 0;
            const segCount = Math.max(1, env.hops.length - 1);
            const scaled = Math.min(segCount - 0.0001, p * segCount);
            const segIdx = Math.floor(scaled);
            const frac = scaled - segIdx;
            const nA = nodes.find((n) => n.id === env.hops[segIdx]);
            const nB = nodes.find((n) => n.id === env.hops[segIdx + 1]);
            if (!nA || !nB) return null;
            const ex = nA.x + (nB.x - nA.x) * frac;
            const ey = nA.y + (nB.y - nA.y) * frac;

            return (
              <div
                key={env.id}
                style={{ left: `${ex}px`, top: `${ey}px`, transform: 'translate(-50%, -50%)' }}
                className={`pointer-events-none absolute z-30 px-2 py-1 rounded-md border shadow-lg text-[10px] font-bold flex items-center gap-1 ${
                  env.willFail && p > 0.5
                    ? 'bg-rose-600 border-rose-300 text-white'
                    : 'bg-amber-300 border-amber-500 text-slate-950'
                }`}
              >
                <Mail className="w-3 h-3" />
                {env.protocol}
              </div>
            );
          })}

          {/* Draggable Device Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.id || pendingWireStart === node.id || pendingPduSrc === node.id;
            const liveDev = getDeviceForNode(node.id);
            const liveIp = liveDev?.ip || node.ip.split(' ')[0];
            const liveOk = !liveDev || validateDeviceConnection(liveDev, devices).ok;
            return (
              <div
                key={node.id}
                onPointerDown={(e) => handleNodePointerDown(node.id, e)}
                onClick={() => handleNodeClick(node.id)}
                onDoubleClick={() => onInspectDevice?.(node.id)}
                style={{ left: `${node.x}px`, top: `${node.y}px`, transform: 'translate(-50%, -50%)' }}
                className={`absolute z-20 flex flex-col items-center cursor-pointer group ${
                  tool === 'move' ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                <div
                  className={`relative w-12 h-12 rounded-xl border-2 flex items-center justify-center bg-slate-900/95 shadow-lg transition ${
                    !liveOk
                      ? 'border-rose-500 ring-4 ring-rose-500/20'
                      : isSelected
                        ? 'border-amber-400 ring-4 ring-amber-400/25 scale-105'
                        : 'border-slate-700 group-hover:border-sky-400'
                  }`}
                >
                  <NodeIcon kind={node.kind} />
                  <span
                    className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-slate-900 ${
                      liveOk ? 'bg-emerald-400' : 'bg-rose-500 animate-pulse'
                    }`}
                  />
                </div>
                <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-800 text-[10px] font-bold text-white whitespace-nowrap">
                  {node.label}
                </span>
                <span className="text-[9px] font-mono text-sky-300 whitespace-nowrap">{liveIp}</span>
              </div>
            );
          })}

          {/* Legend */}
          <div className="absolute top-2.5 left-3 flex flex-wrap gap-2 text-[10px] text-slate-300 pointer-events-none">
            <span className="px-2 py-0.5 rounded bg-slate-900/85 border border-slate-700">
              ▲ Xanh = Link UP | ▲ Vàng = Nghẽn | ▲ Đỏ = Đứt/Sai cáp
            </span>
          </div>
        </div>

        {/* Right Side: Selected Device Config (Desktop IP / Ping CLI) OR Instructions */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3 h-[430px] overflow-y-auto">
          {selectedNode ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-sky-500" />
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedNode.label}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                <div className="font-bold text-sky-600 dark:text-sky-400">IP Configuration</div>
                <div className="flex justify-between">
                  <span className="text-slate-500">IPv4 Address:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{selectedNode.ip}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subnet Mask:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{selectedNode.subnet}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Default Gateway:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{selectedNode.gateway}</span>
                </div>
                {selectedNode.vlan && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">VLAN:</span>
                    <span className="font-mono font-semibold text-emerald-500">{selectedNode.vlan}</span>
                  </div>
                )}
              </div>

              {onInspectDevice && (
                <button
                  type="button"
                  onClick={() => onInspectDevice(selectedNode.id)}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Mở Thiết bị Thật (Physical • Đèn LED • Cài đặt)
                </button>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Terminal className="w-3.5 h-3.5 text-amber-500" />
                  Command Prompt (Ping thử)
                </div>
                <form onSubmit={runMiniPing} className="flex gap-1.5">
                  <input
                    type="text"
                    value={pingInput}
                    onChange={(e) => setPingInput(e.target.value)}
                    placeholder="IP đích (VD: 192.168.10.1)"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold"
                  >
                    Ping
                  </button>
                </form>
                {pingLog.length > 0 && (
                  <pre className="p-2.5 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[11px] leading-relaxed overflow-x-auto">
                    {pingLog.join('\n')}
                  </pre>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Hướng dẫn thực hành kiểu Cisco Packet Tracer
              </h4>
              <ul className="space-y-2 leading-relaxed">
                <li>
                  • <strong>Kéo thả bố cục:</strong> Chọn <em>Chọn &amp; Kéo vị trí</em> rồi kéo từng PC/Switch/Router
                  trên bản đồ theo ý thích.
                </li>
                <li>
                  • <strong>Bấm trực tiếp vào thiết bị:</strong> Xem IPv4, Subnet Mask, Default Gateway, VLAN và gõ{' '}
                  <code>ping</code> kiểm tra thông mạch.
                </li>
                <li>
                  • <strong>Nối dây &amp; Gửi phong bì ✉:</strong> Dùng công cụ <em>Gửi Phong bì PDU ✉</em> bấm vào
                  PC nguồn → Server/ISP đích để xem gói tin đi qua từng cổng!
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Packet Tracer Bottom PDU Event List */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span>Realtime / PDU Simulation Event List (Kết quả gửi gói tin)</span>
          {events.length > 0 && (
            <button
              type="button"
              onClick={() => setEvents([])}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-rose-500"
            >
              <Trash2 className="w-3 h-3" /> Xóa log
            </button>
          )}
        </div>
        <div className="max-h-36 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-1.5">Last Status</th>
                <th className="px-3 py-1.5">Source</th>
                <th className="px-3 py-1.5">Destination</th>
                <th className="px-3 py-1.5">Type</th>
                <th className="px-3 py-1.5">Time</th>
                <th className="px-3 py-1.5">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td className="px-3 py-1.5 font-semibold">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        ev.status === 'Successful' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {ev.status === 'Successful' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {ev.status}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 font-mono">{ev.source}</td>
                  <td className="px-3 py-1.5 font-mono">{ev.destination}</td>
                  <td className="px-3 py-1.5 font-mono text-sky-500">{ev.protocol}</td>
                  <td className="px-3 py-1.5 font-mono text-slate-500">{ev.time}</td>
                  <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{ev.note}</td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-slate-500">
                    Bấm <strong>Mô phỏng Ping / HTTP ✉</strong> hoặc dùng công cụ <strong>Gửi Phong bì PDU ✉</strong> để
                    xem gói tin chạy qua các thiết bị.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
