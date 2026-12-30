export interface SubnetResult {
  valid: boolean;
  error?: string;
  ip: string;
  prefix: number;
  networkAddress: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipBinary: string;
  maskBinary: string;
  ipClass: string;
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function intToBinary(num: number): string {
  return [
    ((num >>> 24) & 255).toString(2).padStart(8, '0'),
    ((num >>> 16) & 255).toString(2).padStart(8, '0'),
    ((num >>> 8) & 255).toString(2).padStart(8, '0'),
    (num & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

export function calculateSubnetCidr(input: string): SubnetResult {
  const empty: SubnetResult = {
    valid: false,
    ip: '',
    prefix: 24,
    networkAddress: '',
    broadcastAddress: '',
    subnetMask: '',
    wildcardMask: '',
    firstHost: '',
    lastHost: '',
    totalAddresses: 0,
    usableHosts: 0,
    ipBinary: '',
    maskBinary: '',
    ipClass: '',
  };

  const parts = String(input || '').trim().split('/');
  if (parts.length !== 2) {
    return { ...empty, error: 'Định dạng đúng phải là IPv4/CIDR (ví dụ: 192.168.1.0/24).' };
  }

  const octets = parts[0].split('.').map((x) => Number(x));
  const prefix = Number(parts[1]);
  if (
    octets.length !== 4 ||
    octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255) ||
    parts[0].split('.').some((s) => s.trim() === '')
  ) {
    return { ...empty, error: 'Địa chỉ IPv4 phải gồm 4 số từ 0 đến 255.' };
  }
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { ...empty, error: 'Prefix CIDR phải là số nguyên từ 0 đến 32.' };
  }

  const ipInt =
    (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  const totalAddresses = Math.pow(2, 32 - prefix);
  let usableHosts = Math.max(0, totalAddresses - 2);
  let firstHost = intToIp((networkInt + 1) >>> 0);
  let lastHost = intToIp((broadcastInt - 1) >>> 0);

  if (prefix === 32) {
    usableHosts = 1;
    firstHost = intToIp(networkInt);
    lastHost = intToIp(networkInt);
  } else if (prefix === 31) {
    usableHosts = 2;
    firstHost = intToIp(networkInt);
    lastHost = intToIp(broadcastInt);
  }

  const firstOctet = octets[0];
  const ipClass =
    firstOctet < 128 ? 'Lớp A (Private nếu 10.x.x.x)' :
    firstOctet < 192 ? 'Lớp B (Private nếu 172.16–31.x.x)' :
    firstOctet < 224 ? 'Lớp C (Private nếu 192.168.x.x)' : 'Lớp D / E (Multicast / Reserved)';

  return {
    valid: true,
    ip: octets.join('.'),
    prefix,
    networkAddress: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    subnetMask: intToIp(maskInt),
    wildcardMask: intToIp(wildcardInt),
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
    ipBinary: intToBinary(ipInt),
    maskBinary: intToBinary(maskInt),
    ipClass,
  };
}
