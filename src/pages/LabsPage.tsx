import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, Calculator, CheckCircle2, Globe, Network, Puzzle, Send, Terminal } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { LEVELS } from '../data/levels';
import PacketJourneyLab from '../components/labs/PacketJourneyLab';
import TcpHandshakeLab from '../components/labs/TcpHandshakeLab';
import SubnetCidrLab from '../components/labs/SubnetCidrLab';
import HttpSandboxLab from '../components/labs/HttpSandboxLab';
import DeviceMatchGame from '../components/labs/DeviceMatchGame';
import CliDebugLab from '../components/labs/CliDebugLab';
import NetworkDesignLab from '../components/labs/NetworkDesignLab';
import type { LabType, LevelId } from '../types/curriculum';

const LABS: { id: LabType; title: string; tag: string; icon: typeof Globe }[] = [
  { id: 'topology-builder', title: 'Lắp mạng Phòng máy / Trường / Tòa nhà', tag: 'Thiết kế hạ tầng & Auto-Grader', icon: Building2 },
  { id: 'packet-journey', title: 'Packet Journey Simulator', tag: 'Client → Router → DNS → Server', icon: Send },
  { id: 'tcp-handshake', title: 'TCP 3-Way Handshake', tag: 'SYN / SYN-ACK / ACK & Loss', icon: Network },
  { id: 'subnet-cidr', title: 'Subnet & CIDR Calculator', tag: 'Tính dải IP, Netmask, Broadcast', icon: Calculator },
  { id: 'http-sandbox', title: 'HTTP Request/Response Sandbox', tag: 'GET / POST / PUT / DELETE', icon: Globe },
  { id: 'device-match', title: 'THCS: Ghép Thiết Bị Mạng', tag: 'Mini-game kéo/chọn nối cặp', icon: Puzzle },
  { id: 'cli-debug', title: 'Senior: Debug CLI Thực chiến', tag: 'ping / traceroute / curl / tcpdump', icon: Terminal },
];

export function LabsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeLevel, setActiveLevel, labsCompleted, recordLabRun } = useProgress();

  const paramLab = searchParams.get('lab') as LabType | null;
  const activeLab: LabType = paramLab && LABS.some((l) => l.id === paramLab) ? paramLab : 'packet-journey';

  useEffect(() => {
    if (!paramLab) {
      setSearchParams({ lab: 'packet-journey' }, { replace: true });
    }
  }, [paramLab, setSearchParams]);

  const handleSelectLab = (id: LabType) => {
    setSearchParams({ lab: id });
  };

  const handleLabComplete = () => {
    void recordLabRun(activeLab);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Phòng thí nghiệm Mạng Tương tác
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Mô phỏng trực tiếp trên trình duyệt — Chạy thử mỗi phòng Lab để mở khóa +30 XP.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Ngữ cảnh giải thích:</span>
          <select
            value={activeLevel}
            onChange={(e) => setActiveLevel(e.target.value as LevelId)}
            aria-label="Chọn cấp độ giải thích Lab"
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.badge}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lab Switcher Grid */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          const isCurrent = lab.id === activeLab;
          const done = labsCompleted.includes(lab.id);
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => handleSelectLab(lab.id)}
              className={`text-left p-3.5 rounded-2xl border transition flex items-start justify-between gap-3 ${
                isCurrent
                  ? 'border-sky-500 bg-sky-500/10 dark:bg-sky-500/15 ring-2 ring-sky-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isCurrent ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-sky-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{lab.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{lab.tag}</div>
                </div>
              </div>
              {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />}
            </button>
          );
        })}
      </div>

      {/* Active Lab Container */}
      <div>
        {activeLab === 'packet-journey' && (
          <PacketJourneyLab activeLevel={activeLevel} onLabComplete={handleLabComplete} />
        )}
        {activeLab === 'tcp-handshake' && <TcpHandshakeLab onLabComplete={handleLabComplete} />}
        {activeLab === 'subnet-cidr' && <SubnetCidrLab onLabComplete={handleLabComplete} />}
        {activeLab === 'http-sandbox' && <HttpSandboxLab onLabComplete={handleLabComplete} />}
        {activeLab === 'device-match' && <DeviceMatchGame onLabComplete={handleLabComplete} />}
        {activeLab === 'cli-debug' && <CliDebugLab onLabComplete={handleLabComplete} />}
        {activeLab === 'topology-builder' && <NetworkDesignLab onLabComplete={handleLabComplete} />}
      </div>
    </div>
  );
}
