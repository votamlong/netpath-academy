import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateSubnetCidr } from '../../utils/cidr';

const PRESETS = ['192.168.1.0/24', '192.168.10.45/26', '10.0.15.42/20', '172.16.0.1/16', '203.113.131.5/29'];

export default function SubnetCidrLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [cidrInput, setCidrInput] = useState('192.168.1.0/24');
  const result = useMemo(() => calculateSubnetCidr(cidrInput), [cidrInput]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="h-5 w-5 text-cyan-500" /> Subnet &amp; CIDR Calculator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Nhập IPv4/CIDR để tính ngay Network, Broadcast, Netmask, dải Host khả dụng và biểu diễn nhị phân 32-bit
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setCidrInput(p);
                onLabComplete?.();
              }}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold border transition ${
                cidrInput === p
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          value={cidrInput}
          onChange={(e) => {
            setCidrInput(e.target.value);
            onLabComplete?.();
          }}
          placeholder="Ví dụ: 192.168.1.0/24"
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-cyan-300"
        />
        {result.valid && (
          <span className="rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {result.ipClass}
          </span>
        )}
      </div>

      {!result.valid ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-300">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: 'Network Address (Địa chỉ mạng)', val: `${result.networkAddress}/${result.prefix}` },
              { label: 'Broadcast Address (Quảng bá)', val: result.broadcastAddress },
              { label: 'Subnet Mask', val: result.subnetMask },
              { label: 'Wildcard Mask', val: result.wildcardMask },
              { label: 'Dải Host khả dụng', val: `${result.firstHost} → ${result.lastHost}` },
              { label: 'Số thiết bị tối đa (Usable Hosts)', val: `${result.usableHosts.toLocaleString('vi-VN')} hosts (${result.totalAddresses.toLocaleString('vi-VN')} tổng IP)` },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70"
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="font-mono text-sm font-bold text-slate-900 dark:text-cyan-300 mt-0.5 break-all">{item.val}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-xs font-mono text-slate-200 space-y-1">
            <div>
              <span className="text-slate-400">IPv4 Binary: </span>
              <span className="text-sky-400">{result.ipBinary}</span>
            </div>
            <div>
              <span className="text-slate-400">Mask Binary: </span>
              <span className="text-emerald-400">{result.maskBinary}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
