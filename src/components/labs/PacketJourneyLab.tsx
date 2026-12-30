import { useEffect, useState } from 'react';
import { Laptop, Router, Globe, Server, Play, RotateCcw, Send } from 'lucide-react';
import type { LevelId } from '../../types/curriculum';
import { LEVELS } from '../../data/levels';

type Protocol = 'HTTP' | 'DNS' | 'TCP';

const NODES = [
  { id: 'client', label: 'Client (Thiết bị bạn)', sub: '192.168.1.15', icon: Laptop },
  { id: 'router', label: 'Wi-Fi Router / NAT', sub: 'Gateway 192.168.1.1', icon: Router },
  { id: 'dns', label: 'DNS Resolver', sub: '1.1.1.1:53', icon: Globe },
  { id: 'server', label: 'Cloud Server', sub: '104.21.44.8:443', icon: Server },
];

function getStepExplanation(protocol: Protocol, stepIdx: number, levelId: LevelId): string {
  const isKid = levelId === 'thcs';
  if (protocol === 'DNS') {
    const map = [
      isKid
        ? '1. Điện thoại của bạn cần tìm "số nhà IP" của tên miền netpath.vn để biết đường tới.'
        : '1. Client kiểm tra DNS Cache trình duyệt & OS; nếu chưa có, tạo gói UDP Query gửi cổng 53.',
      isKid
        ? '2. Cục Router ở nhà nhận gói hỏi đường và chuyển tiếp ra Internet tới tổng đài nhà mạng.'
        : '2. Router thực hiện NAT đổi IP nội bộ 192.168.1.15 sang Public IP và định tuyến ra ISP.',
      isKid
        ? '3. Cuốn danh bạ DNS trả lời ngay: "Số nhà của netpath.vn là 104.21.44.8 nhé!"'
        : '3. DNS Resolver 1.1.1.1 truy vấn phân cấp (Root → .vn → Authoritative) và trả bản ghi A (TTL 300s).',
      isKid
        ? '4. Biết đúng số nhà rồi! Thiết bị của bạn đã sẵn sàng gõ cửa Server nhận trang web.'
        : '4. Client lưu IP 104.21.44.8 vào DNS Cache và bắt đầu mở Socket kết nối tới Server.',
    ];
    return map[stepIdx] || map[0];
  }
  if (protocol === 'TCP') {
    const map = [
      isKid
        ? '1. Máy bạn gửi một lá thư "Xin chào, cho mình bắt tay kết nối nhé!" (SYN) bọc kỹ địa chỉ.'
        : '1. Tầng Giao vận (L4) cắt dữ liệu thành Segment, gắn Port nguồn/đích và cờ SYN seq=1001.',
      isKid
        ? '2. Router xem địa chỉ đích và đẩy gói tin chạy xuyên qua tuyến cáp quang ngắn nhất.'
        : '2. Router tầng 3 (Network) bọc thêm IP Header, giảm TTL đi 1 và chọn chặng Hop kế tiếp.',
      isKid
        ? '3. Gói tin đi ngang qua các trạm trung chuyển mạng Internet toàn cầu cực nhanh.'
        : '3. Gói đi qua Backbone ISP / IXP; các bộ định tuyến BGP dẫn luồng chính xác tới AS đích.',
      isKid
        ? '4. Máy chủ nhận thư, trả lời "Mình nghe rõ rồi!" (SYN-ACK) và mở đường truyền tin cậy.'
        : '4. Server nhận SYN, xác nhận seq+1 và gửi lại SYN-ACK để hoàn tất kênh truyền tin cậy không mất gói.',
    ];
    return map[stepIdx] || map[0];
  }
  const map = [
    isKid
      ? '1. Bạn bấm vào bài học trên trình duyệt → máy gửi một Gói tin yêu cầu tải trang (HTTP GET).'
      : '1. Trình duyệt đóng gói HTTP Request (GET /api/lessons, Headers) xuống TCP Port 443 (TLS).',
    isKid
      ? '2. Router Wi-Fi nhận tín hiệu không dây, đổi nhãn địa chỉ và gửi gói tin ra khỏi nhà.'
      : '2. Wi-Fi AP giải mã Frame L2 → Router thực hiện NAT & đẩy gói Packet ra cổng WAN.',
    isKid
      ? '3. Gói tin đi hỏi nhanh danh bạ DNS nếu chưa nhớ IP rồi phóng thẳng tới cụm máy chủ.'
      : '3. Gói chạy qua CDN Edge / Anycast gần nhất (Cloudflare) giúp kiểm tra Cache & TLS termination.',
    isKid
      ? '4. Server tìm bài học trong kho dữ liệu và đóng gói gửi ngược chữ + hình đẹp về máy bạn!'
      : '4. Origin / Worker xử lý D1 SQLite, trả về HTTP 200 OK + JSON/HTML về lại trình duyệt Client.',
  ];
  return map[stepIdx] || map[0];
}

export default function PacketJourneyLab({ activeLevel, onLabComplete }: { activeLevel: LevelId; onLabComplete?: () => void }) {
  const [protocol, setProtocol] = useState<Protocol>('HTTP');
  const [selectedLevel, setSelectedLevel] = useState<LevelId>(activeLevel);
  const [step, setStep] = useState<number>(-1);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSelectedLevel(activeLevel);
  }, [activeLevel]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= NODES.length - 1) {
          setRunning(false);
          onLabComplete?.();
          return NODES.length - 1;
        }
        return prev + 1;
      });
    }, 1050);
    return () => clearInterval(timer);
  }, [running, onLabComplete]);

  function startSimulation() {
    setStep(0);
    setRunning(true);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Send className="h-5 w-5 text-sky-500" /> Packet Journey Simulator — Mô phỏng Hành trình Gói tin
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chọn loại gói tin &amp; cấp độ kiến thức để xem gói tin đi qua từng chặng mạng thực tế
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            {(['HTTP', 'DNS', 'TCP'] as Protocol[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setProtocol(p);
                  setStep(-1);
                  setRunning(false);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  protocol === p
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as LevelId)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                Giải thích theo: {l.audience}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={startSimulation}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600 shadow-sm"
          >
            <Play className="h-3.5 w-3.5" /> {running ? 'Đang truyền...' : 'Gửi gói tin'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setStep(-1);
            }}
            className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            title="Đặt lại"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Animated Network Pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
        {NODES.map((node, idx) => {
          const Icon = node.icon;
          const isActive = step === idx;
          const isPassed = step > idx;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                setRunning(false);
                setStep(idx);
              }}
              className={`relative rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? 'border-cyan-400 bg-sky-50 shadow-md ring-2 ring-cyan-400/30 dark:bg-sky-950/60'
                  : isPassed
                  ? 'border-emerald-400/60 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-sky-500 text-white animate-packet'
                      : isPassed
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[10px] font-bold text-slate-400">CHẶNG {idx + 1}</span>
              </div>
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{node.label}</div>
              <div className="font-mono text-[11px] text-sky-600 dark:text-cyan-400 mt-0.5">{node.sub}</div>
              {isActive && (
                <span className="mt-2 inline-block rounded-full bg-cyan-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                  ● Gói {protocol} đang ở đây
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Step Explanation Box */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-slate-800 dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-slate-200">
        {step >= 0 ? (
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
              Giải thích ({LEVELS.find((l) => l.id === selectedLevel)?.badge})
            </div>
            <p className="font-medium leading-relaxed">{getStepExplanation(protocol, step, selectedLevel)}</p>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Nhấn nút <strong>"Gửi gói tin"</strong> (hoặc bấm trực tiếp từng chặng 1–4) để theo dõi đường đi gói tin {protocol}.
          </p>
        )}
      </div>
    </div>
  );
}
