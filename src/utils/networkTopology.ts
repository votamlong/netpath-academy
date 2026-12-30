export type ScenarioId = 'lab-room' | 'school-campus' | 'office-building' | 'cafe-library';

export type DesignStageKey = 'edge' | 'distribution' | 'backboneCable' | 'addressing';

export interface StageOption {
  id: string;
  label: string;
  shortTag: string;
  desc: string;
}

export interface StageDefinition {
  key: DesignStageKey;
  title: string;
  hint: string;
  options: StageOption[];
  correctId: string;
  wrongExplanation: Record<string, string>;
  correctExplanation: string;
}

export interface TopologyScenario {
  id: ScenarioId;
  title: string;
  badge: string;
  scaleLabel: string;
  description: string;
  zones: string[];
  stages: StageDefinition[];
  recommendedDiagramLabel: string;
}

export type TopologyChoices = Record<DesignStageKey, string>;

export interface TopologyAuditItem {
  key: DesignStageKey;
  title: string;
  ok: boolean;
  message: string;
}

export interface TopologyGradeResult {
  score: number;
  passed: boolean;
  checks: TopologyAuditItem[];
  summary: string;
}

export const TOPOLOGY_SCENARIOS: TopologyScenario[] = [
  {
    id: 'lab-room',
    title: 'Phòng Máy Tính 40 Máy (THCS)',
    badge: 'Quy mô Phòng • 40–45 thiết bị',
    scaleLabel: '1 Phòng Tin học (40 PC Học sinh + 1 Máy Giáo viên + 1 Máy in + Wi-Fi)',
    description:
      'Nhà trường giao cho bạn thiết kế lại toàn bộ mạng cho Phòng Tin học mới để 40 học sinh mở web học trực tuyến cùng lúc không bị rớt mạng.',
    zones: ['40 PC Học sinh (Hàng A–D)', 'Máy chủ Giáo viên & Máy in LAN', 'Wi-Fi hỗ trợ Laptop'],
    recommendedDiagramLabel: 'ISP Quang → Modem/Router → Switch 48 Port (Cat6 Sao) → 40 PC + AP',
    stages: [
      {
        key: 'edge',
        title: '1. Thiết bị đầu vào (Nhận Internet từ Nhà mạng)',
        hint: 'Chọn thiết bị đủ khỏe để chịu tải 40 máy vào mạng cùng lúc và chia IP (NAT/DHCP).',
        correctId: 'modem-router',
        options: [
          {
            id: 'modem-router',
            label: 'Modem Quang (Bridge) + Router chịu tải (Load/NAT)',
            shortTag: 'Khuyên dùng',
            desc: 'Tách riêng nhiệm vụ chuyển tín hiệu quang và định tuyến, chịu 100+ phiên kết nối đồng thời.',
          },
          {
            id: 'home-wifi',
            label: 'Cục Wi-Fi gia đình 4 cổng giá rẻ tặng kèm',
            shortTag: 'Quá tải',
            desc: 'CPU yếu, khi 40 máy cùng mở Video học tập sẽ bị treo hoặc rớt gói liên tục.',
          },
          {
            id: 'switch-only',
            label: 'Nối thẳng dây cáp quang nhà mạng vào Switch thường',
            shortTag: 'Sai nguyên lý',
            desc: 'Switch Layer 2 không có chức năng quay PPPoE/NAT cấp Internet cho nhiều máy.',
          },
        ],
        correctExplanation: 'Chính xác! Modem quang + Router chịu tải đảm bảo cấp IP & NAT ổn định cho cả 40 máy.',
        wrongExplanation: {
          'home-wifi': 'Router gia đình thường chỉ chịu tốt 10–15 thiết bị; cả lớp 40 máy vào cùng lúc sẽ bị treo bảng NAT.',
          'switch-only': 'Thiếu thiết bị quay PPPoE và NAT từ nhà mạng, chỉ 1 máy hoặc 0 máy có thể ra Internet.',
        },
      },
      {
        key: 'distribution',
        title: '2. Bộ chia mạng trung tâm cho 40 máy PC',
        hint: 'Làm sao nối đủ 40 máy tính về cùng 1 mạng LAN tốc độ cao mà dễ sửa khi 1 dây bị đứt?',
        correctId: 'switch-48p-gigabit',
        options: [
          {
            id: 'switch-48p-gigabit',
            label: '1 Switch 48 Port Gigabit (Mô hình Hình Sao - Star)',
            shortTag: 'Chuẩn Star Gigabit',
            desc: 'Mỗi máy đi 1 sợi dây riêng về tủ rack trung tâm, hỏng 1 dây không ảnh hưởng 39 máy kia.',
          },
          {
            id: 'daisy-chain-mini',
            label: 'Mua 6 Switch 8 Port nối dây chuyền qua lại kiểu dây xích',
            shortTag: 'Nghẽn cổ chai',
            desc: 'Dễ gây Loop (lặp gói tin làm sập mạng) và toàn bộ dãy sau chia chung 1 dây uplink.',
          },
          {
            id: 'wifi-usb',
            label: 'Gắn 40 USB thu Wi-Fi cho 40 máy bàn thay vì cắm dây',
            shortTag: 'Nhiễu sóng',
            desc: '40 máy phát sóng cạnh nhau gây nghẽn nhiễu kênh Wi-Fi và tốn chi phí pin/USB.',
          },
        ],
        correctExplanation: 'Tuyệt vời! Switch 48 Port Gigabit giữ tốc độ 1000Mbps độc lập cho từng máy theo chuẩn Star.',
        wrongExplanation: {
          'daisy-chain-mini': 'Nối chuỗi quá nhiều Switch nhỏ gây nghẽn cổ chai đường nối giữa và cực khó tìm dây lỗi.',
          'wifi-usb': 'Phòng máy cố định luôn ưu tiên dây mạng LAN để ổn định độ trễ thấp nhất khi thi thực hành.',
        },
      },
      {
        key: 'backboneCable',
        title: '3. Loại dây cáp đi từ Tủ mạng tới 40 máy',
        hint: 'Chọn chuẩn cáp mạng phổ biến đạt chuẩn 1 Gbps trong khoảng cách dưới 100m.',
        correctId: 'cat6-utp',
        options: [
          {
            id: 'cat6-utp',
            label: 'Cáp đồng Xoắn đôi Cat6 (Đầu bấm RJ45 chuẩn T568B)',
            shortTag: '1 Gbps ổn định',
            desc: 'Lõi đồng dày có rãnh chữ thập chống nhiễu chéo, truyền 1000Mbps ổn định dưới 100m.',
          },
          {
            id: 'cat5-half',
            label: 'Dây điện thoại / Cáp Cat5 cũ chỉ bấm 4 sợi (100Mbps)',
            shortTag: 'Chậm x10',
            desc: 'Giới hạn 100Mbps, khi giáo viên chia sẻ file thực hành lớn cả lớp sẽ chờ rất lâu.',
          },
          {
            id: 'fiber-to-pc',
            label: 'Kéo 40 sợi cáp quang vào từng card mạng PC học sinh',
            shortTag: 'Lãng phí lớn',
            desc: 'PC phổ thông không có cổng quang SFP, phải mua 40 bộ chuyển đổi quang điện cực kỳ đắt đỏ.',
          },
        ],
        correctExplanation: 'Chuẩn xác! Cáp Cat6 + chuẩn bấm thẳng T568B là tiêu chuẩn vàng cho phòng máy dưới 100 mét.',
        wrongExplanation: {
          'cat5-half': 'Bấm thiếu 8 sợi đồng chỉ chạy tối đa 100Mbps (Fast Ethernet), nghẽn khi truyền file nội bộ.',
          'fiber-to-pc': 'Cáp quang chỉ dùng giữa các tủ mạng/tòa nhà, không dùng cắm trực tiếp vào máy học sinh thông thường.',
        },
      },
      {
        key: 'addressing',
        title: '4. Quy hoạch địa chỉ IP trong Phòng máy',
        hint: '40 máy học sinh cần tự động nhận IP, nhưng Máy giáo viên & Máy in cần địa chỉ cố định.',
        correctId: 'dhcp-plus-static-teacher',
        options: [
          {
            id: 'dhcp-plus-static-teacher',
            label: 'Subnet 192.168.10.0/24: DHCP (.20–.100) cho HS + IP tĩnh (.10) cho GV/Máy in',
            shortTag: 'Tối ưu vận hành',
            desc: 'Học sinh cắm là chạy; máy giáo viên & máy in luôn giữ nguyên địa chỉ để gửi bài không bị lạc.',
          },
          {
            id: 'all-static',
            label: 'Gõ tay IP tĩnh từng cái cho cả 40 máy học sinh & bắt giữ nguyên mãi',
            shortTag: 'Khó bảo trì',
            desc: 'Chỉ cần gõ nhầm 2 máy trùng IP (.25) là cả hai máy rớt mạng, rất cực khi cài lại Windows.',
          },
          {
            id: 'dhcp-random-printer',
            label: 'Để tất cả nhận DHCP ngẫu nhiên kể cả Máy chủ Giáo viên và Máy in',
            shortTag: 'Dễ mất kết nối in',
            desc: 'Sau mỗi lần cúp điện bật lại, máy in đổi IP khiến học sinh không tìm thấy máy giáo viên để nộp bài.',
          },
        ],
        correctExplanation: 'Quá chuẩn! DHCP cho client + IP tĩnh ngoài vùng DHCP cho máy giáo viên/máy in tránh trùng IP.',
        wrongExplanation: {
          'all-static': 'Đặt tay cả 40 máy dễ trùng IP khi thay máy mới hoặc thêm thiết bị.',
          'dhcp-random-printer': 'Máy in và Server thu bài cần IP tĩnh (Static/Reservation) để không bị đổi sau khi khởi động lại.',
        },
      },
    ],
  },
  {
    id: 'school-campus',
    title: 'Mạng Toàn Trường Học (3 Khu nhà)',
    badge: 'Quy mô Campus • 300+ thiết bị',
    scaleLabel: 'Khu Hiệu bộ (Tòa A) + Dãy Lớp học (Tòa B) + Phòng Tin học & Camera (Tòa C)',
    description:
      'Kết nối Internet tốc độ cao xuyên suốt 3 tòa nhà trong khuôn viên trường, tách biệt mạng Giáo viên chấm điểm với mạng Học sinh và Camera.',
    zones: ['Tòa A: Ban Giám hiệu & Kế toán', 'Tòa B: 18 Phòng học (Wi-Fi + SmartTV)', 'Tòa C: 2 Phòng Tin học + Camera'],
    recommendedDiagramLabel: 'Dual ISP → Firewall Router → Core Switch L3 → (Cáp quang) → Switch 3 Tòa + VLAN',
    stages: [
      {
        key: 'edge',
        title: '1. Thiết bị Biên & Đường truyền cho toàn trường',
        hint: 'Trường học 300+ thiết bị cần chặn web độc hại và không được mất mạng giữa giờ thi trực tuyến.',
        correctId: 'router-firewall-dual',
        options: [
          {
            id: 'router-firewall-dual',
            label: 'Router cân bằng tải 2 nhà mạng (Dual-WAN) + Tường lửa (Firewall)',
            shortTag: 'Chống đứt mạng',
            desc: 'Cộng gộp băng thông 2 đường cáp quang và lọc truy cập an toàn học đường.',
          },
          {
            id: 'single-router-no-fw',
            label: 'Chỉ lắp 1 đường Internet duy nhất qua Router văn phòng nhỏ',
            shortTag: 'Rủi ro cao',
            desc: 'Nếu đứt 1 đường cáp quang vào sáng thứ Hai thi trực tuyến, toàn trường sẽ mất kết nối.',
          },
          {
            id: 'bridge-only',
            label: 'Chỉ dùng Modem nhà mạng phát Wi-Fi cho cả 3 tòa nhà',
            shortTag: 'Không phủ nổi',
            desc: 'Modem nhà mạng không đủ công suất định tuyến và không cấu hình được VLAN chia tòa nhà.',
          },
        ],
        correctExplanation: 'Chính xác! Dual-WAN + Firewall vừa đảm bảo dự phòng khi đứt cáp vừa lọc nội dung an toàn cho HS.',
        wrongExplanation: {
          'single-router-no-fw': 'Thiếu đường truyền dự phòng (Failover) rất nguy hiểm vào ngày kiểm tra tập trung toàn trường.',
          'bridge-only': 'Sóng Wi-Fi 1 Modem không thể xuyên tường bê tông sang 3 tòa nhà khác nhau.',
        },
      },
      {
        key: 'distribution',
        title: '2. Kiến trúc chuyển mạch kết nối 3 Tòa nhà',
        hint: 'Các tòa nhà nên nối theo mô hình tập trung về 1 điểm gốc (Core) thay vì nối vòng vèo.',
        correctId: 'core-l3-plus-access',
        options: [
          {
            id: 'core-l3-plus-access',
            label: '1 Core Switch trung tâm tại Tòa A → Chia nhánh về Switch từng Tòa nhà',
            shortTag: 'Core + Access chuẩn',
            desc: 'Định tuyến nội bộ giữa các VLAN cực nhanh ngay tại Core Switch, dễ quản lý tập trung.',
          },
          {
            id: 'hub-chain',
            label: 'Từ Tòa A kéo dây sang Tòa B rồi từ Tòa B kéo tiếp sang Tòa C',
            shortTag: 'Phụ thuộc dây chuyền',
            desc: 'Nếu Tòa B cúp điện sửa chữa, toàn bộ Tòa C (Phòng Tin học) mất mạng theo.',
          },
          {
            id: 'wireless-repeater',
            label: 'Dùng kích sóng Wi-Fi Repeater bắn sóng ngoài trời giữa 3 tòa',
            shortTag: 'Suy hao lớn',
            desc: 'Mỗi bước Repeater giảm 50% băng thông và cực kỳ chập chờn khi trời mưa bão.',
          },
        ],
        correctExplanation: 'Rất tốt! Nối hình sao từ Core Switch về từng tòa giúp cô lập sự cố tòa này không làm sập tòa khác.',
        wrongExplanation: {
          'hub-chain': 'Nối tiếp qua Tòa B khiến Tòa C lệ thuộc hoàn toàn vào nguồn điện và Switch của Tòa B.',
          'wireless-repeater': 'Kích sóng Wi-Fi ngoài trời dễ nhiễu thời tiết, độ trễ cao, không đáp ứng phòng máy và camera.',
        },
      },
      {
        key: 'backboneCable',
        title: '3. Đường trục (Backbone) nối giữa 3 Tòa nhà ngoài trời',
        hint: 'Khoảng cách giữa các tòa trong sân trường thường 120m–250m và có nguy cơ sét lan truyền.',
        correctId: 'fiber-outdoor',
        options: [
          {
            id: 'fiber-outdoor',
            label: 'Cáp quang ngoài trời (Single-mode / Multi-mode + Module SFP)',
            shortTag: 'Đi xa >100m, chống sét',
            desc: 'Không dẫn điện nên miễn nhiễm sét lan truyền ngoài sân trường, băng thông 10Gbps.',
          },
          {
            id: 'cat5e-180m',
            label: 'Bấm 1 sợi cáp đồng Cat5e kéo thẳng 180 mét giữa các tòa nhà',
            shortTag: 'Quá giới hạn 100m',
            desc: 'Cáp đồng vượt quá 100m bị suy hao nặng (mất gói liên tục) và dễ dẫn sét làm cháy Switch.',
          },
          {
            id: 'usb-4g',
            label: 'Lắp SIM 4G riêng cho từng lớp học thay vì nối mạng giữa các tòa',
            shortTag: 'Không kết nối nội bộ',
            desc: 'Mỗi lớp tách rời thành mạng riêng, không thể truy cập máy chủ Thư viện số nội bộ.',
          },
        ],
        correctExplanation: 'Chính xác! Chuẩn Ethernet đồng chỉ chạy tối đa 100m; nối liên tòa bắt buộc dùng Cáp quang.',
        wrongExplanation: {
          'cat5e-180m': 'Cáp đồng > 100m vi phạm chuẩn IEEE 802.3 và có nguy cơ dẫn xung sét vào tủ Switch các tòa.',
          'usb-4g': 'SIM 4G chi phí cao, không ổn định cho 40 máy và mất kết nối mạng LAN nội bộ toàn trường.',
        },
      },
      {
        key: 'addressing',
        title: '4. Phân chia vùng mạng (VLAN) để bảo vệ dữ liệu nhà trường',
        hint: 'Làm sao học sinh kết nối Wi-Fi vẫn học được bài giảng nhưng không thể dò quét máy Kế toán/Điểm số?',
        correctId: 'vlan-segmentation',
        options: [
          {
            id: 'vlan-segmentation',
            label: 'Chia 3 VLAN độc lập: VLAN 10 Giáo viên (.10.0/24), VLAN 20 Học sinh (.20.0/23), VLAN 30 Camera (.30.0/24)',
            shortTag: 'An toàn chuẩn VLAN',
            desc: 'Chặn định tuyến (ACL) từ VLAN Học sinh sang VLAN Giáo viên và Camera.',
          },
          {
            id: 'flat-subnet-all',
            label: 'Dùng chung 1 mạng phẳng 192.168.1.0/24 cho cả Hiệu trưởng, Học sinh và Camera',
            shortTag: 'Thiếu IP & Lộ bảo mật',
            desc: 'Chỉ chứa tối đa 254 IP (thiếu cho 300+ thiết bị) và học sinh có thể ping/dò camera nội bộ.',
          },
          {
            id: 'turn-off-wifi',
            label: 'Cấm toàn bộ Wi-Fi trong trường và không dùng Camera IP',
            shortTag: 'Không khả thi',
            desc: 'Làm mất khả năng giảng dạy trực quan bằng SmartTV/Laptop trên lớp.',
          },
        ],
        correctExplanation: 'Xuất sắc! Tách VLAN vừa giải quyết giới hạn IP của /24, vừa khóa chéo bảo mật cho Ban Giám hiệu & Camera.',
        wrongExplanation: {
          'flat-subnet-all': 'Mạng /24 chỉ có 254 host (< 300+ thiết bị) và để chung Broadcast domain gây mất an toàn dữ liệu trường.',
          'turn-off-wifi': 'Cách giải quyết đúng là dùng VLAN + Access Control List thay vì tắt bỏ tiện ích học tập.',
        },
      },
    ],
  },
  {
    id: 'office-building',
    title: 'Tòa Nhà Văn Phòng 5 Tầng',
    badge: 'Quy mô Doanh nghiệp • 150–250 user',
    scaleLabel: 'Tầng hầm Server (DMZ) + Tầng 1 Lễ tân + Tầng 2–5 Phòng ban IT/Kế toán/Kinh doanh',
    description:
      'Triển khai hệ thống mạng trục đứng (Riser) cho tòa nhà 5 tầng đảm bảo nhân viên đi thang máy từ tầng 1 lên tầng 5 không rớt cuộc gọi Wi-Fi.',
    zones: ['Phòng Server (Web/ERP trong DMZ)', 'Tầng 1–5: Access Switch PoE tầng', 'Hệ thống Wi-Fi Roaming toàn tòa nhà'],
    recommendedDiagramLabel: 'Dual ISP → NGFW → Core Switch → (Cáp quang Trục đứng) → Switch PoE 5 Tầng + Wi-Fi Controller',
    stages: [
      {
        key: 'edge',
        title: '1. Lớp Bảo vệ Biên & Dự phòng Tòa nhà',
        hint: 'Doanh nghiệp cần tường lửa thế hệ mới (NGFW) bảo vệ phòng Server DMZ và hỗ trợ VPN làm việc từ xa.',
        correctId: 'ngfw-ha-dual-isp',
        options: [
          {
            id: 'ngfw-ha-dual-isp',
            label: 'Firewall NGFW (hỗ trợ VPN & DMZ) + 2 đường truyền Internet dự phòng',
            shortTag: 'Chuẩn Doanh nghiệp',
            desc: 'Tách vùng DMZ chứa Web/Mail Server khỏi mạng nhân viên và tự chuyển mạch nếu đứt 1 nhà mạng.',
          },
          {
            id: 'basic-nat-router',
            label: 'Router NAT cơ bản không có vùng DMZ và không có VPN',
            shortTag: 'Thiếu lớp bảo vệ',
            desc: 'Nếu mở Port Web Server thẳng vào mạng nhân viên, hacker chiếm được Web Server sẽ tấn công luôn máy kế toán.',
          },
          {
            id: 'direct-public-server',
            label: 'Gắn thẳng IP Public cho tất cả máy nhân viên tầng 1–5',
            shortTag: 'Cực kỳ nguy hiểm',
            desc: 'Phơi bày toàn bộ máy trạm công ty ra thẳng Internet không qua lớp Firewall nào.',
          },
        ],
        correctExplanation: 'Chuẩn xác! Firewall tạo vùng DMZ cô lập Server public với LAN nội bộ của 5 tầng văn phòng.',
        wrongExplanation: {
          'basic-nat-router': 'Thiếu vùng DMZ khiến máy chủ công khai và máy trạm nội bộ đứng chung 1 vùng tin cậy.',
          'direct-public-server': 'Mọi máy tính nội bộ cần nằm sau NAT & Firewall thay vì nhận IP Public trực tiếp.',
        },
      },
      {
        key: 'distribution',
        title: '2. Tủ mạng từng tầng (Tầng 1 đến Tầng 5)',
        hint: 'Mỗi tầng có 25 máy bàn, 2 Wi-Fi gắn trần và 4 Camera. Loại Switch nào giúp cấp luôn điện qua dây mạng cho Wi-Fi/Camera?',
        correctId: 'switch-poe-layer',
        options: [
          {
            id: 'switch-poe-layer',
            label: 'Mỗi tầng đặt 1 Access Switch hỗ trợ PoE (Power over Ethernet)',
            shortTag: 'Truyền Data + Điện',
            desc: 'Chỉ cần 1 sợi Cat6 vừa truyền dữ liệu Gigabit vừa cấp nguồn điện trực tiếp cho Access Point trần & Camera.',
          },
          {
            id: 'non-poe-multi-plug',
            label: 'Dùng Switch thường và kéo ổ điện 220V lên trần thạch cao cho từng Wi-Fi',
            shortTag: 'Nguy cơ chập cháy',
            desc: 'Khó thi công, mất thẩm mỹ trần thạch cao và không reset từ xa được khi Wi-Fi treo.',
          },
          {
            id: 'no-floor-switch',
            label: 'Không đặt Switch ở các tầng, kéo 150 sợi dây từ Tầng 5 xuống Tầng Hầm',
            shortTag: 'Quá tải ống gen',
            desc: 'Tốn gấp 5 lần dây đồng, tắc đường ống kỹ thuật và một số sợi vượt quá 100m.',
          },
        ],
        correctExplanation: 'Tuyệt vời! Switch PoE mỗi tầng giảm dây điện trần nhà và bật/tắt nguồn thiết bị từ xa qua phần mềm.',
        wrongExplanation: {
          'non-poe-multi-plug': 'Thiết bị treo trần (AP/Camera) chuẩn hiện đại luôn cấp nguồn qua PoE an toàn (48V DC).',
          'no-floor-switch': 'Tủ kỹ thuật tầng giúp gom dây ngắn gọn, bảo trì từng tầng độc lập với cáp trục đứng.',
        },
      },
      {
        key: 'backboneCable',
        title: '3. Cáp trục đứng (Vertical Riser) trong hộp kỹ thuật 5 tầng',
        hint: 'Kết nối tủ Core ở phòng Server lên 5 tủ Switch các tầng chạy cạnh dây điện thang máy.',
        correctId: 'fiber-vertical-riser',
        options: [
          {
            id: 'fiber-vertical-riser',
            label: 'Cáp quang Multi-mode OM3/OM4 (10 Gbps) đi trục đứng',
            shortTag: 'Chống nhiễu thang máy',
            desc: 'Tín hiệu ánh sáng miễn nhiễm hoàn toàn với từ trường motor thang máy & dây điện 3 pha.',
          },
          {
            id: 'unshielded-cat5',
            label: 'Cáp đồng Cat5e thường bó chung vào dây nguồn thang máy',
            shortTag: 'Nhiễu điện từ EMI',
            desc: 'Từ trường motor thang máy gây nhiễu sóng điện từ làm rớt gói tin trục chính.',
          },
          {
            id: 'powerline-adapter',
            label: 'Dùng bộ truyền mạng qua đường dây điện 220V (Powerline)',
            shortTag: 'Tốc độ thấp',
            desc: 'Không thể dùng làm đường trục chính cho cả tầng văn phòng 30 người.',
          },
        ],
        correctExplanation: 'Đúng bài bản kỹ sư! Cáp quang vừa đạt tốc độ 10Gbps vừa chống nhiễu điện từ hộp kỹ thuật tòa nhà.',
        wrongExplanation: {
          'unshielded-cat5': 'Bó cáp đồng không bọc giáp cạnh đường điện động lực thang máy sẽ dính nhiễu điện từ EMI.',
          'powerline-adapter': 'Powerline chỉ phù hợp hộ gia đình cá nhân, không làm đường xương sống cho tòa nhà.',
        },
      },
      {
        key: 'addressing',
        title: '4. Wi-Fi xuyên suốt 5 tầng & Chia dải IP',
        hint: 'Làm sao nhân viên cầm laptop từ Tầng 1 lên Tầng 5 họp không phải bấm kết nối lại tên Wi-Fi mới?',
        correctId: 'wifi-controller-roaming',
        options: [
          {
            id: 'wifi-controller-roaming',
            label: 'Dùng Wi-Fi Controller + 1 tên Wi-Fi chung (Seamless Roaming 802.11r/k/v) + Chia Subnet theo phòng ban',
            shortTag: 'Roaming mượt 5 tầng',
            desc: 'Laptop tự động chuyển trạm phát mạnh nhất mà không đứt cuộc gọi Zoom/Teams.',
          },
          {
            id: 'five-different-ssids',
            label: 'Đặt 5 tên Wi-Fi khác nhau: Tang1, Tang2, Tang3, Tang4, Tang5',
            shortTag: 'Rớt khi di chuyển',
            desc: 'Lên tầng 3 máy vẫn bám sóng yếu của tầng 1, nhân viên phải tự đổi Wi-Fi bằng tay.',
          },
          {
            id: 'static-one-ap',
            label: 'Chỉ đặt 1 Wi-Fi siêu mạnh ở tầng 3 để phát cho cả 5 tầng',
            shortTag: 'Tường bê tông cản sóng',
            desc: 'Sàn bê tông cốt thép chặn gần hết sóng 5GHz, tầng 1 và tầng 5 sẽ mất tín hiệu.',
          },
        ],
        correctExplanation: 'Hoàn hảo! Wi-Fi Controller Roaming giúp di chuyển liên tầng không rớt kết nối realtime.',
        wrongExplanation: {
          'five-different-ssids': 'Nhiều SSID khiến thiết bị bám dai (Sticky client) vào tầng cũ thay vì tự chuyển lên tầng mới.',
          'static-one-ap': 'Bê tông sàn tòa nhà suy giảm sóng Wi-Fi rất mạnh; mỗi tầng đều cần Access Point riêng.',
        },
      },
    ],
  },
  {
    id: 'cafe-library',
    title: 'Thư viện Số / Café Công nghệ (Guest + POS)',
    badge: 'Quy mô Công cộng • 80 khách + POS',
    scaleLabel: 'Quầy Thu ngân/Thủ thư (POS + Máy in Bill + Camera) & Khu vực Khách/Bạn đọc',
    description:
      'Cho 80 người dùng ngoài vào sử dụng Wi-Fi tốc độ cao đồng thời bảo vệ an toàn máy tính tiền thu ngân không bị tấn công từ mạng khách.',
    zones: ['Mạng Nội bộ: Máy POS + Máy in Bill + Camera', 'Mạng Khách: 80 Laptop/Điện thoại'],
    recommendedDiagramLabel: 'Router QoS/VLAN → Switch PoE → 2 AP Ốp trần (Guest Isolation) + Cổng dây riêng POS',
    stages: [
      {
        key: 'edge',
        title: '1. Router quản lý băng thông & phiên kết nối công cộng',
        hint: 'Có 80 thiết bị lạ ra vào liên tục; nếu 2 người xem phim 4K/tải torrent có thể kéo sập mạng cả quán.',
        correctId: 'router-qos-sqm',
        options: [
          {
            id: 'router-qos-sqm',
            label: 'Router hỗ trợ QoS / Giới hạn băng thông mỗi khách (Per-Client Limit)',
            shortTag: 'Chống nghẽn tải nặng',
            desc: 'Chia đều băng thông mỗi người (VD tối đa 15–20Mbps) và ưu tiên gói tin cho máy quẹt thẻ POS.',
          },
          {
            id: 'no-limit-isp',
            label: 'Dùng Router không có giới hạn QoS, ai tải nhanh thì chiếm hết mạng',
            shortTag: 'Dễ nghẽn toàn quán',
            desc: 'Chỉ cần một vài máy đồng bộ iCloud/Google Drive hoặc tải game là các bàn khác rớt mạng.',
          },
          {
            id: 'turn-off-nat',
            label: 'Tắt tường lửa để tốc độ Wi-Fi nhanh hơn chút',
            shortTag: 'Mất an toàn',
            desc: 'Tắt Firewall không giúp nhanh hơn rõ rệt mà tạo lỗ hổng cho kẻ xấu tấn công thiết bị quầy.',
          },
        ],
        correctExplanation: 'Chính xác! QoS ưu tiên máy POS + giới hạn băng thông từng khách giữ trải nghiệm công bằng.',
        wrongExplanation: {
          'no-limit-isp': 'Không có QoS hoặc Bandwidth Limit, người dùng tải file lớn sẽ chiếm sạch đường truyền.',
          'turn-off-nat': 'Tường lửa bảo vệ mạng nội bộ trước các thiết bị lạ ngoài quán.',
        },
      },
      {
        key: 'distribution',
        title: '2. Điểm phát Wi-Fi chịu tải 80 bạn đọc cùng lúc',
        hint: 'Quầy thu ngân nên cắm dây LAN trực tiếp, còn không gian 80 khách dùng thiết bị Wi-Fi gì?',
        correctId: 'ceiling-ap-dual',
        options: [
          {
            id: 'ceiling-ap-dual',
            label: '2 Wi-Fi Access Point chuyên dụng ốp trần (Băng tần kép 5GHz/Wi-Fi 6) + Cắm dây LAN cho POS',
            shortTag: 'Chịu tải 80–120 máy',
            desc: 'San tải đều cho 2 vùng trần và giữ máy POS cắm dây cố định không bao giờ chập chờn.',
          },
          {
            id: 'one-isp-modem',
            label: 'Để chung 1 Modem Wi-Fi nhà mạng giấu dưới gầm bàn thu ngân phát cho 80 người',
            shortTag: 'Nghẽn 2.4GHz',
            desc: 'Bị bàn gỗ/tường che sóng và quá tải CPU khi vượt mốc 25 kết nối.',
          },
          {
            id: 'pos-on-guest-wifi',
            label: 'Cho máy tính tiền POS bắt sóng chung Wi-Fi với khách cho tiện',
            shortTag: 'Rủi ro giao dịch',
            desc: 'Khi Wi-Fi đông khách nhiễu sóng, máy POS và máy in hóa đơn sẽ báo lỗi liên tục.',
          },
        ],
        correctExplanation: 'Tuyệt vời! Tách tải bằng 2 AP chuyên dụng trên trần + cắm dây cứng cho POS là thực tế chuẩn chỉnh.',
        wrongExplanation: {
          'one-isp-modem': 'Modem đặt gầm bàn sẽ bị vật cản làm yếu sóng và treo khi đông khách.',
          'pos-on-guest-wifi': 'Thiết bị thanh toán/in bill luôn ưu tiên cắm dây LAN cố định.',
        },
      },
      {
        key: 'backboneCable',
        title: '3. Cáp cấp lên trần cho 2 Access Point & Camera quầy',
        hint: 'Loại cáp nào đưa dữ liệu lẫn nguồn điện PoE lên trần nhà gọn gàng nhất?',
        correctId: 'cat6-poe-ap',
        options: [
          {
            id: 'cat6-poe-ap',
            label: 'Cáp Cat6 chuẩn Gigabit nối về Switch PoE',
            shortTag: 'Gọn đẹp PoE',
            desc: 'Chỉ cần đi 1 sợi dây mạng lên mỗi AP gắn trần.',
          },
          {
            id: 'wireless-uplink',
            label: 'AP thứ 2 bắt sóng không dây từ AP thứ 1 (Mesh không dây)',
            shortTag: 'Tăng độ trễ',
            desc: 'Giảm tốc độ truyền thực tế khi quán đông khách vào buổi tối.',
          },
          {
            id: 'coax-tv',
            label: 'Dùng cáp đồng trục truyền hình cáp để nối Wi-Fi',
            shortTag: 'Sai chuẩn dây',
            desc: 'Cáp đồng trục truyền hình không cắm được trực tiếp vào cổng Ethernet RJ45 của AP.',
          },
        ],
        correctExplanation: 'Đúng rồi! Cáp Cat6 kết nối Switch PoE luôn ổn định hơn Mesh không dây.',
        wrongExplanation: {
          'wireless-uplink': 'Kéo được dây LAN Cat6 trực tiếp tới từng AP luôn đạt băng thông tốt hơn lặp sóng không dây.',
          'coax-tv': 'Access Point chuẩn Ethernet sử dụng đầu RJ45 với cáp xoắn đôi Cat5e/Cat6.',
        },
      },
      {
        key: 'addressing',
        title: '4. Cô lập bảo mật giữa Khách và Quầy Thu ngân',
        hint: 'Ngăn một vị khách ngồi trong quán dò quét thấy IP máy POS hoặc trộm dữ liệu các máy khách khác.',
        correctId: 'guest-isolation',
        options: [
          {
            id: 'guest-isolation',
            label: 'Tạo SSID "WiFi-Khach" thuộc Guest VLAN + Bật Client Isolation (Cấm các máy nhìn thấy nhau)',
            shortTag: 'Bảo mật chuẩn Guest',
            desc: 'Khách chỉ ra được Internet; không ping được sang dải IP máy POS, Camera hay máy của khách khác.',
          },
          {
            id: 'open-lan-subnet',
            label: 'Cắm hết vào chung dải 192.168.1.0/24 và đặt mật khẩu Wi-Fi là 12345678',
            shortTag: 'Lộ mạng nội bộ',
            desc: 'Ai vào Wi-Fi cũng quét được cổng mở của máy POS, máy in hóa đơn và camera cửa hàng.',
          },
          {
            id: 'hide-ssid-only',
            label: 'Chỉ ẩn tên Wi-Fi thu ngân đi nhưng vẫn dùng chung 1 dải IP không tách VLAN',
            shortTag: 'Ẩn tên không tách mạng',
            desc: 'Ẩn SSID không có tác dụng ngăn định tuyến nếu cả hai vẫn nằm trong cùng dải IP nội bộ.',
          },
        ],
        correctExplanation: 'Quá chuẩn! Guest VLAN + Client Isolation bảo vệ đồng thời cả cửa hàng lẫn sự riêng tư của khách.',
        wrongExplanation: {
          'open-lan-subnet': 'Để chung Subnet cho phép khách truy cập trực tiếp vào IP nội bộ của máy POS & Camera.',
          'hide-ssid-only': 'Ẩn tên Wi-Fi chỉ giấu tên trên danh sách, vẫn dùng chung mạng Layer 2/Layer 3 trừ khi tách VLAN.',
        },
      },
    ],
  },
];

export function getDefaultChoices(scenario: TopologyScenario): TopologyChoices {
  return {
    edge: scenario.stages[0].options[1].id,
    distribution: scenario.stages[1].options[1].id,
    backboneCable: scenario.stages[2].options[1].id,
    addressing: scenario.stages[3].options[1].id,
  };
}

export function getOptimalChoices(scenario: TopologyScenario): TopologyChoices {
  return {
    edge: scenario.stages[0].correctId,
    distribution: scenario.stages[1].correctId,
    backboneCable: scenario.stages[2].correctId,
    addressing: scenario.stages[3].correctId,
  };
}

export function gradeTopologyDesign(
  scenarioId: ScenarioId,
  choices: TopologyChoices,
): TopologyGradeResult {
  const scenario = TOPOLOGY_SCENARIOS.find((s) => s.id === scenarioId) || TOPOLOGY_SCENARIOS[0];
  let correctCount = 0;

  const checks: TopologyAuditItem[] = scenario.stages.map((stage) => {
    const pickedId = choices[stage.key];
    const ok = pickedId === stage.correctId;
    if (ok) correctCount += 1;
    return {
      key: stage.key,
      title: stage.title,
      ok,
      message: ok
        ? stage.correctExplanation
        : stage.wrongExplanation[pickedId] || 'Lựa chọn chưa tối ưu cho quy mô mạng này, hãy xem lại gợi ý.',
    };
  });

  const score = Math.round((correctCount / scenario.stages.length) * 100);
  const passed = score >= 75;
  const summary =
    score === 100
      ? `Xuất sắc 100/100! Bản thiết kế "${scenario.title}" đạt chuẩn kỹ sư hệ thống: tốc độ cao, cô lập lỗi và bảo mật.`
      : passed
        ? `Đạt ${score}/100! Kiến trúc đã hoạt động được, bạn có thể sửa thêm các mục đỏ để đạt chuẩn tối ưu 100/100.`
        : `Chưa đạt (${score}/100). Cần tối thiểu 75 điểm — hãy xem các lỗi đỏ bên dưới để điều chỉnh lại thiết bị/cáp/IP.`;

  return { score, passed, checks, summary };
}
