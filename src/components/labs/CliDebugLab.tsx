import { useState } from 'react';
import { Terminal } from 'lucide-react';

const COMMAND_OUTPUTS: Record<string, { cmd: string; output: string; insight: string }> = {
  ping: {
    cmd: 'ping -c 4 api.netpath.vn',
    output: `PING api.netpath.vn (104.21.44.8): 56 data bytes
64 bytes from 104.21.44.8: icmp_seq=0 ttl=57 time=14.2 ms
64 bytes from 104.21.44.8: icmp_seq=1 ttl=57 time=15.8 ms
64 bytes from 104.21.44.8: icmp_seq=2 ttl=57 time=13.9 ms
64 bytes from 104.21.44.8: icmp_seq=3 ttl=57 time=14.5 ms
--- 4 packets transmitted, 4 received, 0% packet loss, avg rtt = 14.6 ms ---`,
    insight: '0% packet loss và RTT ~14ms xác nhận đường truyền Layer 3 tới Cloudflare Edge tại khu vực rất ổn định.',
  },
  traceroute: {
    cmd: 'traceroute -n api.netpath.vn',
    output: ` 1  192.168.1.1    1.4 ms
 2  14.160.12.1    5.1 ms
 3  203.162.10.9   11.2 ms
 4  * * *            (Firewall ISP ẩn ICMP TTL exceeded)
 5  104.21.44.8    14.6 ms`,
    insight: 'Chặng 4 hiện * * * nhưng chặng 5 đích đến vẫn 14.6 ms — chứng tỏ chỉ là Router chặng giữa tắt trả lời ICMP chứ không phải mất mạng!',
  },
  curl: {
    cmd: 'curl -vI https://api.netpath.vn/api/health',
    output: `* Trying 104.21.44.8:443...
* Connected to api.netpath.vn (104.21.44.8) port 443
* TLSv1.3 (OUT), TLS handshake, Client hello:
* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384
< HTTP/2 200
< content-type: application/json; charset=utf-8
< cf-cache-status: DYNAMIC`,
    insight: 'Cho thấy rõ 4 bước: DNS resolve → TCP port 443 Connected → TLSv1.3 handshake thành công → HTTP/2 200 OK.',
  },
  ss: {
    cmd: "ss -tan | awk '{print $1}' | sort | uniq -c",
    output: `   1 LISTEN
  42 ESTAB
  18 TIME-WAIT
1420 CLOSE-WAIT   <-- CẢNH BÁO RÒ RỈ SOCKET!`,
    insight: 'Phát hiện 1.420 kết nối kẹt ở CLOSE-WAIT: đầu bên kia đã đóng (gửi FIN) nhưng code Server của ta quên gọi socket.close()!',
  },
  tcpdump: {
    cmd: "sudo tcpdump -i eth0 'tcp port 5432 and (tcp[tcpflags] & tcp-rst != 0)'",
    output: `12:04:11.201 IP 10.0.1.12.51422 > 10.0.2.50.5432: Flags [S], seq 99120
12:04:11.202 IP 10.0.2.50.5432 > 10.0.1.12.51422: Flags [R.], ack 99121`,
    insight: 'Gói [S] (SYN) gửi tới Port 5432 Postgres bị trả về ngay [R.] (RST): chứng tỏ máy chủ DB đang sống nhưng dịch vụ Postgres chưa bật hoặc bind sai interface!',
  },
};

export default function CliDebugLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [activeKey, setActiveKey] = useState<string>('curl');
  const item = COMMAND_OUTPUTS[activeKey];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-amber-500" /> Production Troubleshooting CLI Simulator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thực hành đọc log chẩn đoán lỗi mạng thực chiến của Kỹ sư vận hành (ping, traceroute, curl -v, ss, tcpdump)
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ping', label: 'ping' },
            { id: 'traceroute', label: 'traceroute' },
            { id: 'curl', label: 'curl -vI' },
            { id: 'ss', label: 'ss / netstat' },
            { id: 'tcpdump', label: 'tcpdump filter' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setActiveKey(b.id);
                onLabComplete?.();
              }}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
                activeKey === b.id
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200 space-y-2">
        <div className="text-cyan-400 font-bold">$ {item.cmd}</div>
        <pre className="whitespace-pre-wrap text-emerald-300 leading-relaxed">{item.output}</pre>
      </div>

      <div className="rounded-xl border border-amber-300/60 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
        <strong>Phân tích chuẩn Senior Engineer:</strong> {item.insight}
      </div>
    </div>
  );
}
