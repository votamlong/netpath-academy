import { useState } from 'react';
import { Puzzle, CheckCircle2, RotateCcw } from 'lucide-react';

interface PairItem {
  id: string;
  device: string;
  role: string;
}

const PAIRS: PairItem[] = [
  { id: 'modem', device: 'Modem Quang', role: 'Dịch tín hiệu ánh sáng từ dây nhà mạng thành tín hiệu số cho gia đình' },
  { id: 'router', device: 'Router (Bộ định tuyến)', role: 'Chia địa chỉ IP nội bộ và chỉ đường cho gói tin đi ra đúng mạng' },
  { id: 'switch', device: 'Switch (Bộ chuyển mạch)', role: 'Ổ cắm chia nhiều cổng dây mạng LAN kết nối 30 máy trong phòng học' },
  { id: 'dns', device: 'DNS Server', role: 'Cuốn danh bạ tự động đổi tên miền google.com sang địa chỉ IP số' },
  { id: 'wifi', device: 'Wi-Fi Access Point', role: 'Phát sóng vô tuyến giúp điện thoại và laptop vào mạng không cần cắm dây' },
];

export default function DeviceMatchGame({ onLabComplete }: { onLabComplete?: () => void }) {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState('');

  const shuffledRoles = [PAIRS[2], PAIRS[0], PAIRS[4], PAIRS[1], PAIRS[3]];

  function handleSelectRole(roleId: string) {
    if (!selectedDevice) {
      setWrongMsg('Hãy bấm chọn 1 Thiết bị ở cột bên trái trước nhé!');
      return;
    }
    if (selectedDevice === roleId) {
      const next = [...matchedIds, roleId];
      setMatchedIds(next);
      setSelectedDevice(null);
      setWrongMsg('');
      if (next.length === PAIRS.length) {
        onLabComplete?.();
      }
    } else {
      setWrongMsg('Chưa khớp rồi! Hãy đọc lại gợi ý vai trò và thử ghép lại nhé.');
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-emerald-500" /> Mini-game Ghép đôi Thiết bị Mạng (Lớp 6–9)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bước 1: Chọn Thiết bị ở cột trái (hoặc kéo thả vào ô mô tả) → Bước 2: Chọn đúng Công dụng tương ứng ở cột phải!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
            Đã ghép: {matchedIds.length}/{PAIRS.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setMatchedIds([]);
              setSelectedDevice(null);
              setWrongMsg('');
            }}
            className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {wrongMsg && (
        <div className="rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
          {wrongMsg}
        </div>
      )}

      {matchedIds.length === PAIRS.length && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" /> Tuyệt vời! Bạn đã phân biệt chính xác toàn bộ 5 thiết bị &amp; dịch vụ mạng cơ bản!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase text-slate-400">Cột A: Thiết bị / Hệ thống</div>
          {PAIRS.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedDevice === p.id;
            return (
              <button
                key={p.id}
                type="button"
                draggable={!done}
                onDragStart={() => setSelectedDevice(p.id)}
                disabled={done}
                onClick={() => setSelectedDevice(p.id)}
                className={`w-full text-left rounded-xl border p-3 text-xs font-bold transition ${
                  done
                    ? 'border-emerald-400/50 bg-emerald-50 text-emerald-700 opacity-60 dark:bg-emerald-950/30 dark:text-emerald-300'
                    : active
                    ? 'border-cyan-500 bg-sky-50 text-sky-700 ring-2 ring-cyan-400/30 dark:bg-sky-950/60 dark:text-cyan-300'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                {done ? '✓ ' : '🔌 '}
                {p.device}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase text-slate-400">Cột B: Chức năng ngoài đời thực (Kéo vào hoặc Bấm chọn)</div>
          {shuffledRoles.map((r) => {
            const done = matchedIds.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                disabled={done}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleSelectRole(r.id)}
                onClick={() => handleSelectRole(r.id)}
                className={`w-full text-left rounded-xl border p-3 text-xs transition ${
                  done
                    ? 'border-emerald-400/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300'
                }`}
              >
                {r.role}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
