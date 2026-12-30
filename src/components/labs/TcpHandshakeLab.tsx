import { useState } from 'react';
import { ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2, Play, RotateCcw, ShieldCheck } from 'lucide-react';

type Scenario = 'normal' | 'packet-loss' | 'udp';

interface StepLog {
  direction: 'right' | 'left' | 'warn';
  flag: string;
  detail: string;
  status: string;
}

const SCENARIOS: Record<Scenario, StepLog[]> = {
  normal: [
    { direction: 'right', flag: 'SYN (seq=100)', detail: 'Client mở Socket, gửi SYN xin thiết lập kết nối', status: 'SYN_SENT' },
    { direction: 'left', flag: 'SYN-ACK (seq=500, ack=101)', detail: 'Server chấp nhận, xác nhận ack = 100 + 1', status: 'SYN_RECEIVED' },
    { direction: 'right', flag: 'ACK (seq=101, ack=501)', detail: 'Client xác nhận lại ack = 500 + 1 → Sẵn sàng truyền dữ liệu!', status: 'ESTABLISHED' },
  ],
  'packet-loss': [
    { direction: 'right', flag: 'SYN (seq=100)', detail: 'Client gửi SYN lần 1 nhưng bị nghẽn mạng làm rớt gói', status: 'DROPPED (Mất gói!)' },
    { direction: 'warn', flag: 'RTO Timeout (1.0s)', detail: 'Không thấy SYN-ACK quay về → Bộ đếm Retransmission kích hoạt', status: 'RETRYING...' },
    { direction: 'right', flag: 'SYN (seq=100) [Lần 2]', detail: 'Client truyền lại gói SYN giống hệt', status: 'SYN_SENT' },
    { direction: 'left', flag: 'SYN-ACK (seq=700, ack=101)', detail: 'Server nhận được và trả SYN-ACK thành công', status: 'SYN_RECEIVED' },
    { direction: 'right', flag: 'ACK (seq=101, ack=701)', detail: 'Hoàn tất kết nối tin cậy bất chấp mất gói trước đó!', status: 'ESTABLISHED' },
  ],
  udp: [
    { direction: 'right', flag: 'UDP Datagram #1', detail: 'Không cần SYN/ACK — Client bắn thẳng gói dữ liệu đầu tiên (0 RTT)', status: 'SENT (Không đảm bảo nhận)' },
    { direction: 'right', flag: 'UDP Datagram #2', detail: 'Tiếp tục gửi frame video/game tiếp theo liên tục', status: 'FAST STREAM' },
  ],
};

export default function TcpHandshakeLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [visibleCount, setVisibleCount] = useState<number>(0);

  const steps = SCENARIOS[scenario];

  function playAll() {
    setVisibleCount(1);
    let current = 1;
    const id = setInterval(() => {
      current++;
      if (current > steps.length) {
        clearInterval(id);
        onLabComplete?.();
        return;
      }
      setVisibleCount(current);
    }, 700);
  }

  function stepNext() {
    setVisibleCount((v) => {
      const next = Math.min(steps.length, v + 1);
      if (next === steps.length) onLabComplete?.();
      return next;
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-500" /> TCP 3-Way Handshake Visual &amp; Packet Loss
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quan sát bắt tay SYN → SYN-ACK → ACK, kịch bản mất gói Timeout và so sánh với UDP
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            {[
              { id: 'normal', label: 'TCP Chuẩn (3 bước)' },
              { id: 'packet-loss', label: 'Mất gói & Timeout' },
              { id: 'udp', label: 'So sánh UDP' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setScenario(s.id as Scenario);
                  setVisibleCount(0);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  scenario === s.id ? 'bg-indigo-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={stepNext}
            disabled={visibleCount >= steps.length}
            className="rounded-xl border border-indigo-400 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 disabled:opacity-40 dark:text-indigo-300 dark:hover:bg-indigo-950/40"
          >
            + Từng bước
          </button>
          <button
            type="button"
            onClick={playAll}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-600"
          >
            <Play className="h-3.5 w-3.5" /> Chạy tự động
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(0)}
            className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Sequence Diagram Area */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60 space-y-3">
        <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 px-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <span>CLIENT (192.168.1.15:52340)</span>
          <span>SERVER (104.21.44.8:443)</span>
        </div>

        {visibleCount === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Bấm <strong>"Chạy tự động"</strong> hoặc <strong>"+ Từng bước"</strong> để bắt đầu mô phỏng luồng gói tin.
          </div>
        ) : (
          <div className="space-y-2.5">
            {steps.slice(0, visibleCount).map((st, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                  st.direction === 'warn'
                    ? 'border-amber-400/60 bg-amber-50 dark:bg-amber-950/40'
                    : st.status.includes('DROPPED')
                    ? 'border-red-400/60 bg-red-50 dark:bg-red-950/40'
                    : st.status === 'ESTABLISHED'
                    ? 'border-emerald-400/60 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {st.direction === 'right' && <ArrowRight className="h-4 w-4 text-sky-500 shrink-0" />}
                  {st.direction === 'left' && <ArrowLeft className="h-4 w-4 text-purple-500 shrink-0" />}
                  {st.direction === 'warn' && <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />}
                  <div>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{st.flag}</span>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5">{st.detail}</div>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold shrink-0 ${
                    st.status === 'ESTABLISHED'
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : st.status.includes('DROPPED')
                      ? 'bg-red-500/20 text-red-700 dark:text-red-300'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {st.status === 'ESTABLISHED' && <CheckCircle2 className="h-3 w-3" />} {st.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
