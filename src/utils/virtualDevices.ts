import type { ScenarioId } from './networkTopology';

export type DeviceKind = 'cloud' | 'router' | 'switch' | 'pc' | 'server' | 'printer' | 'ap';

export interface SwitchPortSpec {
  port: string;
  connectedTo: string;
  enabled: boolean;
  vlan: number;
  poeOn?: boolean;
  speed: '100Mbps' | '1Gbps' | '10Gbps';
}

export interface VirtualDeviceConfig {
  id: string;
  label: string;
  kind: DeviceKind;
  modelName: string;
  roleForKids: string;
  x: number;
  y: number;
  powerOn: boolean;
  // Network L3 config
  ipMode: 'dhcp' | 'static';
  ip: string;
  subnet: string;
  gateway: string;
  dns: string;
  vlanId: number;
  // Router features
  dhcpEnabled?: boolean;
  dhcpStart?: string;
  dhcpEnd?: string;
  qosLimitMbps?: number;
  firewallEnabled?: boolean;
  // AP features
  ssid?: string;
  wifiBand?: '2.4GHz' | '5GHz + Wi-Fi 6';
  guestIsolation?: boolean;
  roaming80211r?: boolean;
  // Switch ports
  ports?: SwitchPortSpec[];
}

export interface DeviceDiagnostic {
  ok: boolean;
  statusLabel: string;
  issues: string[];
  kidTip: string;
}

function getSubnetPrefix3(ip: string): string {
  const parts = ip.trim().split('.');
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}` : '';
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

export function getScenarioDevices(scenarioId: ScenarioId): VirtualDeviceConfig[] {
  if (scenarioId === 'lab-room') {
    return [
      {
        id: 'isp',
        label: 'ISP-Cloud0',
        kind: 'cloud',
        modelName: 'Đường truyền Cáp quang Nhà mạng (FTTH 500Mbps)',
        roleForKids: 'Tổng đài Internet bên ngoài đường dẫn dây cáp quang vào phòng máy.',
        x: 110,
        y: 70,
        powerOn: true,
        ipMode: 'static',
        ip: '203.113.131.1',
        subnet: '255.255.255.0',
        gateway: '—',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'rtr',
        label: 'Router-2911',
        kind: 'router',
        modelName: 'Router Cân bằng tải (Chịu tải 100+ máy + DHCP)',
        roleForKids: 'Người gác cổng: chia mạng Internet và tự động phát số nhà IP cho 40 máy học sinh.',
        x: 290,
        y: 70,
        powerOn: true,
        ipMode: 'static',
        ip: '192.168.10.1',
        subnet: '255.255.255.0',
        gateway: '203.113.131.1',
        dns: '1.1.1.1',
        vlanId: 1,
        dhcpEnabled: true,
        dhcpStart: '192.168.10.20',
        dhcpEnd: '192.168.10.100',
        qosLimitMbps: 50,
        firewallEnabled: true,
      },
      {
        id: 'sw',
        label: 'Switch-48P',
        kind: 'switch',
        modelName: 'Switch Gigabit 48 Cổng (Quản lý phòng máy)',
        roleForKids: 'Ổ chia 48 lỗ dây mạng tốc độ cao, nối hình sao về từng bàn máy tính.',
        x: 290,
        y: 205,
        powerOn: true,
        ipMode: 'static',
        ip: '192.168.10.2',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
        ports: [
          { port: 'Gi0/1 (Uplink)', connectedTo: 'Router-2911', enabled: true, vlan: 1, speed: '1Gbps' },
          { port: 'Fa0/1', connectedTo: 'PC-GiaoVien', enabled: true, vlan: 1, speed: '1Gbps' },
          { port: 'Fa0/2', connectedTo: 'Printer-LAN', enabled: true, vlan: 1, speed: '100Mbps' },
          { port: 'Fa0/10', connectedTo: 'PC-HS01', enabled: true, vlan: 1, speed: '1Gbps' },
          { port: 'Fa0/48', connectedTo: 'PC-HS40', enabled: true, vlan: 1, speed: '1Gbps' },
          { port: 'Gi0/2 (PoE)', connectedTo: 'AP-WiFi0', enabled: true, vlan: 1, poeOn: true, speed: '1Gbps' },
        ],
      },
      {
        id: 'gv',
        label: 'PC-GiaoVien',
        kind: 'server',
        modelName: 'Máy chủ Giáo viên (Windows 11 + Thư mục Nộp bài)',
        roleForKids: 'Máy tính của thầy/cô — phải đặt IP tĩnh (.10) để học sinh luôn tìm thấy khi gửi bài.',
        x: 95,
        y: 315,
        powerOn: true,
        ipMode: 'static',
        ip: '192.168.10.10',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'prt',
        label: 'Printer-LAN',
        kind: 'printer',
        modelName: 'Máy in Laser Mạng LAN (RJ45)',
        roleForKids: 'Dùng chung cho cả phòng máy qua IP tĩnh .11 mà không cần cắm USB sang máy thầy/cô.',
        x: 200,
        y: 345,
        powerOn: true,
        ipMode: 'static',
        ip: '192.168.10.11',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'pc1',
        label: 'PC-HS01',
        kind: 'pc',
        modelName: 'Máy Học sinh Bàn 01 (Card mạng 1Gbps)',
        roleForKids: 'Máy bàn học sinh nhận IP tự động (DHCP) từ Router để lướt web & nộp bài.',
        x: 350,
        y: 340,
        powerOn: true,
        ipMode: 'dhcp',
        ip: '192.168.10.21',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'pc2',
        label: 'PC-HS40',
        kind: 'pc',
        modelName: 'Máy Học sinh Bàn 40 (Cuối phòng)',
        roleForKids: 'Máy cuối dãy phòng Tin học, nối cáp Cat6 dài 25m về Switch trung tâm.',
        x: 485,
        y: 315,
        powerOn: true,
        ipMode: 'dhcp',
        ip: '192.168.10.60',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'ap',
        label: 'AP-WiFi0',
        kind: 'ap',
        modelName: 'Access Point Ốp trần Dual-Band',
        roleForKids: 'Bộ phát Wi-Fi phụ trợ trong phòng để thầy/cô kết nối Laptop hoặc máy chiếu không dây.',
        x: 515,
        y: 170,
        powerOn: true,
        ipMode: 'static',
        ip: '192.168.10.5',
        subnet: '255.255.255.0',
        gateway: '192.168.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
        ssid: 'PhongTinHoc-5G',
        wifiBand: '5GHz + Wi-Fi 6',
        guestIsolation: false,
      },
    ];
  }

  if (scenarioId === 'school-campus') {
    return [
      {
        id: 'isp',
        label: 'Dual-ISP',
        kind: 'cloud',
        modelName: '2 Đường truyền Quang dự phòng (Viettel + VNPT)',
        roleForKids: 'Nếu một nhà mạng bị đứt cáp, trường học vẫn thi trực tuyến bình thường nhờ đường kia.',
        x: 110,
        y: 65,
        powerOn: true,
        ipMode: 'static',
        ip: '14.160.12.1',
        subnet: '255.255.255.0',
        gateway: '—',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'rtr',
        label: 'FW-Router',
        kind: 'router',
        modelName: 'Firewall + Router Dual-WAN Toàn trường',
        roleForKids: 'Cổng an ninh chặn web độc hại, chia băng thông giữa 3 tòa nhà & cấp DHCP theo VLAN.',
        x: 300,
        y: 65,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.10.1',
        subnet: '255.255.255.0',
        gateway: '14.160.12.1',
        dns: '1.1.1.1',
        vlanId: 10,
        dhcpEnabled: true,
        dhcpStart: '10.10.20.20',
        dhcpEnd: '10.10.20.250',
        qosLimitMbps: 40,
        firewallEnabled: true,
      },
      {
        id: 'core',
        label: 'Core-L3-ToaA',
        kind: 'switch',
        modelName: 'Core Switch Layer 3 (Khe quang SFP+ 10Gbps)',
        roleForKids: 'Trái tim mạng đặt tại Tòa A, phóng dây cáp quang sang Tòa B & Tòa C.',
        x: 300,
        y: 185,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.10.2',
        subnet: '255.255.255.0',
        gateway: '10.10.10.1',
        dns: '1.1.1.1',
        vlanId: 10,
        ports: [
          { port: 'Gi0/1', connectedTo: 'FW-Router', enabled: true, vlan: 10, speed: '10Gbps' },
          { port: 'Gi0/2', connectedTo: 'Server-Diem', enabled: true, vlan: 10, speed: '1Gbps' },
          { port: 'SFP0/1 (Quang)', connectedTo: 'Switch-ToaB', enabled: true, vlan: 20, speed: '10Gbps' },
          { port: 'SFP0/2 (Quang)', connectedTo: 'Switch-ToaC', enabled: true, vlan: 20, speed: '10Gbps' },
        ],
      },
      {
        id: 'swB',
        label: 'Switch-ToaB',
        kind: 'switch',
        modelName: 'Switch PoE Tòa B (Dãy 18 Phòng học)',
        roleForKids: 'Nhận cáp quang từ Tòa A, cấp LAN & điện PoE cho Wi-Fi và SmartTV lớp học.',
        x: 130,
        y: 295,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.20.2',
        subnet: '255.255.252.0',
        gateway: '10.10.20.1',
        dns: '1.1.1.1',
        vlanId: 20,
        ports: [
          { port: 'SFP0/1', connectedTo: 'Core-L3-ToaA', enabled: true, vlan: 20, speed: '10Gbps' },
          { port: 'Fa0/1 (PoE)', connectedTo: 'AP-LopHoc', enabled: true, vlan: 20, poeOn: true, speed: '1Gbps' },
        ],
      },
      {
        id: 'swC',
        label: 'Switch-ToaC',
        kind: 'switch',
        modelName: 'Switch Tòa C (Phòng Tin học & Camera)',
        roleForKids: 'Chia cổng cho 2 phòng máy Tin học và đầu ghi Camera an ninh.',
        x: 475,
        y: 295,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.20.3',
        subnet: '255.255.252.0',
        gateway: '10.10.20.1',
        dns: '1.1.1.1',
        vlanId: 20,
        ports: [
          { port: 'SFP0/1', connectedTo: 'Core-L3-ToaA', enabled: true, vlan: 20, speed: '10Gbps' },
          { port: 'Fa0/12', connectedTo: 'PC-TinHoc', enabled: true, vlan: 20, speed: '1Gbps' },
        ],
      },
      {
        id: 'gv',
        label: 'Server-Diem',
        kind: 'server',
        modelName: 'Máy chủ Sổ Điểm & Kế toán (VLAN 10)',
        roleForKids: 'Chứa bảng điểm & dữ liệu bảo mật, được cô lập khỏi VLAN 20 Học sinh.',
        x: 490,
        y: 145,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.10.10',
        subnet: '255.255.255.0',
        gateway: '10.10.10.1',
        dns: '1.1.1.1',
        vlanId: 10,
      },
      {
        id: 'pc1',
        label: 'PC-TinHoc',
        kind: 'pc',
        modelName: 'Máy Học sinh Tòa C (VLAN 20)',
        roleForKids: 'Máy thực hành học sinh; ra Internet tốt nhưng bị chặn không ping sang VLAN 10 Giáo viên.',
        x: 475,
        y: 380,
        powerOn: true,
        ipMode: 'dhcp',
        ip: '10.10.20.55',
        subnet: '255.255.252.0',
        gateway: '10.10.20.1',
        dns: '1.1.1.1',
        vlanId: 20,
      },
      {
        id: 'ap',
        label: 'AP-LopHoc',
        kind: 'ap',
        modelName: 'Access Point Hành lang Tòa B',
        roleForKids: 'Phát Wi-Fi phục vụ học tập trên lớp (VLAN 20).',
        x: 130,
        y: 380,
        powerOn: true,
        ipMode: 'static',
        ip: '10.10.20.5',
        subnet: '255.255.252.0',
        gateway: '10.10.20.1',
        dns: '1.1.1.1',
        vlanId: 20,
        ssid: 'TruongHoc-HocSinh',
        wifiBand: '5GHz + Wi-Fi 6',
        guestIsolation: true,
      },
    ];
  }

  if (scenarioId === 'office-building') {
    return [
      {
        id: 'isp',
        label: 'Dual-ISP-Wan',
        kind: 'cloud',
        modelName: '2 Đường Cáp quang Doanh nghiệp (Leased Line)',
        roleForKids: 'Cung cấp IP Public cố định cho Web/ERP công ty & đường dự phòng khi đứt cáp.',
        x: 95,
        y: 70,
        powerOn: true,
        ipMode: 'static',
        ip: '118.69.10.1',
        subnet: '255.255.255.0',
        gateway: '—',
        dns: '1.1.1.1',
        vlanId: 1,
      },
      {
        id: 'rtr',
        label: 'NGFW-Firewall',
        kind: 'router',
        modelName: 'Tường lửa NGFW Doanh nghiệp (DMZ + VPN)',
        roleForKids: 'Bảo vệ máy chủ vùng DMZ tách biệt hoàn toàn với 5 tầng nhân viên.',
        x: 280,
        y: 70,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.0.1',
        subnet: '255.255.0.0',
        gateway: '118.69.10.1',
        dns: '1.1.1.1',
        vlanId: 1,
        dhcpEnabled: true,
        dhcpStart: '172.16.3.20',
        dhcpEnd: '172.16.5.200',
        firewallEnabled: true,
      },
      {
        id: 'dmz',
        label: 'DMZ-WebERP',
        kind: 'server',
        modelName: 'Web & ERP Server (Tầng Hầm — DMZ)',
        roleForKids: 'Đặt ở vùng trung lập DMZ để khách hàng bên ngoài truy cập an toàn.',
        x: 475,
        y: 70,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.99.10',
        subnet: '255.255.255.0',
        gateway: '172.16.99.1',
        dns: '1.1.1.1',
        vlanId: 99,
      },
      {
        id: 'core',
        label: 'Core-TangHam',
        kind: 'switch',
        modelName: 'Core Switch Backbone 10Gbps (Tầng Hầm)',
        roleForKids: 'Đẩy cáp quang trục đứng xuyên hộp kỹ thuật lên Switch PoE từng tầng 1–5.',
        x: 280,
        y: 185,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.0.2',
        subnet: '255.255.0.0',
        gateway: '172.16.0.1',
        dns: '1.1.1.1',
        vlanId: 1,
        ports: [
          { port: 'Te0/1', connectedTo: 'NGFW-Firewall', enabled: true, vlan: 1, speed: '10Gbps' },
          { port: 'SFP0/3', connectedTo: 'SwitchPoE-T3', enabled: true, vlan: 30, speed: '10Gbps' },
          { port: 'SFP0/5', connectedTo: 'SwitchPoE-T5', enabled: true, vlan: 50, speed: '10Gbps' },
        ],
      },
      {
        id: 'sw2',
        label: 'SwitchPoE-T3',
        kind: 'switch',
        modelName: 'Access Switch PoE Tầng 3 (Kế toán)',
        roleForKids: 'Tủ kỹ thuật tầng 3 chia mạng cho máy kế toán.',
        x: 150,
        y: 300,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.3.2',
        subnet: '255.255.255.0',
        gateway: '172.16.3.1',
        dns: '1.1.1.1',
        vlanId: 30,
        ports: [
          { port: 'SFP0/1', connectedTo: 'Core-TangHam', enabled: true, vlan: 30, speed: '10Gbps' },
          { port: 'Fa0/8', connectedTo: 'Laptop-KeToan', enabled: true, vlan: 30, speed: '1Gbps' },
        ],
      },
      {
        id: 'sw5',
        label: 'SwitchPoE-T5',
        kind: 'switch',
        modelName: 'Access Switch PoE Tầng 5 (Giám đốc & Họp)',
        roleForKids: 'Cấp LAN & điện PoE lên trần cho Wi-Fi Roaming tầng 5.',
        x: 430,
        y: 300,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.5.2',
        subnet: '255.255.255.0',
        gateway: '172.16.5.1',
        dns: '1.1.1.1',
        vlanId: 50,
        ports: [
          { port: 'SFP0/1', connectedTo: 'Core-TangHam', enabled: true, vlan: 50, speed: '10Gbps' },
          { port: 'PoE0/2', connectedTo: 'AP-Roaming5', enabled: true, vlan: 50, poeOn: true, speed: '1Gbps' },
        ],
      },
      {
        id: 'ap',
        label: 'AP-Roaming5',
        kind: 'ap',
        modelName: 'Wi-Fi 6 Controller Roaming Tầng 5',
        roleForKids: 'Phát 1 tên Wi-Fi duy nhất chung toàn tòa nhà giúp đi thang máy không rớt họp.',
        x: 430,
        y: 385,
        powerOn: true,
        ipMode: 'static',
        ip: '172.16.5.5',
        subnet: '255.255.255.0',
        gateway: '172.16.5.1',
        dns: '1.1.1.1',
        vlanId: 50,
        ssid: 'Corp-Office-5G',
        wifiBand: '5GHz + Wi-Fi 6',
        roaming80211r: true,
      },
      {
        id: 'pc1',
        label: 'Laptop-KeToan',
        kind: 'pc',
        modelName: 'Laptop Kế toán Tầng 3 (VLAN 30)',
        roleForKids: 'Nằm trong Subnet riêng của phòng Kế toán.',
        x: 150,
        y: 385,
        powerOn: true,
        ipMode: 'dhcp',
        ip: '172.16.3.42',
        subnet: '255.255.255.0',
        gateway: '172.16.3.1',
        dns: '1.1.1.1',
        vlanId: 30,
      },
    ];
  }

  // Scenario 4: cafe-library
  return [
    {
      id: 'isp',
      label: 'FTTH-ISP',
      kind: 'cloud',
      modelName: 'Cáp quang Doanh nghiệp Quán Café / Thư viện',
      roleForKids: 'Đường truyền tốc độ cao phục vụ hàng chục khách và quầy thanh toán.',
      x: 100,
      y: 75,
      powerOn: true,
      ipMode: 'static',
      ip: '113.161.5.1',
      subnet: '255.255.255.0',
      gateway: '—',
      dns: '1.1.1.1',
      vlanId: 1,
    },
    {
      id: 'rtr',
      label: 'Router-QoS',
      kind: 'router',
      modelName: 'Router QoS (Giới hạn băng thông + Guest VLAN)',
      roleForKids: 'Chia đều tốc độ để 1 khách tải phim không làm lag cả quán, ưu tiên máy quẹt thẻ POS.',
      x: 290,
      y: 75,
      powerOn: true,
      ipMode: 'static',
      ip: '192.168.1.1',
      subnet: '255.255.255.0',
      gateway: '113.161.5.1',
      dns: '1.1.1.1',
      vlanId: 1,
      dhcpEnabled: true,
      dhcpStart: '192.168.50.10',
      dhcpEnd: '192.168.50.200',
      qosLimitMbps: 15,
      firewallEnabled: true,
    },
    {
      id: 'sw',
      label: 'Switch-PoE',
      kind: 'switch',
      modelName: 'Switch 8 Port PoE (Quầy Thu ngân)',
      roleForKids: 'Cắm dây cứng cho máy tính tiền + máy in hóa đơn và đẩy nguồn PoE lên 2 Wi-Fi trần.',
      x: 290,
      y: 205,
      powerOn: true,
      ipMode: 'static',
      ip: '192.168.1.2',
      subnet: '255.255.255.0',
      gateway: '192.168.1.1',
      dns: '1.1.1.1',
      vlanId: 10,
      ports: [
        { port: 'Gi0/1', connectedTo: 'Router-QoS', enabled: true, vlan: 10, speed: '1Gbps' },
        { port: 'Fa0/1', connectedTo: 'May-POS-Quay', enabled: true, vlan: 10, speed: '1Gbps' },
        { port: 'Fa0/2', connectedTo: 'Printer-Bill', enabled: true, vlan: 10, speed: '100Mbps' },
        { port: 'PoE0/5', connectedTo: 'AP-Khach-1', enabled: true, vlan: 50, poeOn: true, speed: '1Gbps' },
      ],
    },
    {
      id: 'pos',
      label: 'May-POS-Quay',
      kind: 'server',
      modelName: 'Máy tính tiền POS (Cắm dây cố định VLAN 10)',
      roleForKids: 'Phải dùng IP tĩnh (.10) và tách khỏi mạng Wi-Fi khách để không ai dò quét được.',
      x: 115,
      y: 325,
      powerOn: true,
      ipMode: 'static',
      ip: '192.168.1.10',
      subnet: '255.255.255.0',
      gateway: '192.168.1.1',
      dns: '1.1.1.1',
      vlanId: 10,
    },
    {
      id: 'prt',
      label: 'Printer-Bill',
      kind: 'printer',
      modelName: 'Máy in Hóa đơn Nhiệt (Mạng LAN)',
      roleForKids: 'Nhận lệnh in hóa đơn ngay tức thì từ máy POS qua IP tĩnh .11.',
      x: 225,
      y: 350,
      powerOn: true,
      ipMode: 'static',
      ip: '192.168.1.11',
      subnet: '255.255.255.0',
      gateway: '192.168.1.1',
      dns: '1.1.1.1',
      vlanId: 10,
    },
    {
      id: 'ap',
      label: 'AP-Khach-1',
      kind: 'ap',
      modelName: 'Access Point Ốp trần Guest Isolation',
      roleForKids: 'Phát Wi-Fi miễn phí cho khách nhưng bật "Cô lập" để máy khách không nhìn thấy máy POS.',
      x: 455,
      y: 205,
      powerOn: true,
      ipMode: 'static',
      ip: '192.168.50.2',
      subnet: '255.255.255.0',
      gateway: '192.168.50.1',
      dns: '1.1.1.1',
      vlanId: 50,
      ssid: 'ThuVien-FreeWiFi',
      wifiBand: '5GHz + Wi-Fi 6',
      guestIsolation: true,
    },
    {
      id: 'pc1',
      label: 'Laptop-Khach',
      kind: 'pc',
      modelName: 'Laptop Khách / Bạn đọc (Guest VLAN 50)',
      roleForKids: 'Thiết bị của khách — lướt web mượt nhưng bị cô lập khỏi quầy thu ngân.',
      x: 455,
      y: 340,
      powerOn: true,
      ipMode: 'dhcp',
      ip: '192.168.50.88',
      subnet: '255.255.255.0',
      gateway: '192.168.50.1',
      dns: '1.1.1.1',
      vlanId: 50,
    },
  ];
}

export function validateDeviceConnection(
  device: VirtualDeviceConfig,
  allDevices: VirtualDeviceConfig[],
): DeviceDiagnostic {
  const issues: string[] = [];

  if (!device.powerOn) {
    issues.push('Thiết bị đang TẮT nguồn điện (Power OFF) — không thể truyền dữ liệu.');
  }

  if (device.kind !== 'cloud') {
    if (!isValidIpv4(device.ip)) {
      issues.push(`Địa chỉ IP "${device.ip}" không đúng định dạng 4 nhóm số (VD: 192.168.10.21).`);
    }

    // Check duplicate IP across other devices
    const dup = allDevices.find(
      (d) => d.id !== device.id && d.kind !== 'cloud' && d.ip.trim() === device.ip.trim(),
    );
    if (dup) {
      issues.push(`Xung đột IP (IP Conflict)! Trùng địa chỉ ${device.ip} với thiết bị "${dup.label}".`);
    }
  }

  // Check router power/DHCP
  const router = allDevices.find((d) => d.kind === 'router');
  if (router && !router.powerOn && device.id !== router.id && device.kind !== 'cloud') {
    issues.push(`Router trung tâm (${router.label}) đang tắt nguồn nên không ra được Internet.`);
  }
  if (device.ipMode === 'dhcp' && router && router.dhcpEnabled === false) {
    issues.push(`Máy đang chọn "Nhận IP tự động (DHCP)" nhưng ${router.label} đang TẮT dịch vụ DHCP!`);
  }

  // Check if any switch port pointing to this device is disabled or PoE is off for an AP
  for (const sw of allDevices.filter((d) => d.kind === 'switch')) {
    if (!sw.powerOn) {
      if (device.kind === 'pc' || device.kind === 'server' || device.kind === 'printer' || device.kind === 'ap') {
        issues.push(`Switch "${sw.label}" đang TẮT nguồn — mất kết nối toàn bộ cổng.`);
      }
      continue;
    }
    const portEntry = sw.ports?.find((p) => p.connectedTo === device.label);
    if (portEntry) {
      if (!portEntry.enabled) {
        issues.push(`Cổng ${portEntry.port} trên ${sw.label} đang bị TẮT (Shutdown).`);
      }
      if (device.kind === 'ap' && portEntry.poeOn === false) {
        issues.push(`Cổng ${portEntry.port} trên ${sw.label} đã tắt nguồn PoE — Access Point không có điện!`);
      }
    }
  }

  // Check subnet match against gateway for static Lab room devices
  if (device.kind === 'pc' || device.kind === 'server' || device.kind === 'printer') {
    const gw = device.gateway.trim();
    if (isValidIpv4(device.ip) && isValidIpv4(gw)) {
      if (device.subnet === '255.255.255.0' && getSubnetPrefix3(device.ip) !== getSubnetPrefix3(gw)) {
        issues.push(
          `Sai lớp mạng! IP ${device.ip} không nằm cùng mạng ${getSubnetPrefix3(gw)}.x với Gateway ${gw}.`,
        );
      }
    }
  }

  if (issues.length === 0) {
    return {
      ok: true,
      statusLabel: 'Hoạt động ổn định (Online)',
      issues: [],
      kidTip: device.roleForKids,
    };
  }

  return {
    ok: false,
    statusLabel: 'Đang gặp lỗi cấu hình',
    issues,
    kidTip: device.roleForKids,
  };
}

export function runVirtualCli(
  device: VirtualDeviceConfig,
  rawCmd: string,
  allDevices: VirtualDeviceConfig[],
  topologyValid: boolean,
): string[] {
  const cmd = rawCmd.trim();
  const lower = cmd.toLowerCase();
  const diag = validateDeviceConnection(device, allDevices);

  if (!device.powerOn) {
    return ['[Thiết bị đang TẮT nguồn — Bật công tắc Power trước khi chạy lệnh]'];
  }

  if (lower === 'help' || lower === '?') {
    return [
      'Các lệnh hỗ trợ:',
      '  ipconfig              -> Xem địa chỉ IP, Subnet Mask, Gateway',
      '  ping <IP>             -> Kiểm tra kết nối tới thiết bị/Router/DNS',
      '  tracert <IP>          -> Dò từng chặng đường đi của gói tin',
      '  show ip interface     -> Xem cổng mạng (trên Router/Switch)',
    ];
  }

  if (lower === 'ipconfig' || lower === 'ipconfig /all') {
    return [
      `Ethernet adapter ${device.label}:`,
      `   DHCP Enabled . . . . . . . . . : ${device.ipMode === 'dhcp' ? 'Yes' : 'No (Static IP)'}`,
      `   IPv4 Address . . . . . . . . . : ${device.ip}`,
      `   Subnet Mask  . . . . . . . . . : ${device.subnet}`,
      `   Default Gateway  . . . . . . . : ${device.gateway}`,
      `   DNS Servers  . . . . . . . . . : ${device.dns}`,
      `   VLAN ID  . . . . . . . . . . . : ${device.vlanId}`,
    ];
  }

  if (lower.startsWith('show')) {
    if (device.kind === 'switch' && device.ports) {
      return [
        `Port           Connected To       Status   VLAN   Speed`,
        ...device.ports.map(
          (p) =>
            `${p.port.padEnd(15)}${p.connectedTo.padEnd(19)}${(p.enabled ? 'up' : 'down').padEnd(9)}${String(
              p.vlan,
            ).padEnd(7)}${p.speed}`,
        ),
      ];
    }
    return [
      `Interface        IP-Address       OK? Method Status`,
      `GigabitEth0/0    ${device.ip.padEnd(17)}YES manual up`,
      `Gateway          ${device.gateway.padEnd(17)}YES static ${diag.ok ? 'up' : 'down'}`,
    ];
  }

  if (lower.startsWith('tracert ') || lower.startsWith('traceroute ')) {
    const target = cmd.split(/\s+/)[1] || '1.1.1.1';
    if (!diag.ok || !topologyValid) {
      return [
        `Tracing route to ${target}...`,
        `  1    *        *        *     Request timed out (${diag.issues[0] || 'Lỗi hạ tầng mạng/cáp'})`,
      ];
    }
    return [
      `Tracing route to ${target} over a maximum of 30 hops:`,
      `  1     1 ms     1 ms     1 ms  ${device.gateway}`,
      `  2     4 ms     4 ms     5 ms  203.113.131.1 (ISP)`,
      `  3    12 ms    11 ms    12 ms  ${target}`,
      `Trace complete.`,
    ];
  }

  if (lower.startsWith('ping')) {
    const target = cmd.split(/\s+/)[1] || device.gateway || '192.168.10.1';
    if (!diag.ok) {
      return [
        `Pinging ${target} with 32 bytes of data:`,
        `Request timed out.`,
        `Lỗi từ ${device.label}: ${diag.issues[0]}`,
      ];
    }
    const targetDev = allDevices.find((d) => d.ip === target);
    if (targetDev && !targetDev.powerOn) {
      return [
        `Pinging ${target} with 32 bytes of data:`,
        `Request timed out. (Thiết bị đích "${targetDev.label}" đang TẮT nguồn!)`,
      ];
    }
    if (!topologyValid) {
      return [
        `Pinging ${target} with 32 bytes of data:`,
        `Request timed out. (Hạ tầng cáp/Router tổng vẫn chưa đạt chuẩn — thử kiểm tra lại ở bước thiết kế!)`,
      ];
    }
    return [
      `Pinging ${target} with 32 bytes of data:`,
      `Reply from ${target}: bytes=32 time=2ms TTL=128`,
      `Reply from ${target}: bytes=32 time=1ms TTL=128`,
      `Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)`,
    ];
  }

  return [`Không nhận diện lệnh "${cmd}". Gõ "help" để xem các lệnh mẫu.`];
}
