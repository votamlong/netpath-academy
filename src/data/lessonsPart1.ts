import type { Lesson } from '../types/curriculum';

export const LESSONS_PART_1: Lesson[] = [
  // ==================== CẤP ĐỘ 1: THCS (LỚP 6 – 9) ====================
  {
    id: 'thcs-1-internet-la-gi',
    levelId: 'thcs',
    order: 1,
    title: 'Internet là gì & Cách một tin nhắn bay qua thế giới',
    durationMinutes: 12,
    xpReward: 60,
    summary: 'Khám phá mạng máy tính toàn cầu và cách mỗi dòng tin nhắn hoặc hình ảnh được chia thành các "gói tin" (Packets) nhỏ để truyền đi.',
    keyTakeaways: [
      'Internet là mạng lưới hàng tỷ máy tính và điện thoại kết nối với nhau trên toàn thế giới.',
      'Dữ liệu (tin nhắn, video, ảnh) được cắt thành từng Gói tin (Packet) giống như những bưu kiện nhỏ.',
      'Router đóng vai trò "chú bưu tá thông minh" chỉ đường cho gói tin đi tới đúng người nhận.',
    ],
    sections: [
      {
        heading: '1. Internet không phải là "đám mây" vô hình',
        body: 'Nhiều bạn nghĩ Internet bay hoàn toàn trên trời, nhưng thực ra hơn 95% dữ liệu Internet toàn cầu đi qua hệ thống dây cáp quang khổng lồ nằm dưới đáy đại dương và dọc các tuyến phố, chỉ đoạn ngắn từ cục Wi-Fi tới điện thoại của bạn là sóng không dây.',
        analogy: 'Hãy tưởng tượng Internet giống như hệ thống đường bộ & đường hàng không nối liền các thành phố, còn máy tính của bạn chính là một ngôi nhà trong thành phố đó.',
      },
      {
        heading: '2. Gói tin (Packet) hoạt động ra sao?',
        body: 'Khi bạn gửi một bức ảnh 5MB cho bạn thân trên Zalo, máy tính không gửi nguyên cục 5MB một lúc (vì rất dễ tắc đường). Thay vào đó, dữ liệu được xé nhỏ thành hàng nghìn "Gói tin" (Packet), trên mỗi gói đều dán nhãn: Địa chỉ người gửi, Địa chỉ người nhận và Số thứ tự mảnh ghép.',
        bullets: [
          'Mỗi gói tin nặng vài trăm đến ~1.500 byte.',
          'Nếu một tuyến đường bị kẹt, Router tự đẩy gói tin đi đường vòng khác.',
          'Máy người nhận sẽ gom đủ các mảnh và ráp lại thành bức ảnh hoàn chỉnh theo đúng số thứ tự.',
        ],
      },
    ],
    realWorldExample: 'Khi bạn mở YouTube xem video 4K, máy chủ Google cắt video thành hàng trăm nghìn gói tin liên tiếp, đi qua cáp quang biển AAG/APG về trạm nhà mạng Viettel/VNPT/FPT rồi qua Router Wi-Fi nhà bạn chỉ trong tích tắc.',
    interactiveLab: 'packet-journey',
    quizzes: [
      {
        id: 'thcs-1-q1',
        question: 'Tại sao dữ liệu lớn (ảnh, video) lại được chia nhỏ thành nhiều Gói tin (Packet) trước khi gửi qua Internet?',
        options: [
          'Để tránh làm nghẽn đường truyền chung và dễ gửi lại đúng phần bị rơi thay vì gửi lại từ đầu',
          'Vì dây cáp quang chỉ cho phép đi qua 1 bức ảnh mỗi ngày',
          'Để xóa bớt màu sắc cho ảnh nhẹ hơn',
          'Vì máy tính không lưu được tệp lớn hơn 1 KB',
        ],
        correctIndex: 0,
        explanation: 'Chia nhỏ thành gói tin giúp nhiều người dùng chia sẻ chung đường truyền mượt mà, và nếu mất 1 gói thì chỉ cần gửi lại đúng gói đó.',
      },
      {
        id: 'thcs-1-q2',
        question: 'Phần lớn lưu lượng Internet kết nối giữa các châu lục đi qua phương tiện nào?',
        options: ['Hoàn toàn bằng Bluetooth', 'Hệ thống cáp quang dưới đáy biển và đất liền', 'Sóng hồng ngoại điều khiển TV', 'Thẻ nhớ gắn vào vệ tinh'],
        correctIndex: 1,
        explanation: 'Cáp quang biển truyền tín hiệu ánh sáng với tốc độ cực cao và độ trễ thấp hơn nhiều so với vệ tinh.',
      },
      {
        id: 'thcs-1-q3',
        question: 'Trên mỗi gói tin (Packet) bắt buộc phải có thông tin gì để Router dẫn đường?',
        options: ['Tên bài hát đang nghe', 'Địa chỉ người gửi, địa chỉ người nhận và số thứ tự mảnh', 'Mật khẩu Wi-Fi nhà hàng xóm', 'Chiều cao màn hình'],
        correctIndex: 1,
        explanation: 'Giống như phong bì thư, gói tin cần địa chỉ nguồn/đích và số thứ tự để ghép lại chính xác.',
      },
    ],
  },
  {
    id: 'thcs-2-ip-ten-mien',
    levelId: 'thcs',
    order: 2,
    title: 'Địa chỉ IP (Số nhà) & Tên miền (Tên đường dễ nhớ)',
    durationMinutes: 14,
    xpReward: 70,
    summary: 'Hiểu mối quan hệ giữa địa chỉ IP khó nhớ và Tên miền quen thuộc như google.com thông qua "cuốn danh bạ DNS".',
    keyTakeaways: [
      'Địa chỉ IP (ví dụ 142.250.190.78) giống như Số nhà duy nhất giúp mạng xác định chính xác từng thiết bị.',
      'Tên miền (ví dụ youtube.com, vnexpress.net) giúp con người dễ nhớ thay vì phải thuộc hàng loạt con số.',
      'Hệ thống DNS đóng vai trò cuốn Danh bạ tự động tra tên miền → ra địa chỉ IP.',
    ],
    sections: [
      {
        heading: '1. IP = Số nhà, Tên miền = Tên quán quen',
        body: 'Máy tính chỉ hiểu các con số nhị phân, nên mỗi thiết bị nối mạng được cấp một dãy số gọi là Địa chỉ IPv4 gồm 4 nhóm số từ 0 đến 255 ngăn cách bởi dấu chấm (ví dụ: 192.168.1.10). Nhưng con người rất khó nhớ các dãy số, nên chúng ta đặt ra Tên miền (Domain Name).',
        analogy: 'Thay vì nhớ tọa độ "142.250.199.14", bạn chỉ cần gõ "google.com" — giống như bảo tài xế "tới Nhà hát Lớn Hà Nội" thay vì đọc vĩ độ/kinh độ GPS.',
      },
      {
        heading: '2. DNS — Cuốn danh bạ điện thoại khổng lồ',
        body: 'Mỗi lần bạn gõ "netpath.vn" vào trình duyệt, máy tính âm thầm hỏi máy chủ DNS (Domain Name System): "Ê DNS ơi, số nhà IP của netpath.vn là bao nhiêu?". DNS trả lời ngay trong vài mili-giây để trình duyệt kết nối tới đúng máy chủ.',
        bullets: [
          'IPv4 phổ biến có dạng a.b.c.d (tối đa ~4,3 tỷ địa chỉ).',
          'IPv6 mới dài hơn (dạng hex) đủ cấp cho hàng tỷ tỷ thiết bị IoT tương lai.',
          'DNS phổ biến miễn phí: 8.8.8.8 (Google) hoặc 1.1.1.1 (Cloudflare).',
        ],
      },
    ],
    realWorldExample: 'Nếu bạn đánh sai tên trang web, DNS báo "Không tìm thấy địa chỉ IP của tên miền này" (DNS_PROBE_FINISHED_NXDOMAIN).',
    codeExamples: [
      {
        language: 'python',
        label: 'Python',
        filename: 'tra_cuu_ip.py',
        code: `import socket

ten_mien = "google.com"
dia_chi_ip = socket.gethostbyname(ten_mien)
print(f"Tên miền {ten_mien} có số nhà IP là: {dia_chi_ip}")`,
        lineNotes: [
          { lines: '1', explanation: 'Nạp thư viện mạng socket có sẵn trong Python.' },
          { lines: '3-4', explanation: 'Nhờ DNS của máy tính tra cứu tên miền "google.com" sang địa chỉ IPv4.' },
          { lines: '5', explanation: 'In ra màn hình kết quả dạng dễ đọc.' },
        ],
      },
      {
        language: 'javascript',
        label: 'JS / Node.js',
        filename: 'tra_cuu_ip.mjs',
        code: `import dns from 'node:dns/promises';

const domain = 'google.com';
const { address } = await dns.lookup(domain);
console.log(\`Tên miền \${domain} có IP là: \${address}\`);`,
        lineNotes: [
          { lines: '1', explanation: 'Sử dụng mô-đun dns tích hợp sẵn của Node.js.' },
          { lines: '4', explanation: 'Gọi hàm lookup bất đồng bộ để hỏi DNS địa chỉ IP.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go',
        filename: 'tra_cuu_ip.go',
        code: `package main
import (
  "fmt"
  "net"
)
func main() {
  ips, _ := net.LookupIP("google.com")
  fmt.Println("IP đầu tiên:", ips[0])
}`,
        lineNotes: [
          { lines: '4', explanation: 'Dùng gói chuẩn net của ngôn ngữ Go.' },
          { lines: '7', explanation: 'LookupIP trả về danh sách các địa chỉ IP tương ứng tên miền.' },
        ],
      },
    ],
    interactiveLab: 'packet-journey',
    quizzes: [
      {
        id: 'thcs-2-q1',
        question: 'Địa chỉ nào sau đây là một địa chỉ IPv4 hợp lệ?',
        options: ['192.168.1.25', '300.12.5.1', 'google.com.vn', '192.168.1'],
        correctIndex: 0,
        explanation: 'IPv4 gồm 4 số nguyên từ 0 đến 255 cách nhau bằng dấu chấm; số 300 vượt quá 255 nên không hợp lệ.',
      },
      {
        id: 'thcs-2-q2',
        question: 'Hệ thống nào làm nhiệm vụ dịch Tên miền (ví dụ youtube.com) thành Địa chỉ IP?',
        options: ['HTML', 'DNS (Domain Name System)', 'USB', 'Wi-Fi'],
        correctIndex: 1,
        explanation: 'DNS giống như danh bạ Internet tự động chuyển tên miền thân thiện thành địa chỉ IP số.',
      },
      {
        id: 'thcs-2-q3',
        question: '8.8.8.8 và 1.1.1.1 là địa chỉ IP nổi tiếng của dịch vụ gì?',
        options: ['Mạng xã hội', 'Máy chủ phân giải tên miền DNS công cộng', 'Trang tải nhạc', 'Ổ cứng trực tuyến'],
        correctIndex: 1,
        explanation: '8.8.8.8 thuộc Google Public DNS và 1.1.1.1 thuộc Cloudflare DNS.',
      },
    ],
  },
  {
    id: 'thcs-3-lan-wifi-thiet-bi',
    levelId: 'thcs',
    order: 3,
    title: 'Mạng LAN, Wi-Fi & Ghép nối Thiết bị mạng trong nhà',
    durationMinutes: 15,
    xpReward: 80,
    summary: 'Phân biệt mạng nội bộ LAN với Internet WAN, hiểu rõ vai trò Modem, Router, Switch và chơi Mini-game ghép nối thiết bị.',
    keyTakeaways: [
      'Mạng LAN (Local Area Network) là mạng cục bộ trong phạm vi hẹp như phòng tin học trường hoặc gia đình.',
      'Switch nối nhiều máy tính bằng dây cáp LAN trong cùng phòng; Router định tuyến ra Internet; Modem chuyển đổi tín hiệu quang/điện thoại.',
      'Wi-Fi (Access Point) giúp điện thoại, laptop kết nối vào mạng LAN mà không cần cắm dây.',
    ],
    sections: [
      {
        heading: '1. LAN vs WAN: Khác nhau ở phạm vi',
        body: '30 máy tính ở phòng Tin học trường bạn nối chung dây mạng để chơi trò chơi nội bộ hoặc chia sẻ máy in mà không cần ra Internet — đó là mạng LAN. Khi nối mạng LAN đó thông qua nhà mạng ra khắp thế giới, ta đi qua mạng diện rộng WAN (Internet).',
      },
      {
        heading: '2. Bộ 4 thiết bị quen thuộc',
        bullets: [
          'Modem: "Phiên dịch viên" dịch tín hiệu ánh sáng cáp quang từ nhà mạng sang tín hiệu số cho mạng gia đình.',
          'Router: "Cảnh sát giao thông" chia địa chỉ IP nội bộ (192.168.1.x) và chỉ đường gói tin đi đúng hướng.',
          'Switch: "Ổ cắm chia cổng mạng" nối nhiều máy tính bàn trong cùng phòng LAN.',
          'Access Point (Wi-Fi): Phát sóng không dây cho điện thoại, máy tính bảng.',
        ],
      },
    ],
    realWorldExample: 'Cục Wi-Fi nhà bạn thực ra là thiết bị "3 trong 1" tích hợp sẵn Modem quang + Router + bộ phát Wi-Fi trong một chiếc hộp nhỏ!',
    interactiveLab: 'device-match',
    quizzes: [
      {
        id: 'thcs-3-q1',
        question: 'Trong phòng Tin học có 30 máy tính bàn kết nối với nhau bằng dây cáp mạng để chia sẻ tệp bài tập, thiết bị chia nhiều cổng dây mạng ở giữa thường là gì?',
        options: ['Switch (Bộ chuyển mạch)', 'Chuột không dây', 'Màn hình máy chiếu', 'Loa Bluetooth'],
        correctIndex: 0,
        explanation: 'Switch cung cấp nhiều cổng RJ45 để kết nối các máy tính trong cùng một mạng LAN nội bộ.',
      },
      {
        id: 'thcs-3-q2',
        question: 'Thiết bị nào chịu trách nhiệm chuyển đổi tín hiệu cáp quang từ nhà mạng thành tín hiệu mạng số dùng trong nhà?',
        options: ['Modem', 'USB Flash', 'Máy in', 'Bàn phím'],
        correctIndex: 0,
        explanation: 'Modem (Modulator-Demodulator) điều chế và giải điều chế tín hiệu từ đường truyền nhà mạng.',
      },
      {
        id: 'thcs-3-q3',
        question: 'Mạng LAN thường dùng cho phạm vi nào sau đây?',
        options: ['Một ngôi nhà, một phòng học hoặc một tòa nhà văn phòng', 'Kết nối giữa Mặt Trăng và Trái Đất', 'Toàn bộ hệ thống cáp quang xuyên đại dương', 'Chỉ gồm duy nhất 1 chiếc điện thoại tắt mạng'],
        correctIndex: 0,
        explanation: 'LAN là mạng cục bộ trong phạm vi địa lý nhỏ như gia đình, lớp học, trường học.',
      },
    ],
  },
  {
    id: 'thcs-4-lap-mang-phong-may',
    levelId: 'thcs',
    order: 4,
    title: 'Thực hành: Thiết kế & Lắp mạng cho Phòng Máy Tính (40 máy)',
    durationMinutes: 16,
    xpReward: 95,
    summary: 'Học cách chọn Modem/Router, Switch 48 cổng theo mô hình Hình Sao (Star), đi cáp Cat6 đầu RJ45 và đặt IP cho máy Giáo viên + 40 máy Học sinh.',
    keyTakeaways: [
      'Phòng máy 40 máy dùng sơ đồ Hình Sao (Star): mọi máy đều đi 1 dây Cat6 riêng về Switch trung tâm 48 Port — đứt 1 dây không làm sập cả lớp.',
      'Ưu tiên cáp xoắn đôi Cat6 Gigabit (chuẩn bấm thẳng T568B) thay vì cắm USB Wi-Fi cho dàn máy bàn để không bị nghẽn sóng.',
      'Đặt IP tự động (DHCP) cho 40 máy học sinh, nhưng đặt IP tĩnh cố định (Static IP) cho Máy chủ Giáo viên & Máy in.',
    ],
    sections: [
      {
        heading: '1. Chuỗi thiết bị chuẩn từ Nhà mạng tới 40 máy bàn',
        body: 'Để 40 học sinh mở bài tập và nộp bài mượt mà cùng lúc, phòng máy cần kiến trúc phân tầng rõ ràng thay vì gắn nhiều cục Wi-Fi gia đình nối dây chuyền vào nhau.',
        bullets: [
          'Bước 1 — Modem Quang & Router chịu tải: Nhận đường cáp quang từ nhà mạng (Viettel/VNPT/FPT), thực hiện NAT và cấp phát địa chỉ IP.',
          'Bước 2 — Switch trung tâm 48 Port Gigabit: Đặt gọn trong tủ rack âm tường, cấp 40 cổng dây LAN tốc độ 1000Mbps cho dãy máy học sinh + 1 cổng máy giáo viên + 1 cổng Wi-Fi Access Point.',
          'Bước 3 — Cáp mạng Cat6 chuẩn bấm thẳng T568B: Bấm cả hai đầu giống nhau (Trắng Cam - Cam - Trắng Xanh Lá - Xanh Dương - Trắng Xanh Dương - Xanh Lá - Trắng Nâu - Nâu).',
        ],
        analogy: 'Hãy tưởng tượng Switch 48 Port như bến xe trung tâm 48 làn: mỗi máy tính có làn đường riêng chạy về bến nên không kẹt xe giống như nối dây chuyền.',
      },
      {
        heading: '2. Mẹo đặt IP thông minh cho Phòng Tin học',
        bullets: [
          'Ví dụ dùng mạng 192.168.10.0/24: đặt IP tĩnh 192.168.10.1 cho Router, 192.168.10.10 cho Máy giáo viên, 192.168.10.11 cho Máy in mạng.',
          'Cấu hình DHCP tự cấp từ 192.168.10.20 đến 192.168.10.100 cho toàn bộ máy học sinh — cắm máy mới vào là dùng được ngay, không bao giờ trùng IP.',
        ],
      },
    ],
    realWorldExample: 'Ngay tại phòng thực hành Tin học ở trường của bạn, phía góc phòng thường có một tủ sắt nhỏ chứa 1–2 thanh Switch dài gắn kín các sợi dây màu xanh dương hoặc xám dẫn xuống máng điện từng dãy bàn!',
    interactiveLab: 'topology-builder',
    quizzes: [
      {
        id: 'thcs-4-q1',
        question: 'Để nối mạng ổn định cho 40 máy bàn trong phòng Tin học, phương án bộ chia nào tối ưu nhất?',
        options: [
          'Mua 1 cục Wi-Fi gia đình để 40 máy dùng chung sóng không dây',
          'Dùng 1 Switch trung tâm 48 Port Gigabit đi dây LAN Hình Sao tới từng máy',
          'Nối 6 chiếc Switch 8 cổng theo hàng dọc như toa tàu hỏa',
          'Gắn SIM 4G riêng cho từng máy tính',
        ],
        correctIndex: 1,
        explanation: 'Mô hình Hình Sao với Switch 48 Port Gigabit đảm bảo băng thông độc lập 1000Mbps cho mỗi máy và dễ cô lập khi hỏng dây.',
      },
      {
        id: 'thcs-4-q2',
        question: 'Tại sao Máy chủ Giáo viên và Máy in trong phòng máy nên đặt IP tĩnh (Static IP) thay vì để DHCP ngẫu nhiên?',
        options: [
          'Để địa chỉ IP cố định mãi, học sinh gửi bài hoặc in ấn không bị mất kết nối sau khi cúp điện bật lại',
          'Vì IP tĩnh chạy điện ít hơn DHCP',
          'Vì cáp mạng Cat6 bắt buộc máy in phải dùng IP tĩnh mới sáng đèn',
          'Để máy tính biến thành tên miền .com',
        ],
        correctIndex: 0,
        explanation: 'Nếu máy giáo viên/máy in nhận IP ngẫu nhiên và bị đổi số sau mỗi lần khởi động lại Router, đường dẫn chia sẻ thư mục nộp bài của cả lớp sẽ bị sai.',
      },
      {
        id: 'thcs-4-q3',
        question: 'Chuẩn bấm dây mạng thẳng nối từ Switch đến PC có tên quy ước phổ biến là gì?',
        options: ['Chuẩn VGA', 'Chuẩn T568B trên đầu RJ45', 'Chuẩn HDMI 2.1', 'Chuẩn USB-C'],
        correctIndex: 1,
        explanation: 'Cả hai đầu dây cáp Cat5e/Cat6 bấm giống hệt nhau theo thứ tự màu T568B trên đầu nhựa 8 chân RJ45.',
      },
    ],
  },

  // ==================== CẤP ĐỘ 2: THPT (LỚP 10 – 12) ====================
  {
    id: 'thpt-1-client-server-port',
    levelId: 'thpt',
    order: 4,
    title: 'Mô hình Client – Server, IPv4 & Cổng dịch vụ (Port)',
    durationMinutes: 15,
    xpReward: 85,
    summary: 'Hiểu cơ chế Khách – Chủ (Client–Server) và lý do một máy chủ cần hàng chục nghìn "cánh cửa Port" (80, 443, 22, 3306...).',
    keyTakeaways: [
      'Client là bên chủ động gửi Yêu cầu (Request); Server là bên luôn bật 24/7 chờ lắng nghe và trả Kết quả (Response).',
      'Nếu IP là số nhà chung cư, thì Port (Cổng: 0–65535) là số căn hộ giúp định danh đúng chương trình đang chạy.',
      'Các Port chuẩn nổi tiếng: HTTP (80), HTTPS (443), SSH (22), DNS (53), MySQL (3306).',
    ],
    sections: [
      {
        heading: '1. Client – Server giống như Nhà hàng',
        body: 'Trình duyệt Chrome hoặc App điện thoại đóng vai Thực khách (Client) gọi món bằng HTTP Request. Máy chủ Web (Server) đóng vai Nhà bếp tiếp nhận đơn, nấu dữ liệu từ Database rồi bưng món lên qua HTTP Response.',
      },
      {
        heading: '2. Vì sao cần Port (0 – 65535)?',
        body: 'Một máy chủ công ty có thể vừa chạy Website, vừa chạy Database, vừa gửi Email. Nhờ số Port gắn sau dấu hai chấm (ví dụ 104.18.2.5:443), gói tin biết chính xác mình phải chui vào "cửa" dịch vụ nào.',
        bullets: [
          'Well-known Ports (0 – 1023): 80 (HTTP), 443 (HTTPS), 22 (SSH), 53 (DNS).',
          'Registered Ports (1024 – 49151): 3000/5173 (Dev Node/Vite), 3306 (MySQL), 5432 (PostgreSQL).',
          'Ephemeral Ports (49152 – 65535): Hệ điều hành tự cấp tạm cho mỗi tab trình duyệt.',
        ],
      },
    ],
    realWorldExample: 'Khi bạn chạy web local tại http://localhost:5173, "localhost" chính là IP quay vòng 127.0.0.1 của máy bạn, còn "5173" là cổng (Port) máy chủ Vite đang lắng nghe!',
    interactiveLab: 'packet-journey',
    quizzes: [
      {
        id: 'thpt-1-q1',
        question: 'Trong địa chỉ "http://127.0.0.1:3001", con số "3001" đại diện cho thành phần nào?',
        options: ['Năm sản xuất máy tính', 'Số hiệu Cổng (Port) mà ứng dụng máy chủ đang lắng nghe', 'Tốc độ mạng Mbps', 'Phiên bản trình duyệt'],
        correctIndex: 1,
        explanation: 'Sau dấu hai chấm là số Port (từ 0 đến 65535) xác định tiến trình/dịch vụ cụ thể trên máy chủ.',
      },
      {
        id: 'thpt-1-q2',
        question: 'Cổng (Port) mặc định của giao thức bảo mật HTTPS và HTTP lần lượt là cặp số nào?',
        options: ['80 và 443', '443 và 80', '22 và 21', '53 và 8080'],
        correctIndex: 1,
        explanation: 'HTTPS dùng cổng 443 (có mã hóa TLS), còn HTTP truyền thống không mã hóa dùng cổng 80.',
      },
      {
        id: 'thpt-1-q3',
        question: 'Địa chỉ IP đặc biệt nào luôn trỏ về chính chiếc máy tính hiện tại bạn đang ngồi (Loopback)?',
        options: ['192.168.0.0', '127.0.0.1', '8.8.8.8', '255.255.255.255'],
        correctIndex: 1,
        explanation: '127.0.0.1 (tên gọi localhost) là địa chỉ Loopback quay vòng nội bộ trên chính máy tính.',
      },
    ],
  },
  {
    id: 'thpt-2-http-https-dns',
    levelId: 'thpt',
    order: 5,
    title: 'Giao thức HTTP/HTTPS, Methods & Mã trạng thái (Status Code)',
    durationMinutes: 16,
    xpReward: 90,
    summary: 'Nắm trọn cấu trúc bản tin HTTP Request/Response, sự khác biệt giữa GET/POST/PUT/DELETE, mã lỗi 2xx/4xx/5xx và mã hóa HTTPS.',
    keyTakeaways: [
      'HTTP Request gồm: Method (GET/POST/PUT/DELETE) + URL + Headers + Body.',
      'HTTP Response gồm: Status Code (200 OK, 404 Not Found, 500 Server Error) + Headers + Body.',
      'HTTPS bọc thêm lớp mã hóa TLS/SSL giúp tin tặc nghe lén Wi-Fi công cộng cũng không đọc được mật khẩu.',
    ],
    sections: [
      {
        heading: '1. 4 Động từ CRUD quen thuộc trong HTTP',
        bullets: [
          'GET: Xin đọc dữ liệu (ví dụ tải danh sách bài học). Không nên mang dữ liệu nhạy cảm lên URL.',
          'POST: Gửi dữ liệu mới lên Server (ví dụ đăng nhập, tạo tài khoản, nộp bài tập).',
          'PUT / PATCH: Cập nhật dữ liệu đã có (đổi mật khẩu, sửa hồ sơ).',
          'DELETE: Yêu cầu xóa dữ liệu trên Server.',
        ],
      },
      {
        heading: '2. Đọc vị Status Code như lập trình viên',
        bullets: [
          '2xx (200 OK, 201 Created): Thành công rực rỡ!',
          '3xx (301, 302): Chuyển hướng sang đường dẫn mới.',
          '4xx (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found): Lỗi phía Client gửi thiếu hoặc sai quyền.',
          '5xx (500 Internal Server Error, 502 Bad Gateway): Máy chủ Backend đang gặp trục trặc.',
        ],
      },
    ],
    realWorldExample: 'Mỗi khi thấy trang báo lỗi "404 Not Found", bạn biết ngay Request đã tới được Server, nhưng đường dẫn URL bạn gõ không tồn tại!',
    interactiveLab: 'http-sandbox',
    quizzes: [
      {
        id: 'thpt-2-q1',
        question: 'Khi người dùng gửi Form đăng nhập kèm Tên đăng nhập và Mật khẩu lên Server, nên dùng HTTP Method nào?',
        options: ['GET', 'POST', 'HEAD', 'OPTIONS'],
        correctIndex: 1,
        explanation: 'POST gửi dữ liệu trong phần Body kín đáo (kết hợp HTTPS sẽ được mã hóa), không để lộ mật khẩu trên thanh URL như GET.',
      },
      {
        id: 'thpt-2-q2',
        question: 'Mã trạng thái HTTP 401 Unauthorized thường mang ý nghĩa gì?',
        options: ['Tài nguyên đã được tạo thành công', 'Chưa đăng nhập hoặc Token xác thực không hợp lệ', 'Đang chuyển hướng trang', 'Ổ cứng máy chủ bị đầy'],
        correctIndex: 1,
        explanation: '401 nghĩa là chưa được xác thực danh tính (unauthenticated); 403 là đã đăng nhập nhưng không đủ quyền.',
      },
      {
        id: 'thpt-2-q3',
        question: 'Chữ "S" trong HTTPS viết tắt cho điều gì giúp kết nối an toàn hơn HTTP?',
        options: ['Speed (Nhanh hơn)', 'Secure (Bảo mật nhờ mã hóa TLS/SSL)', 'Simple (Đơn giản hơn)', 'Static (Tĩnh)'],
        correctIndex: 1,
        explanation: 'HTTPS dùng giao thức TLS/SSL để mã hóa toàn bộ dữ liệu trao đổi và xác thực chứng chỉ danh tính website.',
      },
    ],
  },
  {
    id: 'thpt-3-thuc-hanh-goi-api',
    levelId: 'thpt',
    order: 6,
    title: 'Thực hành gọi API với JavaScript (fetch) & Python (requests)',
    durationMinutes: 18,
    xpReward: 100,
    summary: 'Học cách viết chương trình đầu tiên kết nối dữ liệu JSON qua Internet bằng fetch(), requests và Parse JSON.',
    keyTakeaways: [
      'API là "ổ cắm dữ liệu" cho phép website/ứng dụng trao đổi thông tin JSON qua HTTP.',
      'JavaScript dùng fetch() + async/await; Python dùng thư viện requests (hoặc urllib).',
      'Luôn kiểm tra response.ok / status_code và xử lý ngoại lệ mạng (try/catch).',
    ],
    sections: [
      {
        heading: '1. Giao tiếp dữ liệu JSON giữa Client và API',
        body: 'Thay vì trả về cả trang HTML nặng nề, các ứng dụng hiện đại trao đổi các gói JSON gọn nhẹ (ví dụ {"city": "Hà Nội", "temp": 28}). Trình duyệt nhận JSON và vẽ giao diện mượt mà.',
      },
      {
        heading: '2. Bắt lỗi mạng, kiểm tra Status Code và Timeout',
        body: 'Khi viết code gọi API qua Internet, kết nối luôn có nguy cơ bị đứt hoặc máy chủ quá tải. Lập trình viên cần cài đặt timeout và kiểm tra trạng thái HTTP trước khi đọc JSON.',
        bullets: [
          'JavaScript: kiểm tra response.ok (true nếu status 200–299) trước khi gọi await response.json().',
          'Python: luôn truyền timeout=5 vào requests.get(...) và bọc trong khối try...except requests.RequestException.',
          'Không bao giờ nhúng Secret API Key quan trọng trực tiếp vào file JavaScript chạy phía trình duyệt.',
        ],
      },
    ],
    realWorldExample: 'Ứng dụng thời tiết trên điện thoại của bạn mỗi sáng đều gọi một API tương tự như đoạn code mẫu bên dưới để lấy nhiệt độ hiện tại!',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (requests)',
        filename: 'goi_api_thoi_tiet.py',
        code: `import requests

url = "https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current_weather=true"
res = requests.get(url, timeout=5)
if res.status_code == 200:
    data = res.json()
    temp = data["current_weather"]["temperature"]
    print(f"Nhiệt độ Hà Nội hiện tại: {temp}°C")`,
        lineNotes: [
          { lines: '1', explanation: 'Nạp thư viện requests phổ biến nhất của Python để gửi HTTP Request.' },
          { lines: '4', explanation: 'Gửi yêu cầu GET kèm timeout=5 giây để tránh treo chương trình nếu mạng rớt.' },
          { lines: '5-7', explanation: 'Nếu HTTP 200 OK thì chuyển JSON thành dict và đọc nhiệt độ.' },
        ],
      },
      {
        language: 'javascript',
        label: 'JS (fetch)',
        filename: 'goi_api.js',
        code: `async function layDuLieuThoiTiet() {
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current_weather=true';
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`Lỗi HTTP: \${res.status}\`);
  const data = await res.json();
  console.log('Nhiệt độ Hà Nội:', data.current_weather.temperature, '°C');
}
layDuLieuThoiTiet();`,
        lineNotes: [
          { lines: '3', explanation: 'fetch() có sẵn trong mọi trình duyệt hiện đại & Node.js 18+.' },
          { lines: '4', explanation: 'Kiểm tra res.ok (tức status từ 200..299) trước khi đọc JSON.' },
          { lines: '5', explanation: 'await res.json() giải mã chuỗi JSON thành object JavaScript.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (net/http)',
        filename: 'goi_api.go',
        code: `package main
import (
  "fmt"
  "io"
  "net/http"
)
func main() {
  resp, err := http.Get("https://api.github.com/zen")
  if err != nil { panic(err) }
  defer resp.Body.Close()
  body, _ := io.ReadAll(resp.Body)
  fmt.Println(string(body))
}`,
        lineNotes: [
          { lines: '8-10', explanation: 'http.Get gửi request và nhớ defer resp.Body.Close() để không rò rỉ socket.' },
          { lines: '11-12', explanation: 'Đọc toàn bộ luồng byte phản hồi và chuyển sang chuỗi in ra.' },
        ],
      },
    ],
    interactiveLab: 'http-sandbox',
    quizzes: [
      {
        id: 'thpt-3-q1',
        question: 'Định dạng văn bản nhẹ nào được dùng phổ biến nhất để trao đổi dữ liệu qua Web API hiện nay?',
        options: ['JSON (JavaScript Object Notation)', 'BMP ảnh bitmap', 'EXE nhị phân', 'MP3 âm thanh'],
        correctIndex: 0,
        explanation: 'JSON nhẹ, dễ đọc với cả người và máy, được mọi ngôn ngữ như JS, Python, Go hỗ trợ sẵn.',
      },
      {
        id: 'thpt-3-q2',
        question: 'Vì sao khi gọi API bằng requests.get(url, timeout=5) nên truyền tham số timeout?',
        options: ['Để code nhìn dài hơn', 'Để tránh chương trình bị treo vô thời hạn nếu Server kia không phản hồi', 'Để tăng giá tiền cước mạng', 'Để bỏ qua lỗi 404'],
        correctIndex: 1,
        explanation: 'Không đặt timeout là lỗi kinh điển khiến ứng dụng treo cứng khi mạng chập chờn.',
      },
      {
        id: 'thpt-3-q3',
        question: 'Trong JavaScript, thuộc tính "res.ok" của fetch() trả về true khi mã HTTP Status nằm trong khoảng nào?',
        options: ['100 – 199', '200 – 299', '400 – 499', '500 – 599'],
        correctIndex: 1,
        explanation: 'res.ok == true tương ứng nhóm mã thành công 2xx (200 OK, 201 Created, 204 No Content...).',
      },
    ],
  },
  {
    id: 'thpt-4-thiet-ke-mang-truong-hoc-toa-nha',
    levelId: 'thpt',
    order: 7,
    title: 'Thiết kế Mạng Trường học & Tòa nhà nhiều tầng (VLAN & Cáp quang)',
    durationMinutes: 20,
    xpReward: 110,
    summary: 'Mở rộng từ 1 phòng máy lên cả Trường học nhiều khu nhà hoặc Tòa nhà 5 tầng: kiến trúc Core–Access, cáp quang trục đứng, chia VLAN bảo mật và Wi-Fi Roaming.',
    keyTakeaways: [
      'Cáp đồng Ethernet giới hạn tối đa 100 mét; nối giữa các tòa nhà sân trường hoặc trục đứng nhiều tầng phải dùng Cáp quang (Fiber Optic) để đi xa và chống sét lan truyền/nhiễu điện.',
      'Dùng VLAN (Mạng LAN ảo) để tách riêng vùng Giáo viên/Kế toán, vùng Học sinh và vùng Camera trên cùng một hạ tầng dây dẫn.',
      'Tại văn phòng nhiều tầng, nên dùng Switch PoE cấp nguồn qua dây mạng cho Wi-Fi Access Point & Camera và cấu hình Roaming 1 tên Wi-Fi duy nhất.',
    ],
    sections: [
      {
        heading: '1. Vì sao nối giữa 3 Tòa nhà hoặc Tòa nhà 5 tầng không thể kéo dây đồng dài?',
        body: 'Nhiều người mới làm thường kéo 1 sợi dây mạng đồng Cat5e/Cat6 dài 150m từ phòng Giám hiệu sang dãy phòng học — kết quả là mạng rớt liên tục hoặc cháy Switch khi trời giông.',
        bullets: [
          'Giới hạn vật lý 100m (IEEE 802.3): quá 100 mét, tín hiệu điện trên lõi đồng suy hao nghiêm trọng gây mất gói tin.',
          'Chống sét & Nhiễu điện từ (EMI): Cáp quang truyền bằng xung ánh sáng trong sợi thủy tinh nên không dẫn sét ngoài trời và không bị nhiễu khi đi cạnh dây điện thang máy.',
          'Switch PoE từng tầng: Tại mỗi tầng tòa nhà đặt 1 tủ Switch PoE; chỉ cần 1 sợi Cat6 chạy lên trần là vừa truyền dữ liệu Gigabit vừa cấp nguồn 48V cho Wi-Fi AP & Camera.',
        ],
      },
      {
        heading: '2. Tách VLAN & Quy hoạch Subnet cho Trường học / Công ty',
        bullets: [
          'VLAN 10 (Quản trị / Giáo viên): 10.10.10.0/24 — chứa máy Kế toán, Server điểm, cho phép đi Internet & quản trị hệ thống.',
          'VLAN 20 (Học sinh / Khách): 10.10.20.0/22 — chứa tới 1022 địa chỉ IP, chặn kết nối (ACL) không cho quét sang VLAN 10 và VLAN 30.',
          'VLAN 30 (Camera & SmartTV): 10.10.30.0/24 — gom đầu ghi NVR và Camera tách biệt an toàn.',
        ],
        analogy: 'VLAN giống như chia nhiều làn đường có dải phân cách cứng ngay trên cùng một cây cầu: xe buýt Học sinh và xe chở tiền Kế toán không bao giờ đâm sang làn nhau.',
      },
    ],
    realWorldExample: 'Một trường THPT hiện đại hoặc tòa nhà văn phòng 5 tầng luôn có Tủ mạng Trung tâm (Core Switch) đặt ở phòng Kỹ thuật/Hiệu bộ, tỏa các đường cáp quang trục về tủ Switch từng dãy nhà/tầng.',
    codeExamples: [
      {
        language: 'python',
        label: 'Topology JSON (Mẫu)',
        filename: 'school_network_plan.json',
        code: `{
  "campus": "THPT-NetPath",
  "wan": ["Viettel-FTTH-500M", "VNPT-Backup-300M"],
  "vlans": [
    { "id": 10, "name": "GIAO_VIEN", "subnet": "10.10.10.0/24", "acl": "allow-all" },
    { "id": 20, "name": "HOC_SINH",  "subnet": "10.10.20.0/22", "acl": "internet-only" },
    { "id": 30, "name": "CAMERA_IP", "subnet": "10.10.30.0/24", "acl": "nvr-only" }
  ],
  "backbone": "Fiber-OM3-10Gbps -> Core-L3-Switch -> Floor-PoE-Switches"
}`,
        lineNotes: [
          { lines: '3', explanation: 'Chạy 2 đường Internet song song (Dual-WAN) tránh đứt mạng toàn trường khi 1 nhà mạng gặp sự cố.' },
          { lines: '5-7', explanation: 'Chia dải /22 cho VLAN Học sinh (1022 IP) thay vì /24 (chỉ 254 IP) để đủ cho cả trường.' },
          { lines: '9', explanation: 'Đường xương sống dùng cáp quang 10Gbps nối Core Switch xuống các Switch PoE tầng.' },
        ],
      },
      {
        language: 'javascript',
        label: 'Switch VLAN CLI',
        filename: 'switch_vlan_config.txt',
        code: `! Tạo 3 VLAN trên Core/Access Switch
vlan 10
  name GIAO_VIEN
vlan 20
  name HOC_SINH
vlan 30
  name CAMERA_IP

! Cổng Trunk (Cáp quang nối giữa Core & Tòa B) cho phép 3 VLAN đi qua
interface GigabitEthernet0/1
  switchport mode trunk
  switchport trunk allowed vlan 10,20,30

! Cổng cắm vào Phòng Tin học gán cứng VLAN 20 (Học sinh)
interface range GigabitEthernet0/2 - 48
  switchport mode access
  switchport access vlan 20`,
        lineNotes: [
          { lines: '2-7', explanation: 'Khai báo ID và tên gợi nhớ cho từng VLAN trên thiết bị chuyển mạch.' },
          { lines: '10-12', explanation: 'Cổng Trunk gắn nhãn 802.1Q để truyền đồng thời dữ liệu của cả 3 VLAN qua 1 sợi cáp quang.' },
          { lines: '15-17', explanation: 'Cổng Access gắn cứng cho PC học sinh: chỉ nhận gói tin thuộc VLAN 20.' },
        ],
      },
    ],
    interactiveLab: 'topology-builder',
    quizzes: [
      {
        id: 'thpt-4-q1',
        question: 'Khoảng cách giữa Khu Hiệu bộ và Dãy Phòng Tin học là 180 mét ngoài sân trường. Loại dây nối nào đúng kỹ thuật nhất?',
        options: [
          'Dùng 1 sợi cáp đồng Cat5e dài 180m nối thẳng 2 tủ mạng',
          'Dùng Cáp quang (Fiber Optic) + Module SFP nối 2 Switch',
          'Dùng kích sóng Wi-Fi bắn xuyên sân trường',
          'Dùng dây HDMI nối trực tiếp hai Switch',
        ],
        correctIndex: 1,
        explanation: 'Cáp đồng vượt quá 100m sẽ suy hao mạnh và dễ dẫn sét; cáp quang truyền xa hàng km với băng thông hàng chục Gbps.',
      },
      {
        id: 'thpt-4-q2',
        question: 'Mục đích chính của Switch PoE (Power over Ethernet) trong tòa nhà nhiều tầng là gì?',
        options: [
          'Tăng dung lượng ổ cứng máy tính',
          'Cấp đồng thời dữ liệu mạng và nguồn điện (cho Wi-Fi AP, Camera) chỉ trên 1 sợi cáp Cat6',
          'Thay thế hoàn toàn chức năng của Firewall',
          'Biến IPv4 thành địa chỉ IPv6',
        ],
        correctIndex: 1,
        explanation: 'PoE giúp gắn Wi-Fi Access Point hoặc Camera lên trần mà không cần kéo thêm dây điện 220V phức tạp.',
      },
      {
        id: 'thpt-4-q3',
        question: 'Toàn trường có 600 thiết bị học sinh kết nối cùng lúc. Nếu cấp Subnet 192.168.1.0/24 có đủ địa chỉ IP không?',
        options: [
          'Dư rất nhiều vì /24 cấp được 2.000 IP',
          'Không đủ, vì /24 chỉ có tối đa 254 IP khả dụng — nên mở rộng sang /22 (1022 IP) hoặc /21',
          'Đủ nếu gắn thêm Switch 8 cổng',
          'Không liên quan vì /24 chỉ dùng cho máy in',
        ],
        correctIndex: 1,
        explanation: 'Một mạng /24 chỉ có 2^8 - 2 = 254 địa chỉ host khả dụng; với 600 máy bắt buộc dùng subnet lớn hơn như /22 (2^10 - 2 = 1022 host).',
      },
    ],
  },

  // ==================== CẤP ĐỘ 3: ĐẠI HỌC NĂM 1 – 2 ====================
  {
    id: 'uni12-1-osi-tcpip',
    levelId: 'uni-1-2',
    order: 7,
    title: 'Mô hình OSI 7 tầng & TCP/IP 4 tầng: Hành trình đóng gói Packet',
    durationMinutes: 20,
    xpReward: 110,
    summary: 'Hiểu sâu cơ chế Encapsulation (đóng gói dữ liệu từ Application → Transport → Network → Link/Physical) và vai trò từng tầng.',
    keyTakeaways: [
      'OSI có 7 tầng chuẩn hóa (Physical, Data Link, Network, Transport, Session, Presentation, Application); TCP/IP thực tế rút gọn thành 4 tầng.',
      'Dữ liệu qua mỗi tầng được gắn thêm Header tương ứng: Data → Segment (TCP/UDP) → Packet (IP) → Frame (MAC Ethernet).',
      'MAC Address định danh card mạng trong phạm vi LAN (Tầng 2); IP Address định tuyến liên mạng toàn cầu (Tầng 3).',
    ],
    sections: [
      {
        heading: '1. Ánh xạ OSI 7 tầng sang TCP/IP 4 tầng',
        bullets: [
          'Tầng Ứng dụng (Application - HTTP, DNS, WebSocket, SSH): gộp Application + Presentation + Session của OSI.',
          'Tầng Giao vận (Transport - TCP, UDP): chia nhỏ Segment, gán Port nguồn/đích, đảm bảo tin cậy.',
          'Tầng Mạng (Internet/Network - IP, ICMP): gán IP nguồn/đích để Router dẫn đường giữa các mạng.',
          'Tầng Truy cập mạng (Link + Physical - Ethernet, Wi-Fi): gán địa chỉ MAC vật lý, biến thành xung điện/ánh sáng.',
        ],
      },
      {
        heading: '2. Đóng gói (Encapsulation) & Mở gói (Decapsulation)',
        body: 'Khi dữ liệu đi xuống ở máy gửi, mỗi tầng bọc thêm một lớp phong bì Header ở đầu. Khi tới máy nhận, dữ liệu đi từ dưới lên và lần lượt bóc từng lớp Header đó cho đến khi ứng dụng nhận được đúng nội dung gốc.',
      },
    ],
    realWorldExample: 'Lệnh ping dùng giao thức ICMP ở Tầng 3 (Internet), còn trình duyệt tải web dùng HTTP ở Tầng 7 chạy bên trên TCP Tầng 4.',
    interactiveLab: 'packet-journey',
    quizzes: [
      {
        id: 'uni12-1-q1',
        question: 'Đơn vị dữ liệu (PDU) ở Tầng Giao vận (TCP/UDP) và Tầng Mạng (IP) trong mô hình mạng lần lượt gọi là gì?',
        options: ['Frame và Bit', 'Segment/Datagram và Packet', 'Cookie và Session', 'File và Folder'],
        correctIndex: 1,
        explanation: 'Transport dùng Segment (TCP) hoặc Datagram (UDP); Network dùng Packet (IP); Data Link dùng Frame.',
      },
      {
        id: 'uni12-1-q2',
        question: 'Thiết bị Router truyền thống hoạt động chủ yếu ở tầng nào trong mô hình OSI?',
        options: ['Tầng 1 (Physical)', 'Tầng 2 (Data Link)', 'Tầng 3 (Network — dựa vào IP)', 'Tầng 7 (Application)'],
        correctIndex: 2,
        explanation: 'Router đọc địa chỉ IP ở Tầng 3 để định tuyến gói tin giữa các mạng khác nhau; Switch thông thường chạy ở Tầng 2 (MAC).',
      },
      {
        id: 'uni12-1-q3',
        question: 'Quá trình thêm Header của từng tầng khi truyền dữ liệu từ trên xuống dưới gọi là gì?',
        options: ['Encapsulation (Đóng gói)', 'Fragmentation', 'Compilation', 'Compression'],
        correctIndex: 0,
        explanation: 'Encapsulation bọc thêm header giao thức ở mỗi tầng; phía nhận làm ngược lại gọi là Decapsulation.',
      },
    ],
  },
  {
    id: 'uni12-2-tcp-vs-udp',
    levelId: 'uni-1-2',
    order: 8,
    title: 'TCP vs UDP: Bắt tay 3 bước (3-Way Handshake), Độ tin cậy & Độ trễ',
    durationMinutes: 22,
    xpReward: 120,
    summary: 'Phân tích cơ chế SYN → SYN-ACK → ACK của TCP, cơ chế truyền lại khi mất gói (Retransmission), Flow Control và khi nào chọn UDP.',
    keyTakeaways: [
      'TCP (Transmission Control Protocol) thiết lập kết nối qua bắt tay 3 bước SYN → SYN-ACK → ACK trước khi gửi dữ liệu.',
      'TCP đảm bảo 100% đúng thứ tự, không mất gói (nhờ ACK & Retransmit), có kiểm soát tắc nghẽn — phù hợp Web, Ngân hàng, SSH, File.',
      'UDP (User Datagram Protocol) không bắt tay, gửi thẳng Datagram siêu nhanh độ trễ thấp — phù hợp Livestream, Game FPS, Voice Call, DNS, HTTP/3 QUIC.',
    ],
    sections: [
      {
        heading: '1. Giải phẫu Bắt tay 3 bước TCP',
        bullets: [
          'Bước 1 (SYN): Client gửi gói SYN kèm số thứ tự ngẫu nhiên seq=x ("Alo Server, tôi muốn kết nối!").',
          'Bước 2 (SYN-ACK): Server đồng ý, trả SYN-ACK với ack=x+1 và seq=y ("Nghe rõ! Tôi cũng sẵn sàng").',
          'Bước 3 (ACK): Client xác nhận ack=y+1 ("Đã rõ, bắt đầu truyền dữ liệu!"). Kết nối ESTABLISHED.',
        ],
      },
      {
        heading: '2. Đánh đổi giữa Độ tin cậy (TCP) và Tốc độ thực (UDP)',
        body: 'Trong game bắn súng FPS hoặc gọi Video Zoom, nếu 1 khung hình bị rớt cách đây 1 giây, việc bắt dừng lại chờ truyền lại như TCP sẽ làm cả cuộc gọi giật lag. UDP chấp nhận bỏ qua gói cũ để ưu tiên hình ảnh hiện tại mượt mà nhất!',
      },
    ],
    realWorldExample: 'Mỗi kết nối HTTPS trước khi gửi bất kỳ byte HTML nào đều phải tốn 1 vòng RTT cho TCP 3-way Handshake (và thêm 1–2 RTT cho TLS Handshake).',
    interactiveLab: 'tcp-handshake',
    quizzes: [
      {
        id: 'uni12-2-q1',
        question: 'Thứ tự 3 gói cờ điều khiển trong quá trình thiết lập kết nối TCP (3-Way Handshake) là gì?',
        options: ['ACK → SYN → FIN', 'SYN → SYN-ACK → ACK', 'GET → POST → OK', 'FIN → ACK → RST'],
        correctIndex: 1,
        explanation: 'Client gửi SYN → Server trả SYN-ACK → Client gửi lại ACK để xác lập kết nối 2 chiều.',
      },
      {
        id: 'uni12-2-q2',
        question: 'Ứng dụng nào sau đây ưu tiên giao thức UDP hơn TCP để giảm tối đa độ trễ giật hình?',
        options: ['Chuyển khoản ngân hàng', 'Trò chuyện Video Call / Game bắn súng trực tuyến thời gian thực', 'Tải tệp cài đặt Windows ISO', 'Gửi Email'],
        correctIndex: 1,
        explanation: 'Video call và game online ưu tiên tốc độ thời gian thực; mất 1-2 frame cũ không cần chờ truyền lại làm nghẽn cả luồng.',
      },
      {
        id: 'uni12-2-q3',
        question: 'Trong TCP, điều gì xảy ra nếu Client gửi gói dữ liệu seq=100 nhưng không nhận được gói ACK phản hồi từ Server sau thời gian timeout?',
        options: ['Client tự xóa toàn bộ ổ cứng', 'Client cho rằng gói tin đã bị thất lạc và tự động truyền lại (Retransmission)', 'Kết nối tự chuyển sang Bluetooth', 'Server tự đoán nội dung'],
        correctIndex: 1,
        explanation: 'Cơ chế Retransmission Timer giúp TCP bảo toàn 100% dữ liệu không bị mất trên đường mạng không ổn định.',
      },
    ],
  },
  {
    id: 'uni12-3-lap-trinh-socket',
    levelId: 'uni-1-2',
    order: 9,
    title: 'Lập trình Socket thực tế: Echo Server & Chat Room đa luồng',
    durationMinutes: 25,
    xpReward: 130,
    summary: 'Nắm trọn vòng đời Socket Server (socket → bind → listen → accept → recv/send) và xử lý nhiều Client đồng thời bằng Threading / Event Loop.',
    keyTakeaways: [
      'Server cần bind(IP, Port), listen() và accept() trong vòng lặp; mỗi Client được accept() tạo ra một socket kết nối riêng.',
      'Nếu xử lý tuần tự 1 luồng blocking, Client thứ 2 sẽ bị kẹt chờ mãi cho tới khi Client thứ 1 ngắt kết nối.',
      'Giải pháp đồng thời: Đa luồng (threading ở Python/C) hoặc I/O bất đồng bộ (Event Loop của Node.js / Go goroutines).',
    ],
    sections: [
      {
        heading: '1. Cẩn thận lỗi Framing & Blocking I/O khi viết Socket',
        body: 'TCP là "dòng byte liên tục" (byte stream), không tự giữ ranh giới từng tin nhắn! Khi Client gửi liên tiếp "Xin chào" và "Bạn khỏe không?", Server có thể nhận gộp 1 lần thành "Xin chàoBạn khỏe không?". Lập trình viên mạng luôn dùng ký tự phân cách (như \\n) hoặc thêm 4 byte độ dài ở đầu (Length-prefix framing).',
      },
      {
        heading: '2. So sánh Multi-threading vs Event Loop & SO_REUSEADDR',
        bullets: [
          'Đa luồng (Threading — Python/Java/C): Dễ viết, mỗi kết nối 1 Thread, nhưng tốn RAM khi đạt hàng chục nghìn kết nối đồng thời (bài toán C10K).',
          'Event Loop / Non-blocking I/O (Node.js epoll/kqueue, Go goroutines): 1 hoặc ít OS Thread gánh hàng trăm nghìn Socket nhẹ nhàng.',
          'Luôn bật SO_REUSEADDR trước bind() để khi restart server không bị kẹt lỗi "Address already in use" do trạng thái TIME_WAIT.',
        ],
      },
    ],
    realWorldExample: 'Mọi hệ thống chat từ IRC cổ điển đến Redis TCP Server hay Minecraft Multiplayer Server đều xây dựng trên Socket TCP với giao thức đóng khung gói tin riêng.',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (Threading Chat)',
        filename: 'chat_server.py',
        code: `import socket, threading

clients = []
def handle_client(conn, addr):
    print(f"Kết nối mới từ {addr}")
    try:
        while True:
            data = conn.recv(1024)
            if not data: break
            for c in clients:
                if c != conn: c.sendall(data)
    finally:
        clients.remove(conn)
        conn.close()

srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("0.0.0.0", 9000))
srv.listen(10)
while True:
    conn, addr = srv.accept()
    clients.append(conn)
    threading.Thread(target=handle_client, args=(conn, addr), daemon=True).start()`,
        lineNotes: [
          { lines: '8-9', explanation: 'conn.recv(1024) đọc tối đa 1024 byte; nếu trả rỗng b"" nghĩa là client đã ngắt kết nối.' },
          { lines: '16-17', explanation: 'SO_REUSEADDR cho phép khởi động lại server ngay trên Port 9000 mà không dính lỗi TIME_WAIT.' },
          { lines: '21-23', explanation: 'Mỗi client mới tách riêng một Thread để không làm đứng các người dùng khác.' },
        ],
      },
      {
        language: 'javascript',
        label: 'Node.js (net Event Loop)',
        filename: 'chat_server.mjs',
        code: `import net from 'node:net';

const sockets = new Set();
const server = net.createServer((sock) => {
  sockets.add(sock);
  sock.on('data', (chunk) => {
    for (const other of sockets) {
      if (other !== sock) other.write(chunk);
    }
  });
  sock.on('close', () => sockets.delete(sock));
  sock.on('error', (err) => console.error('Socket err:', err.message));
});

server.listen(9000, () => console.log('TCP Chat Server running on port 9000'));`,
        lineNotes: [
          { lines: '4', explanation: 'Node.js xử lý hàng nghìn socket song song trên 1 Event Loop nhờ I/O non-blocking.' },
          { lines: '12', explanation: 'Luôn bắt sự kiện "error" để tránh lỗi ECONNRESET (client tắt ngang) làm sập cả server.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (Goroutines)',
        filename: 'chat_server.go',
        code: `package main
import (
  "bufio"
  "net"
)
func handle(c net.Conn) {
  defer c.Close()
  sc := bufio.NewScanner(c)
  for sc.Scan() {
    c.Write(append(sc.Bytes(), '\\n')) // Echo lại theo dòng
  }
}
func main() {
  ln, _ := net.Listen("tcp", ":9000")
  for {
    conn, _ := ln.Accept()
    go handle(conn)
  }
}`,
        lineNotes: [
          { lines: '8-10', explanation: 'bufio.NewScanner tự tách theo dấu xuống dòng \\n để giải quyết bài toán Framing của TCP.' },
          { lines: '17', explanation: 'Từ khóa "go" tạo goroutine siêu nhẹ (~2KB RAM) phục vụ mỗi kết nối.' },
        ],
      },
    ],
    interactiveLab: 'tcp-handshake',
    quizzes: [
      {
        id: 'uni12-3-q1',
        question: 'Trong lập trình Socket TCP, vì sao Server thường thiết lập tùy chọn SO_REUSEADDR trước khi gọi bind()?',
        options: [
          'Để tăng tốc độ Wi-Fi lên gấp 10',
          'Để có thể bind lại đúng Port vừa dùng ngay lập tức khi khởi động lại Server dù kết nối cũ đang ở trạng thái TIME_WAIT',
          'Để tự động mã hóa HTTPS',
          'Để đổi Port sang 80',
        ],
        correctIndex: 1,
        explanation: 'Khi server vừa tắt đột ngột, hệ điều hành giữ Port trong trạng thái TIME_WAIT ~1-2 phút; SO_REUSEADDR tránh lỗi "Address already in use".',
      },
      {
        id: 'uni12-3-q2',
        question: 'Trong TCP Socket, hàm conn.recv() trả về chuỗi byte rỗng (0 byte) mang ý nghĩa gì?',
        options: ['Đầu bên kia đang gửi rất nhanh', 'Đầu bên kia đã đóng kết nối một cách hợp lệ (EOF / FIN)', 'Lỗi thiếu RAM', 'Đang mất mạng toàn cầu'],
        correctIndex: 1,
        explanation: 'Khi recv() trả về 0 byte, phía peer đã gọi close() gửi gói FIN; vòng lặp server phải break và đóng socket phía mình.',
      },
      {
        id: 'uni12-3-q3',
        question: 'Hiện tượng "Message Coalescing / Sticky Packets" trong TCP xảy ra vì sao?',
        options: [
          'Vì TCP coi dữ liệu là một luồng byte liên tục (stream), không tự tách ranh giới từng lần gọi send()',
          'Vì dùng quá nhiều RAM',
          'Vì sai tên miền DNS',
          'Vì chạy quá nhanh',
        ],
        correctIndex: 0,
        explanation: 'Hai lần send() ngắn có thể gộp vào 1 lần recv(), hoặc 1 lần send() dài bị cắt làm 2 lần recv(). Cần tự thiết kế framing (như \\n hoặc length prefix).',
      },
    ],
  },
];
