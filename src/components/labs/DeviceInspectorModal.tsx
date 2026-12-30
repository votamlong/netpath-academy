import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  HardDrive,
  Info,
  Laptop,
  Power,
  Printer,
  RotateCcw,
  Router,
  Server,
  Settings,
  Shield,
  Terminal,
  Wifi,
  X,
} from 'lucide-react';
import {
  runVirtualCli,
  validateDeviceConnection,
  type VirtualDeviceConfig,
} from '../../utils/virtualDevices';

interface DeviceInspectorModalProps {
  device: VirtualDeviceConfig | null;
  allDevices: VirtualDeviceConfig[];
  topologyValid: boolean;
  onUpdateDevice: (updated: VirtualDeviceConfig) => void;
  onResetDevice: (deviceId: string) => void;
  onClose: () => void;
}

export function DeviceInspectorModal({
  device,
  allDevices,
  topologyValid,
  onUpdateDevice,
  onResetDevice,
  onClose,
}: DeviceInspectorModalProps) {
  const [tab, setTab] = useState<'physical' | 'config' | 'cli'>('physical');
  const [cliInput, setCliInput] = useState('ipconfig');
  const [cliHistory, setCliHistory] = useState<string[]>([
    'Gõ "help" hoặc bấm nút lệnh nhanh bên trên để kiểm tra thiết bị.',
  ]);
  const [testPrintMsg, setTestPrintMsg] = useState('');

  if (!device) return null;

  const diag = validateDeviceConnection(device, allDevices);

  const patch = (fields: Partial<VirtualDeviceConfig>) => {
    onUpdateDevice({ ...device, ...fields });
  };

  const execCommand = (cmd: string) => {
    const out = runVirtualCli(device, cmd, allDevices, topologyValid);
    setCliHistory((prev) => [...prev, `${device.label}> ${cmd}`, ...out].slice(-24));
  };

  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliInput.trim()) return;
    execCommand(cliInput.trim());
    setCliInput('');
  };

  const handleRenewDhcp = () => {
    const rtr = allDevices.find((d) => d.kind === 'router');
    if (!rtr || !rtr.powerOn || rtr.dhcpEnabled === false) {
      patch({ ipMode: 'dhcp' });
      return;
    }
    const base = rtr.ip.split('.').slice(0, 3).join('.');
    const randHost = 25 + (device.id.charCodeAt(0) % 50);
    patch({
      ipMode: 'dhcp',
      ip: `${base}.${randHost}`,
      subnet: rtr.subnet,
      gateway: rtr.ip,
      dns: '1.1.1.1',
    });
  };

  const routerTargetIp = allDevices.find((d) => d.kind === 'router')?.ip || '192.168.10.1';
  const serverTargetIp = allDevices.find((d) => d.kind === 'server')?.ip || routerTargetIp;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Top Hardware Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400">
              {device.kind === 'router' && <Router className="w-5 h-5" />}
              {device.kind === 'switch' && <Cpu className="w-5 h-5" />}
              {device.kind === 'server' && <Server className="w-5 h-5" />}
              {device.kind === 'printer' && <Printer className="w-5 h-5" />}
              {device.kind === 'ap' && <Wifi className="w-5 h-5" />}
              {(device.kind === 'pc' || device.kind === 'cloud') && <Laptop className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">{device.label}</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    diag.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/25 text-rose-300'
                  }`}
                >
                  {diag.statusLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400">{device.modelName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {device.kind !== 'cloud' && (
              <button
                type="button"
                onClick={() => patch({ powerOn: !device.powerOn })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  device.powerOn
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-rose-600 text-white hover:bg-rose-500'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {device.powerOn ? 'Nguồn: ĐANG BẬT' : 'Nguồn: ĐÃ TẮT'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onResetDevice(device.id)}
              title="Khôi phục thông số chuẩn ban đầu"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Mặc định
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ thiết bị"
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Plain-Language Kid Explanation & Health Alert */}
        <div className="px-5 pt-4 space-y-2">
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs text-slate-700 dark:text-sky-100 flex items-start gap-2">
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div>
              <strong>Vai trò trong đời thật:</strong> {device.roleForKids}
            </div>
          </div>

          {!diag.ok && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Phát hiện sự cố trên thiết bị này:
              </div>
              {diag.issues.map((msg, idx) => (
                <div key={idx}>• {msg}</div>
              ))}
            </div>
          )}
        </div>

        {/* Sub-Tabs (Physical / Config / CLI) */}
        <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setTab('physical')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'physical'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" /> Mặt Thiết bị Thật (Physical)
          </button>
          <button
            type="button"
            onClick={() => setTab('config')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'config'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Settings className="w-3.5 h-3.5" /> Cài đặt Thông số (GUI)
          </button>
          <button
            type="button"
            onClick={() => setTab('cli')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'cli'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" /> Dòng lệnh (CMD / CLI)
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {tab === 'physical' && (
            <div className="space-y-4">
              {device.kind === 'router' && (
                <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-5 text-white space-y-4 shadow-inner">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono font-bold text-amber-400">CISCO / ENTERPRISE ROUTER — FRONT PANEL</span>
                    <span>Nguồn 12V–220V: {device.powerOn ? 'ON' : 'OFF'}</span>
                  </div>

                  {/* Real Blinking LEDs + WAN/LAN Ports Chassis */}
                  <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">Đèn tín hiệu (LEDs)</div>
                      <div className="flex items-center gap-3">
                        {['PWR', 'SYS', 'WAN', 'LAN1', 'LAN2', 'SFP'].map((led) => (
                          <div key={led} className="flex flex-col items-center gap-1">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                !device.powerOn
                                  ? 'bg-slate-700'
                                  : led === 'WAN' || led === 'SFP'
                                    ? 'bg-amber-400 animate-pulse'
                                    : 'bg-emerald-400 animate-pulse'
                              }`}
                            />
                            <span className="text-[9px] font-mono text-slate-300">{led}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <div className="px-3 py-2 rounded-lg bg-sky-900/60 border-2 border-sky-400 text-center">
                        <div className="text-[10px] font-mono text-sky-300">WAN / Gi0/0</div>
                        <div className="w-8 h-5 mx-auto mt-1 rounded bg-slate-950 border border-sky-500/60" />
                        <div className="text-[9px] text-slate-300 mt-1">Từ Modem ISP</div>
                      </div>
                      {['Gi0/1 LAN', 'Gi0/2', 'DMZ', 'SFP Quang'].map((port, idx) => (
                        <div key={port} className="px-2.5 py-2 rounded-lg bg-amber-900/30 border border-amber-500/50 text-center">
                          <div className="text-[10px] font-mono text-amber-300">{port}</div>
                          <div className="w-7 h-5 mx-auto mt-1 rounded bg-slate-950 border border-amber-400/50" />
                          <div className="text-[9px] text-slate-400 mt-1">{idx === 0 ? 'Xuống Switch' : 'Dự phòng'}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300">
                    Mẹo nhớ cho học sinh: Cổng <strong>WAN (xanh dương)</strong> luôn cắm dây đi ra ngoài Internet; các cổng{' '}
                    <strong>LAN (vàng)</strong> cắm xuống Switch chia ra máy tính trong phòng.
                  </p>
                </div>
              )}

              {device.kind === 'switch' && (
                <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-5 text-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-cyan-400">RACK SWITCH 19" — MẶT TRƯỚC CÁC CỔNG MẠNG</span>
                    <span className="text-slate-400">Bấm từng cổng để Bật/Tắt, Đổi VLAN hoặc Cấp điện PoE</span>
                  </div>

                  {/* Visual Physical Ports Row */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                    {Array.from({ length: 12 }).map((_, idx) => {
                      const mappedPort = device.ports?.[idx];
                      const active = device.powerOn && (mappedPort ? mappedPort.enabled : idx < 6);
                      return (
                        <div key={idx} className="flex flex-col items-center gap-1 p-1 rounded bg-slate-950 border border-slate-800">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'
                            }`}
                          />
                          <div className="w-5 h-3.5 rounded-sm bg-slate-800 border border-slate-600" />
                          <span className="text-[8px] font-mono text-slate-400">
                            {mappedPort ? mappedPort.port.split(' ')[0] : `Fa0/${idx + 1}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Interactive Managed Port List */}
                  {device.ports && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-200">
                        Cấu hình trực tiếp các cổng đang cắm dây trên {device.label}:
                      </div>
                      <div className="grid gap-2">
                        {device.ports.map((p, pIdx) => (
                          <div
                            key={p.port}
                            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs"
                          >
                            <div>
                              <span className="font-mono font-bold text-cyan-300">{p.port}</span>
                              <span className="text-slate-400 mx-1.5">→</span>
                              <span className="font-semibold text-white">{p.connectedTo}</span>
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                                {p.speed}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <select
                                value={p.vlan}
                                aria-label={`VLAN cổng ${p.port}`}
                                onChange={(e) => {
                                  const nextPorts = [...(device.ports || [])];
                                  nextPorts[pIdx] = { ...p, vlan: Number(e.target.value) };
                                  patch({ ports: nextPorts });
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200"
                              >
                                <option value={1}>VLAN 1 (Mặc định)</option>
                                <option value={10}>VLAN 10 (Giáo viên/POS)</option>
                                <option value={20}>VLAN 20 (Học sinh)</option>
                                <option value={30}>VLAN 30 (Kế toán/Cam)</option>
                                <option value={50}>VLAN 50 (Khách/Tầng 5)</option>
                              </select>

                              {p.poeOn !== undefined && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextPorts = [...(device.ports || [])];
                                    nextPorts[pIdx] = { ...p, poeOn: !p.poeOn };
                                    patch({ ports: nextPorts });
                                  }}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                                    p.poeOn ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {p.poeOn ? 'PoE 48V: ON' : 'PoE: OFF'}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  const nextPorts = [...(device.ports || [])];
                                  nextPorts[pIdx] = { ...p, enabled: !p.enabled };
                                  patch({ ports: nextPorts });
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                  p.enabled ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                                }`}
                              >
                                {p.enabled ? 'Đang Mở' : 'Đã Tắt'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(device.kind === 'pc' || device.kind === 'server') && (
                <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-5 text-white space-y-4">
                  <div className="text-xs font-mono font-bold text-sky-400">
                    MẶT SAU THÙNG MÁY &amp; CARD MẠNG (NETWORK INTERFACE CARD)
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 items-center">
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-2">
                      <div className="text-xs font-bold text-white">Cổng Mạng RJ45 Ethernet</div>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-12 rounded-lg bg-slate-950 border-2 border-cyan-500 flex items-center justify-around p-1">
                          <span className={`w-2 h-2 rounded-full ${diag.ok ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                          <span className={`w-2 h-2 rounded-full ${diag.ok ? 'bg-amber-400 animate-pulse' : 'bg-slate-700'}`} />
                        </div>
                        <div className="text-xs text-slate-300 space-y-0.5">
                          <div>Đèn Xanh: Link Gigabit (1000Mbps)</div>
                          <div>Đèn Vàng chớp: Đang truyền gói tin</div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 text-xs space-y-1.5">
                      <div className="font-bold text-emerald-400">Trạng thái Windows Network:</div>
                      <div>Chế độ nhận IP: <strong>{device.ipMode === 'dhcp' ? 'Tự động (DHCP)' : 'IP Tĩnh (Static)'}</strong></div>
                      <div>Địa chỉ hiện tại: <strong className="font-mono text-sky-300">{device.ip}</strong></div>
                      <div>Gateway (Router): <strong className="font-mono">{device.gateway}</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {device.kind === 'ap' && (
                <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-5 text-white flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-slate-300 flex items-center justify-center shadow-lg">
                      <div
                        className={`w-10 h-10 rounded-full border-4 ${
                          diag.ok ? 'border-sky-500 animate-pulse' : 'border-rose-500'
                        }`}
                      />
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-sm text-cyan-300">Wi-Fi Access Point Ốp trần</div>
                      <div>Tên sóng (SSID): <strong>{device.ssid || 'Office-WiFi'}</strong></div>
                      <div>Băng tần: <strong>{device.wifiBand || '5GHz + Wi-Fi 6'}</strong></div>
                      <div>
                        Cô lập khách (Client Isolation):{' '}
                        <strong className={device.guestIsolation ? 'text-emerald-400' : 'text-amber-400'}>
                          {device.guestIsolation ? 'Đang BẬT' : 'Đang TẮT'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {device.kind === 'printer' && (
                <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-5 text-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs space-y-1">
                      <div className="font-bold text-sm text-slate-200">Máy in Mạng LAN ({device.ip})</div>
                      <p className="text-slate-400">
                        Cắm dây Ethernet thẳng vào Switch để cả phòng máy in chung không cần bật máy giáo viên.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTestPrintMsg(
                          diag.ok && topologyValid
                            ? `In trang thử thành công tới ${device.label} (${device.ip})!`
                            : `Không thể in: ${diag.issues[0] || 'Kiểm tra lại kết nối Switch/Router!'}`,
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold"
                    >
                      Gửi lệnh In thử (Test Page)
                    </button>
                  </div>
                  {testPrintMsg && (
                    <div
                      className={`p-2.5 rounded-xl text-xs font-semibold ${
                        diag.ok && topologyValid ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {testPrintMsg}
                    </div>
                  )}
                </div>
              )}

              {device.kind === 'cloud' && (
                <div className="rounded-2xl bg-slate-950 border-2 border-sky-700 p-5 text-white text-xs space-y-2">
                  <div className="font-bold text-sm text-sky-400">Điểm kết nối Nhà mạng (ISP / Internet Cloud)</div>
                  <p className="text-slate-300">
                    Đường truyền quang cung cấp IP Public ({device.ip}) và máy chủ phân giải tên miền DNS (1.1.1.1 / 8.8.8.8).
                  </p>
                </div>
              )}
            </div>
          )}

          {tab === 'config' && (
            <div className="space-y-4">
              {device.kind !== 'cloud' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      Cài đặt Địa chỉ IP (Giống Card Mạng Thực tế)
                    </h4>
                    {(device.kind === 'pc' || device.kind === 'printer' || device.kind === 'server') && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={handleRenewDhcp}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            device.ipMode === 'dhcp'
                              ? 'bg-sky-500 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Tự động (DHCP)
                        </button>
                        <button
                          type="button"
                          onClick={() => patch({ ipMode: 'static' })}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            device.ipMode === 'static'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Nhập tay (IP Tĩnh)
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Địa chỉ IPv4 (Số nhà của máy này)
                      </label>
                      <input
                        type="text"
                        value={device.ip}
                        onChange={(e) => patch({ ip: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Subnet Mask (Độ rộng khu phố mạng)
                      </label>
                      <input
                        type="text"
                        value={device.subnet}
                        onChange={(e) => patch({ subnet: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Default Gateway (Cổng ra Router)
                      </label>
                      <input
                        type="text"
                        value={device.gateway}
                        onChange={(e) => patch({ gateway: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        DNS Server (Danh bạ đổi tên miền)
                      </label>
                      <input
                        type="text"
                        value={device.dns}
                        onChange={(e) => patch({ dns: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {device.kind === 'router' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-500" />
                    Bảng quản trị Router (DHCP, Tường lửa &amp; QoS)
                  </h4>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => patch({ dhcpEnabled: !(device.dhcpEnabled !== false) })}
                      className={`px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        device.dhcpEnabled !== false
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      DHCP Cấp IP tự động: {device.dhcpEnabled !== false ? 'ĐANG BẬT' : 'ĐÃ TẮT'}
                    </button>

                    <button
                      type="button"
                      onClick={() => patch({ firewallEnabled: !(device.firewallEnabled !== false) })}
                      className={`px-3 py-2 rounded-xl font-bold ${
                        device.firewallEnabled !== false
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      Firewall Bảo vệ: {device.firewallEnabled !== false ? 'BẬT' : 'TẮT'}
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        DHCP Bắt đầu từ IP
                      </label>
                      <input
                        type="text"
                        value={device.dhcpStart || ''}
                        onChange={(e) => patch({ dhcpStart: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        DHCP Kết thúc ở IP
                      </label>
                      <input
                        type="text"
                        value={device.dhcpEnd || ''}
                        onChange={(e) => patch({ dhcpEnd: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Giới hạn QoS (Mbps/máy)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={1000}
                        value={device.qosLimitMbps ?? 50}
                        onChange={(e) => patch({ qosLimitMbps: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {device.kind === 'ap' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Cấu hình Bộ phát Wi-Fi</h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Tên Wi-Fi (SSID)
                      </label>
                      <input
                        type="text"
                        value={device.ssid || ''}
                        onChange={(e) => patch({ ssid: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Băng tần phát sóng
                      </label>
                      <select
                        value={device.wifiBand || '5GHz + Wi-Fi 6'}
                        onChange={(e) => patch({ wifiBand: e.target.value as '2.4GHz' | '5GHz + Wi-Fi 6' })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                      >
                        <option value="2.4GHz">2.4 GHz (Xuyên tường, tốc độ thấp)</option>
                        <option value="5GHz + Wi-Fi 6">5 GHz + Wi-Fi 6 (Tốc độ cao, nhiều máy)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => patch({ guestIsolation: !device.guestIsolation })}
                      className={`px-3 py-2 rounded-xl font-bold ${
                        device.guestIsolation ? 'bg-emerald-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      Cô lập thiết bị khách (Isolation): {device.guestIsolation ? 'BẬT' : 'TẮT'}
                    </button>
                    <button
                      type="button"
                      onClick={() => patch({ roaming80211r: !device.roaming80211r })}
                      className={`px-3 py-2 rounded-xl font-bold ${
                        device.roaming80211r ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      Seamless Roaming 802.11r: {device.roaming80211r ? 'BẬT' : 'TẮT'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'cli' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  'ipconfig',
                  `ping ${routerTargetIp}`,
                  `ping ${serverTargetIp}`,
                  'tracert 1.1.1.1',
                  'show ip interface',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => execCommand(sample)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 font-mono text-xs text-slate-700 dark:text-sky-300"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-emerald-300 h-52 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {cliHistory.join('\n')}
              </div>

              <form onSubmit={handleCliSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  placeholder="Gõ lệnh (VD: ipconfig, ping 192.168.10.1, help)..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold"
                >
                  Chạy lệnh
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
