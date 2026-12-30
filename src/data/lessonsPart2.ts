import type { Lesson } from '../types/curriculum';

export const LESSONS_PART_2: Lesson[] = [
  // ==================== CẤP ĐỘ 4: ĐẠI HỌC NĂM 3 – 4 ====================
  {
    id: 'uni34-1-rest-ws-grpc-http3',
    levelId: 'uni-3-4',
    order: 10,
    title: 'Kiến trúc API Hiện đại: REST, WebSocket, gRPC & HTTP/2–HTTP/3 (QUIC)',
    durationMinutes: 24,
    xpReward: 135,
    summary: 'So sánh chuẩn giao tiếp theo bài toán thực tế: Request–Response (REST), song công thời gian thực (WebSocket), nhị phân nội bộ (gRPC) và đột phá QUIC/UDP ở HTTP/3.',
    keyTakeaways: [
      'HTTP/2 khắc phục Head-of-Line Blocking ở tầng HTTP bằng Multiplexing nhiều stream trên 1 kết nối TCP.',
      'HTTP/3 chuyển hẳn sang chạy trên UDP (giao thức QUIC) tích hợp sẵn TLS 1.3 giúp bắt tay nhanh (0-RTT) và giữ kết nối khi chuyển đổi Wi-Fi ↔ 4G.',
      'WebSocket duy trì kênh song công (full-duplex) 2 chiều cho chat, chứng khoán, game; gRPC dùng HTTP/2 + Protobuf nhị phân tốc độ cao giữa Microservices.',
    ],
    sections: [
      {
        heading: '1. Khi nào chọn REST, WebSocket hay gRPC?',
        bullets: [
          'REST (JSON/HTTP): Chuẩn vàng cho Public API, dễ debug bằng trình duyệt/curl, cache tốt qua CDN.',
          'WebSocket (ws:// / wss://): Nâng cấp (Upgrade: websocket) từ HTTP sang kết nối 2 chiều liên tục, Server chủ động đẩy tin xuống Client ngay lập tức không cần Client hỏi đi hỏi lại (polling).',
          'gRPC (Protobuf + HTTP/2): Nhẹ hơn JSON nhiều lần, định nghĩa kiểu dữ liệu chặt chẽ qua file .proto, cực mạnh cho giao tiếp nội bộ giữa các Microservices.',
        ],
      },
      {
        heading: '2. Vì sao HTTP/3 bỏ TCP chuyển sang QUIC trên UDP?',
        body: 'Dù HTTP/2 đã ghép kênh nhiều request vào 1 TCP socket, nếu mất chỉ 1 gói tin ở tầng TCP, cả kết nối TCP vẫn phải đứng chờ truyền lại (TCP Head-of-Line Blocking). QUIC xây dựng lại cơ chế tin cậy độc lập từng luồng trên UDP nên mất gói ở luồng ảnh không làm đứng luồng JSON.',
      },
    ],
    realWorldExample: 'Google, Cloudflare và Facebook đều đã bật HTTP/3 (QUIC); ứng dụng Grab/Shopee dùng WebSocket để đẩy vị trí tài xế theo từng giây!',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (WebSockets)',
        filename: 'ws_client_server.py',
        code: `import asyncio, websockets

async def echo(websocket):
    async for msg in websocket:
        # Server chủ động đẩy thông báo real-time lại mọi lúc
        await websocket.send(f"[Realtime] Đã nhận: {msg}")

async def main():
    async with websockets.serve(echo, "0.0.0.0", 8765):
        await asyncio.Future()

asyncio.run(main())`,
        lineNotes: [
          { lines: '3-6', explanation: 'Một kết nối WebSocket giữ mở liên tục, dùng chung cho cả gửi lẫn nhận.' },
          { lines: '9', explanation: 'Server lắng nghe trên ws://localhost:8765 bất đồng bộ qua asyncio.' },
        ],
      },
      {
        language: 'javascript',
        label: 'JS (WebSocket Client)',
        filename: 'ws_client.ts',
        code: `const ws = new WebSocket('wss://echo.example.com/live');

ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'JOIN_ROOM', room: 'lop-mang' }));
};

ws.onmessage = (event) => {
  const payload = JSON.parse(event.data);
  console.log('Tin nhắn từ Server đẩy xuống:', payload);
};`,
        lineNotes: [
          { lines: '1', explanation: 'Dùng wss:// (WebSocket Secure chạy trên TLS) giống https://.' },
          { lines: '7-10', explanation: 'onmessage kích hoạt tức thì mỗi khi Server đẩy gói dữ liệu xuống.' },
        ],
      },
      {
        language: 'c_go',
        label: 'gRPC (.proto)',
        filename: 'network_service.proto',
        code: `syntax = "proto3";
package netpath;

service GradeService {
  rpc SubmitScore (ScoreReq) returns (ScoreReply);
}

message ScoreReq {
  string student_id = 1;
  double score = 2;
}
message ScoreReply { bool passed = 1; }`,
        lineNotes: [
          { lines: '4-6', explanation: 'gRPC sinh code client/server tự động cho Go, Python, Node, Java từ file .proto.' },
          { lines: '8-12', explanation: 'Đánh số field 1, 2 giúp mã hóa nhị phân Protobuf nhỏ gọn hơn nhiều so với chuỗi tên JSON.' },
        ],
      },
    ],
    interactiveLab: 'http-sandbox',
    quizzes: [
      {
        id: 'uni34-1-q1',
        question: 'Giao thức HTTP/3 sử dụng giao thức tầng giao vận nào làm nền tảng (thay cho TCP)?',
        options: ['QUIC chạy trên UDP', 'FTP', 'ARP', 'ICMP'],
        correctIndex: 0,
        explanation: 'HTTP/3 chạy trên QUIC (nền tảng UDP), tích hợp sẵn TLS 1.3 và đa luồng độc lập chống Head-of-Line Blocking.',
      },
      {
        id: 'uni34-1-q2',
        question: 'Khi cần Server chủ động đẩy biến động giá chứng khoán từng mili-giây xuống trình duyệt mà không phải gửi HTTP GET lặp lại liên tục, công nghệ nào tối ưu nhất?',
        options: ['WebSocket', 'Tải lại trang F5', 'FTP', 'SMTP'],
        correctIndex: 0,
        explanation: 'WebSocket giữ kết nối full-duplex 2 chiều giúp Server push dữ liệu real-time ngay khi có sự kiện.',
      },
      {
        id: 'uni34-1-q3',
        question: 'Ưu điểm lớn nhất của gRPC so với REST JSON truyền thống trong giao tiếp nội bộ Microservices là gì?',
        options: [
          'Mã hóa nhị phân Protobuf nhỏ gọn + chạy trên HTTP/2 đa luồng + sinh code đa ngôn ngữ chặt chẽ',
          'Không cần dùng mạng',
          'Chạy được mà không cần IP hay Port',
          'Tự động sửa lỗi CSS',
        ],
        correctIndex: 0,
        explanation: 'gRPC đạt hiệu năng cao nhờ Protobuf nhị phân và HTTP/2 multiplexing.',
      },
    ],
  },
  {
    id: 'uni34-2-bao-mat-mang',
    levelId: 'uni-3-4',
    order: 11,
    title: 'Bảo mật Mạng trong Lập trình: TLS/SSL, CORS, CSRF & JWT',
    durationMinutes: 26,
    xpReward: 140,
    summary: 'Hiểu bản chất mật mã học bất đối xứng/đối xứng trong TLS, chính sách Same-Origin & CORS trên trình duyệt, phòng chống CSRF và xác thực Stateless bằng JWT.',
    keyTakeaways: [
      'TLS kết hợp Bất đối xứng (RSA/ECDHE) để trao đổi khóa bí mật an toàn + Đối xứng (AES-GCM) để mã hóa dữ liệu nhanh.',
      'CORS là cơ chế bảo vệ của Trình duyệt (không phải lỗi Server!); Server phải trả header Access-Control-Allow-Origin hợp lệ.',
      'JWT (Header.Payload.Signature) không mã hóa Payload mà ký số HMAC/RSA chống sửa trộm — tuyệt đối không nhét mật khẩu vào Payload!',
    ],
    sections: [
      {
        heading: '1. CORS — Nỗi ám ảnh của lập trình viên Web',
        body: 'Khi Frontend ở https://app.com gọi API sang https://api.other.com (khác Origin), trình duyệt chặn lại nếu Server đích không đồng ý qua header Access-Control-Allow-Origin. Với các request phức tạp (POST JSON, có header Authorization), trình duyệt tự gửi trước 1 request dò đường gọi là Preflight OPTIONS.',
      },
      {
        heading: '2. So sánh JWT vs Session Cookie & CSRF',
        bullets: [
          'JWT gửi qua header Authorization: Bearer <token> giúp chống tấn công CSRF tự nhiên vì trình duyệt không tự đính kèm header này khi mở trang lạ.',
          'Nếu lưu phiên bằng Cookie tự động, bắt buộc bật HttpOnly + Secure + SameSite=Lax/Strict hoặc dùng Anti-CSRF Token.',
        ],
      },
    ],
    realWorldExample: 'Ngay trong hệ thống giáo dục trực tuyến, khi bạn chuyển từ localhost gọi sang Cloudflare Workers hay Gemini API, việc hiểu Preflight OPTIONS & CORS Headers giúp bạn debug lỗi 403/CORS chỉ trong 30 giây!',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (JWT HMAC)',
        filename: 'jwt_auth.py',
        code: `import jwt, datetime

SECRET = "khoa-bi-mat-server-256bit"
payload = {
    "sub": "sv_cntt_01",
    "role": "student",
    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=2)
}
token = jwt.encode(payload, SECRET, algorithm="HS256")
decoded = jwt.decode(token, SECRET, algorithms=["HS256"])
print("Xác thực chữ ký thành công:", decoded["sub"])`,
        lineNotes: [
          { lines: '7', explanation: 'Luôn gắn hạn sử dụng "exp" cho JWT để giảm thiểu rủi ro nếu token bị lộ.' },
          { lines: '9-10', explanation: 'jwt.decode kiểm tra chữ ký HS256; chỉ cần sửa 1 ký tự ở Payload sẽ bị từ chối ngay.' },
        ],
      },
      {
        language: 'javascript',
        label: 'JS (Express CORS)',
        filename: 'cors_middleware.js',
        code: `app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://netpath.vn');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});`,
        lineNotes: [
          { lines: '2', explanation: 'Chỉ định đích danh domain được phép gọi API thay vì "*" khi có xác thực.' },
          { lines: '5', explanation: 'Trả lời ngay 204 No Content cho request thăm dò CORS Preflight OPTIONS.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (TLS Server)',
        filename: 'tls_server.go',
        code: `package main
import "net/http"

func main() {
  mux := http.NewServeMux()
  mux.HandleFunc("/api/me", func(w http.ResponseWriter, r *http.Request) {
    w.Write([]byte("Kết nối HTTPS TLS an toàn!"))
  })
  // Khởi chạy HTTPS thật với cặp chứng chỉ X.509 cert.pem & key.pem
  http.ListenAndServeTLS(":443", "cert.pem", "key.pem", mux)
}`,
        lineNotes: [
          { lines: '10', explanation: 'ListenAndServeTLS đọc khóa công khai cert.pem và khóa bí mật key.pem để mã hóa TLS.' },
        ],
      },
    ],
    interactiveLab: 'http-sandbox',
    quizzes: [
      {
        id: 'uni34-2-q1',
        question: 'Trong chuỗi JWT có dạng "xxxxx.yyyyy.zzzzz", phần Payload ở giữa được bảo vệ bằng cách nào?',
        options: [
          'Mã hóa bí mật tuyệt đối không ai giải mã Base64 được',
          'Chỉ mã hóa Base64URL công khai (ai cũng đọc được), nhưng được bảo vệ chống sửa đổi nhờ Chữ ký số ở phần 3',
          'Lưu trong thẻ <img>',
          'Tự động xóa sau 1 giây',
        ],
        correctIndex: 1,
        explanation: 'Payload của JWT chỉ là Base64URL nên không bao giờ được để mật khẩu thô vào JWT; chữ ký Signature chỉ đảm bảo tính toàn vẹn.',
      },
      {
        id: 'uni34-2-q2',
        question: 'Trước khi trình duyệt thực hiện một yêu cầu POST JSON kèm Authorization từ domain A sang domain B, nó tự gửi request gì để hỏi phép Server B?',
        options: ['CORS Preflight với method OPTIONS', 'TCP SYN thứ 4', 'HTTP DELETE', 'DNS MX lookup'],
        correctIndex: 0,
        explanation: 'Trình duyệt gửi Preflight OPTIONS kèm Origin & Access-Control-Request-Headers để kiểm tra chính sách CORS của Server.',
      },
      {
        id: 'uni34-2-q3',
        question: 'Tại sao giao thức TLS không dùng mã hóa bất đối xứng (RSA) cho toàn bộ phiên truyền dữ liệu lớn?',
        options: [
          'Vì mã hóa bất đối xứng chậm và tốn CPU hơn rất nhiều so với mã hóa đối xứng AES',
          'Vì RSA chỉ chạy trên IPv6',
          'Vì trình duyệt cấm RSA',
          'Vì AES không cần mật khẩu',
        ],
        correctIndex: 0,
        explanation: 'TLS dùng bất đối xứng lúc bắt tay để thỏa thuận Session Key bí mật, sau đó dùng mã hóa đối xứng AES cực nhanh cho toàn bộ dữ liệu.',
      },
    ],
  },
  {
    id: 'uni34-3-rate-limit-nginx-lb',
    levelId: 'uni-3-4',
    order: 12,
    title: 'Rate Limiting, Reverse Proxy (Nginx) & Load Balancing',
    durationMinutes: 24,
    xpReward: 140,
    summary: 'Bảo vệ Server trước spam/DDoS nhẹ bằng Rate Limiting (429 Too Many Requests), cấu hình Nginx Reverse Proxy & Cân bằng tải nhiều Backend.',
    keyTakeaways: [
      'Rate Limiting (Token Bucket / Sliding Window) giới hạn số request mỗi IP/User, trả về 429 Too Many Requests khi vượt ngưỡng.',
      'Reverse Proxy (Nginx, Cloudflare) đứng trước ứng dụng thực để gánh TLS termination, nén gzip/brotli, chặn bot và định tuyến nội bộ.',
      'Load Balancer phân phối tải sang nhiều máy chủ Backend theo Round-Robin, Least Connections hoặc IP Hash.',
    ],
    sections: [
      {
        heading: '1. Forward Proxy vs Reverse Proxy',
        body: 'Forward Proxy đại diện cho Người dùng (giúp ẩn IP người dùng như VPN). Ngược lại, Reverse Proxy như Nginx đứng ngay trước cụm Server để bảo vệ Server gốc và phân chia lưu lượng thông minh.',
      },
      {
        heading: '2. Thuật toán Load Balancing & Health Check',
        bullets: [
          'Round-Robin: Chia đều xoay vòng cho từng Backend 1 → 2 → 3 → 1.',
          'Least Connections: Gửi request tới máy chủ đang ít kết nối bận nhất.',
          'Health Check: Tự động loại bỏ máy chủ Backend nào bị chết ra khỏi danh sách chia tải.',
        ],
      },
    ],
    realWorldExample: 'Mỗi khi trang web trường học vào mùa đăng ký tín chỉ bị quá tải, Load Balancer kết hợp Rate Limiting giúp hệ thống không sập dây chuyền khi hàng chục nghìn sinh viên nhấn F5 cùng lúc.',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (Token Bucket)',
        filename: 'rate_limiter.py',
        code: `import time

class RateLimiter:
    def __init__(self, rate=5, per=10.0):
        self.rate, self.per = rate, per
        self.buckets = {}

    def allow(self, ip: str) -> bool:
        now = time.time()
        tokens, last = self.buckets.get(ip, (self.rate, now))
        tokens = min(self.rate, tokens + (now - last) * (self.rate / self.per))
        if tokens < 1:
            self.buckets[ip] = (tokens, now)
            return False # Trả HTTP 429 Too Many Requests
        self.buckets[ip] = (tokens - 1, now)
        return True`,
        lineNotes: [
          { lines: '10-11', explanation: 'Nạp dần token theo thời gian thực trôi qua kể từ lần gọi trước (Token Bucket).' },
          { lines: '12-14', explanation: 'Nếu cạn dưới 1 token thì từ chối request và trả HTTP 429.' },
        ],
      },
      {
        language: 'javascript',
        label: 'Nginx Config',
        filename: 'nginx_reverse_proxy.conf',
        code: `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

upstream backend_pool {
    least_conn;
    server 10.0.1.10:3001;
    server 10.0.1.11:3001;
}

server {
    listen 443 ssl http2;
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
        proxy_pass http://backend_pool;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}`,
        lineNotes: [
          { lines: '1', explanation: 'Tạo vùng nhớ giới hạn mỗi IP tối đa 10 request/giây.' },
          { lines: '3-7', explanation: 'Cụm upstream cân bằng tải theo Least Connections sang 2 máy chủ.' },
          { lines: '14', explanation: 'Truyền IP thật của người dùng qua header X-Forwarded-For để Backend không bị thấy nhầm IP của Nginx.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (Reverse Proxy)',
        filename: 'lb_proxy.go',
        code: `package main
import (
  "net/http"
  "net/http/httputil"
  "net/url"
  "sync/atomic"
)
var counter uint64
func main() {
  targets := []string{"http://localhost:3001", "http://localhost:3002"}
  http.ListenAndServe(":8080", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
    idx := atomic.AddUint64(&counter, 1) % uint64(len(targets))
    u, _ := url.Parse(targets[idx])
    httputil.NewSingleHostReverseProxy(u).ServeHTTP(w, r)
  }))
}`,
        lineNotes: [
          { lines: '12', explanation: 'Round-Robin thread-safe bằng biến đếm nguyên tử atomic.AddUint64.' },
          { lines: '14', explanation: 'Thư viện chuẩn httputil chuyển tiếp toàn bộ HTTP request tới server đích.' },
        ],
      },
    ],
    interactiveLab: 'subnet-cidr',
    quizzes: [
      {
        id: 'uni34-3-q1',
        question: 'Mã trạng thái HTTP chuẩn được trả về khi một IP gọi API vượt quá ngưỡng Rate Limit là bao nhiêu?',
        options: ['200 OK', '404 Not Found', '429 Too Many Requests', '301 Moved Permanently'],
        correctIndex: 2,
        explanation: '429 Too Many Requests thông báo Client hãy giảm tần suất gửi request (thường đi kèm header Retry-After).',
      },
      {
        id: 'uni34-3-q2',
        question: 'Khi đặt Nginx Reverse Proxy đứng trước Backend Express/Go, vì sao phải cấu hình "X-Forwarded-For"?',
        options: [
          'Để nén ảnh PNG',
          'Để Backend biết được địa chỉ IP gốc của người dùng thay vì thấy mọi request đều mang IP nội bộ của Nginx',
          'Để tắt TLS',
          'Để xóa Database',
        ],
        correctIndex: 1,
        explanation: 'Vì kết nối TCP trực tiếp vào Backend là từ Nginx, Backend cần header X-Forwarded-For để đọc IP thật của Client.',
      },
      {
        id: 'uni34-3-q3',
        question: 'Thuật toán Load Balancing nào phù hợp khi các request có thời gian xử lý rất chênh lệch nhau (ví dụ cái 5ms, cái 3 giây)?',
        options: ['Least Connections (Ít kết nối bận nhất)', 'Luôn gửi hết vào Server 1', 'Chọn ngẫu nhiên Port', 'Không dùng Balance'],
        correctIndex: 0,
        explanation: 'Least Connections đưa request mới vào máy chủ đang rảnh nhất thay vì chia đều mù quáng như Round-Robin.',
      },
    ],
  },

  // ==================== CẤP ĐỘ 5: ĐI LÀM (JUNIOR → SENIOR ENGINEER) ====================
  {
    id: 'eng-1-microservices-cdn',
    levelId: 'engineer',
    order: 13,
    title: 'Microservices Networking, Message Queue (Kafka/RabbitMQ), API Gateway & CDN',
    durationMinutes: 25,
    xpReward: 150,
    summary: 'Thiết kế hệ thống chịu tải hàng triệu người dùng: Tách tác vụ nặng sang Message Queue bất đồng bộ, gom xác thực tại API Gateway và giảm tải Edge với CDN.',
    keyTakeaways: [
      'API Gateway làm một cổng vào duy nhất xử lý Auth/JWT, Rate Limit, Logging và định tuyến tới đúng Microservice.',
      'Message Queue (Kafka/RabbitMQ) giải quyết khớp nối lỏng (Decoupling) cho tác vụ chậm (gửi email, chấm bài nặng, xuất báo cáo) để API trả kết quả tức thì.',
      'CDN (Cloudflare, CloudFront) đưa tệp tĩnh & cache tới hàng trăm Edge Node gần người dùng nhất, cắt giảm 70–90% băng thông Origin Server.',
    ],
    sections: [
      {
        heading: '1. Đồng bộ (HTTP/gRPC) vs Bất đồng bộ (Message Queue)',
        body: 'Nếu người dùng bấm "Đặt hàng" mà Order Service gọi nối đuôi đồng bộ qua Payment → Inventory → Email → PDF Invoice, chỉ cần Email Service chậm 5 giây là cả đơn hàng bị Timeout! Đẩy sự kiện "OrderCreated" vào Kafka/RabbitMQ giúp User nhận xác nhận trong 50ms.',
      },
      {
        heading: '2. Chiến lược CDN & Cache-Control',
        bullets: [
          'Cache-Control: public, max-age=31536000, immutable cho file JS/CSS có hash tên tệp.',
          'Cache-Control: no-store hoặc private cho API dữ liệu cá nhân / thanh toán.',
          'Hiểu Anycast routing: Cùng 1 IP CDN, người ở Hà Nội tự động chạm tới cụm máy chủ Edge gần nhất.',
        ],
      },
    ],
    realWorldExample: 'Mỗi khi bạn truy cập website đặt trên Cloudflare Workers/CDN, dữ liệu HTML/JS/CSS được phục vụ từ máy chủ Edge ngay trong khu vực với độ trễ vài chục mili-giây thay vì đi vòng qua nửa vòng Trái Đất.',
    interactiveLab: 'packet-journey',
    quizzes: [
      {
        id: 'eng-1-q1',
        question: 'Lợi ích cốt lõi của việc đưa Message Queue (Kafka/RabbitMQ) vào giữa Service Đặt hàng và Service Gửi Email hóa đơn là gì?',
        options: [
          'Giải phóng API trả phản hồi nhanh cho người dùng và không làm sập luồng đặt hàng nếu dịch vụ Email tạm thời bảo trì',
          'Để tốn thêm RAM không cần thiết',
          'Để trình duyệt chạy thẳng SQL vào Database',
          'Để thay thế giao thức DNS',
        ],
        correctIndex: 0,
        explanation: 'Message Queue tạo độ bền (durability) và giảm khớp nối chặt (decoupling), cho phép Consumer xử lý lại khi phục hồi.',
      },
      {
        id: 'eng-1-q2',
        question: 'Header "Cache-Control: public, max-age=31536000, immutable" nên dùng cho loại tài nguyên nào qua CDN?',
        options: [
          'Tệp bundle JS/CSS đã gắn mã hash nội dung (ví dụ app.8f3a1.js)',
          'API trả số dư tài khoản ngân hàng cá nhân',
          'API đăng nhập /api/auth/login',
          'OTP xác thực 2 lớp',
        ],
        correctIndex: 0,
        explanation: 'Tệp tĩnh có content hash không bao giờ đổi nội dung với cùng 1 URL nên cache 1 năm trên CDN cực kỳ an toàn.',
      },
      {
        id: 'eng-1-q3',
        question: 'Thành phần nào trong kiến trúc Microservices thường đảm nhận chung nhiệm vụ kiểm tra JWT, Rate Limiting và gộp routing trước các Service con?',
        options: ['API Gateway', 'Printer Spooler', 'CSS Preprocessor', 'DHCP Client'],
        correctIndex: 0,
        explanation: 'API Gateway đóng vai trò cửa ngõ thống nhất xử lý các mối quan tâm cắt ngang (cross-cutting concerns).',
      },
    ],
  },
  {
    id: 'eng-2-debug-cli-wireshark',
    levelId: 'engineer',
    order: 14,
    title: 'Debug & Troubleshooting Production: ping, traceroute, curl, netstat, tcpdump',
    durationMinutes: 28,
    xpReward: 160,
    summary: 'Quy trình 5 tầng chẩn đoán sự cố mạng thực chiến của Kỹ sư Production: từ DNS, định tuyến Hop, TLS Handshake đến trạng thái Socket TIME_WAIT/CLOSE_WAIT.',
    keyTakeaways: [
      'ping kiểm tra kết nối ICMP L3 và độ trễ RTT / mất gói (packet loss).',
      'traceroute / tracert đo TTL từng bước nhảy Router để tìm đúng chặng mạng bị nghẽn hoặc rớt gói.',
      'curl -v soi toàn bộ DNS, TCP connect, TLS handshake và HTTP headers; netstat/ss soi trạng thái socket (CLOSE_WAIT báo hiệu rò rỉ code chưa đóng socket!); tcpdump lọc gói tin thực trên card mạng.',
    ],
    sections: [
      {
        heading: '1. Phân biệt lỗi DNS vs TCP Timeout vs TLS vs 502 Bad Gateway',
        bullets: [
          'Could not resolve host → Lỗi DNS (sai tên miền hoặc DNS Server chết).',
          'Connection timed out → Gói SYN bị Firewall nuốt hoặc Server đích sập hoàn toàn.',
          'Connection refused (RST) → Máy chủ có bật, nhưng không có tiến trình nào lắng nghe ở Port đó.',
          'CLOSE_WAIT tích tụ hàng nghìn dòng trong netstat/ss → Lỗi code ứng dụng phía mình quên gọi close() sau khi nhận FIN!',
        ],
      },
      {
        heading: '2. Quy trình 4 bước cô lập sự cố Production (Bottom-Up)',
        bullets: [
          'Bước 1 — DNS & L3: Kiểm tra dig/nslookup xem ra đúng IP chưa, ping -c 4 đo mất gói và RTT.',
          'Bước 2 — L4 TCP: Dùng nc -zv host port hoặc telnet kiểm tra cổng có thông qua Firewall/Security Group.',
          'Bước 3 — L7 TLS/HTTP: Dùng curl -vI soi ngày hết hạn chứng chỉ SSL, SNI và Header Proxy (CF-Ray, X-Cache).',
          'Bước 4 — Deep Packet Inspection: Chạy tcpdump -i any port 443 -w cap.pcap và mở Wireshark xem cờ RST/Retransmission.',
        ],
      },
    ],
    realWorldExample: 'Khi Production báo "Cannot connect to Postgres 5432", Senior Engineer gõ `ss -tulnp` hoặc `nc -zv db 5432` rồi `curl -v` chỉ mất 10 giây để khoanh vùng đúng lỗi Firewall hay lỗi Application.',
    codeExamples: [
      {
        language: 'javascript',
        label: 'Shell Debug Cheatsheet',
        filename: 'debug_commands.sh',
        code: `# 1. Soi chi tiết DNS -> TCP -> TLS -> HTTP Headers
curl -vI https://api.netpath.vn/health

# 2. Kiểm tra đường đi qua từng Router (phát hiện nghẽn chặng)
traceroute -n api.netpath.vn

# 3. Đếm socket theo trạng thái (tìm CLOSE_WAIT rò rỉ hoặc SYN_RECV flood)
ss -tan | awk '{print $1}' | sort | uniq -c

# 4. Bắt gói tin TCP port 443 với tcpdump (phân tích trong Wireshark)
sudo tcpdump -i eth0 'tcp port 443 and host 10.0.1.50' -w capture.pcap`,
        lineNotes: [
          { lines: '2', explanation: '-v bật verbose xem TLS cipher & chứng chỉ; -I chỉ lấy Headers.' },
          { lines: '8', explanation: 'ss nhanh gấp bội netstat cũ khi máy chủ có hàng chục nghìn kết nối.' },
          { lines: '11', explanation: 'Ghi file .pcap để mở bằng Wireshark kiểm tra gói TCP Retransmission hoặc RST.' },
        ],
      },
      {
        language: 'python',
        label: 'Python (TCP Probe)',
        filename: 'port_probe.py',
        code: `import socket, time

def check_tcp(host: str, port: int, timeout=2.0):
    t0 = time.perf_counter()
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        err = s.connect_ex((host, port))
        ms = (time.perf_counter() - t0) * 1000
        return err == 0, round(ms, 2)

print("Cloudflare 443:", check_tcp("1.1.1.1", 443))`,
        lineNotes: [
          { lines: '7', explanation: 'connect_ex trả 0 nếu TCP 3-way handshake thành công, hoặc mã lỗi OS (ECONNREFUSED/ETIMEDOUT).' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (DialLatency)',
        filename: 'probe.go',
        code: `package main
import (
  "fmt"
  "net"
  "time"
)
func main() {
  start := time.Now()
  c, err := net.DialTimeout("tcp", "1.1.1.1:443", 2*time.Second)
  if err != nil { fmt.Println("Fail:", err); return }
  c.Close()
  fmt.Println("TCP Handshake RTT:", time.Since(start))
}`,
        lineNotes: [
          { lines: '9', explanation: 'Đo thời gian thực tế hoàn tất bắt tay TCP SYN/SYN-ACK/ACK tới máy chủ đích.' },
        ],
      },
    ],
    interactiveLab: 'cli-debug',
    quizzes: [
      {
        id: 'eng-2-q1',
        question: 'Khi kiểm tra `ss -tan` hoặc `netstat` thấy Server có 5.000 socket kẹt ở trạng thái `CLOSE_WAIT`, nguyên nhân gốc thường là gì?',
        options: [
          'Đầu bên kia đã gửi FIN đóng kết nối nhưng code ứng dụng trên Server của ta quên gọi close() giải phóng socket',
          'Mạng Wi-Fi quá mạnh',
          'Do DNS dùng port 53',
          'Lỗi CSS trên trình duyệt',
        ],
        correctIndex: 0,
        explanation: 'CLOSE_WAIT xảy ra sau khi nhận FIN từ peer và hệ điều hành chờ ứng dụng local gọi close(). Nhiều CLOSE_WAIT = rò rỉ file descriptor trong code!',
      },
      {
        id: 'eng-2-q2',
        question: 'Sự khác biệt giữa lỗi "Connection refused" và "Connection timed out" khi chạy `curl` là gì?',
        options: [
          'Refused nghĩa là gói tin tới được máy chủ nhưng không có ứng dụng mở Port đó (nhận về RST); Timed out nghĩa là gói tin bị mất hoặc bị Firewall chặn im lặng',
          'Hai lỗi giống hệt nhau 100%',
          'Refused chỉ xảy ra ở Layer 1 cáp quang bị đứt',
          'Timed out luôn nghĩa là HTTP 200 OK',
        ],
        correctIndex: 0,
        explanation: 'RST trả lời ngay lập tức ("cửa đóng!"); còn Timeout là không thấy bất kỳ phản hồi nào trong suốt thời gian chờ.',
      },
      {
        id: 'eng-2-q3',
        question: 'Bộ lọc nào dùng cho `tcpdump` để chỉ bắt lưu lượng ra vào Port 8080 của riêng IP 10.0.2.15?',
        options: [
          'port 8080 and host 10.0.2.15',
          'SELECT * FROM packets WHERE ip=10.0.2.15',
          'ping -t 8080',
          'http == 404',
        ],
        correctIndex: 0,
        explanation: 'Cú pháp BPF (Berkeley Packet Filter) chuẩn của tcpdump là `port 8080 and host 10.0.2.15`.',
      },
    ],
  },
  {
    id: 'eng-3-toi-uu-production',
    levelId: 'engineer',
    order: 15,
    title: 'Tối ưu Hiệu năng Mạng: Connection Pooling, Timeout, Retry Backoff & Circuit Breaker',
    durationMinutes: 26,
    xpReward: 170,
    summary: 'Những mẫu thiết kế Resilience sống còn ở Production: tái sử dụng kết nối TCP/TLS bằng Connection Pool, tránh Thundering Herd với Exponential Backoff + Jitter và ngắt mạch Circuit Breaker.',
    keyTakeaways: [
      'Connection Pooling (Keep-Alive) giữ sẵn ống TCP/TLS đang mở để tái sử dụng cho hàng nghìn request liên tiếp, bỏ qua chi phí bắt tay lại.',
      'Retry thông minh: CHỈ thử lại các lỗi tạm thời (503, Timeout) trên phép Idempotent (GET/PUT hoặc có Idempotency-Key), và thêm Exponential Backoff + Jitter.',
      'Circuit Breaker (Closed → Open → Half-Open) ngắt ngay lập tức khi dịch vụ phụ đang chết để cứu luồng chính không sập dây chuyền (Cascading Failure).',
    ],
    sections: [
      {
        heading: '1. Vì sao Retry không có Jitter sẽ đánh sập chính Server của bạn?',
        body: 'Nếu 10.000 Client cùng gặp lỗi lúc 12:00:00 và tất cả hẹn nhau thử lại đúng sau 1s, 2s, 4s (Thundering Herd), làn sóng request đồng loạt sẽ đè bẹp Server vừa mới khởi động lại! Thêm một khoảng trễ ngẫu nhiên (Jitter) sẽ dàn đều lưu lượng ra.',
      },
      {
        heading: '2. Máy trạng thái Circuit Breaker',
        bullets: [
          'CLOSED (Bình thường): Cho request đi qua, đếm tỉ lệ lỗi.',
          'OPEN (Ngắt mạch): Khi tỉ lệ lỗi vượt ngưỡng (ví dụ 50% trong 10s), trả lỗi/fallback NGAY LẬP TỨC trong 30s mà không gọi sang Server đang chết.',
          'HALF-OPEN (Thử dò): Sau 30s cho thử 1–3 request qua; nếu thành công thì đóng mạch CLOSED trở lại!',
        ],
      },
    ],
    realWorldExample: 'Mọi SDK thanh toán (Stripe, VNPay) và thư viện gọi Microservices tại doanh nghiệp lớn đều cài mặc định Pool Keep-Alive + Timeout ngắn + Retry có Jitter + Idempotency-Key để không bao giờ trừ tiền khách 2 lần!',
    codeExamples: [
      {
        language: 'python',
        label: 'Python (Retry + Jitter)',
        filename: 'resilient_client.py',
        code: `import random, time, requests

session = requests.Session() # Tự động bật TCP Keep-Alive Connection Pooling!

def fetch_with_backoff(url: str, max_retries=4):
    for attempt in range(max_retries):
        try:
            res = session.get(url, timeout=2.0)
            if res.status_code < 500:
                return res
        except requests.RequestException:
            pass
        # Exponential Backoff + Full Jitter chống Thundering Herd
        delay = min(10.0, (2 ** attempt) * 0.3) * random.uniform(0.5, 1.2)
        time.sleep(delay)
    raise RuntimeError("Hết số lần retry cho phép")`,
        lineNotes: [
          { lines: '3', explanation: 'requests.Session() giữ TCP/TLS socket tái sử dụng nhiều lần, nhanh hơn gấp nhiều lần gọi requests.get() rời rạc.' },
          { lines: '9', explanation: 'Không bao giờ retry lỗi 4xx (như 400 Bad Request hay 401) vì thử lại vẫn sai.' },
          { lines: '14', explanation: 'Nhân với hệ số ngẫu nhiên random.uniform để rải đều thời điểm retry (Jitter).' },
        ],
      },
      {
        language: 'javascript',
        label: 'TS (Circuit Breaker)',
        filename: 'circuit_breaker.ts',
        code: `export class CircuitBreaker {
  private failures = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private nextTryAt = 0;

  async exec<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextTryAt) throw new Error('Circuit OPEN: Fail fast!');
      this.state = 'HALF_OPEN';
    }
    try {
      const out = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      return out;
    } catch (err) {
      this.failures++;
      if (this.failures >= 3) {
        this.state = 'OPEN';
        this.nextTryAt = Date.now() + 15_000;
      }
      throw err;
    }
  }
}`,
        lineNotes: [
          { lines: '7-9', explanation: 'Khi mạch OPEN, từ chối ngay (Fail Fast) bảo vệ thread/event-loop của hệ thống.' },
          { lines: '12-14', explanation: 'Khi thử ở HALF_OPEN thành công, reset lỗi và đưa mạch về CLOSED.' },
        ],
      },
      {
        language: 'c_go',
        label: 'Go (HTTP Pool)',
        filename: 'http_pool.go',
        code: `package main
import (
  "net/http"
  "time"
)
var SharedClient = &http.Client{
  Timeout: 3 * time.Second,
  Transport: &http.Transport{
    MaxIdleConns:        200,
    MaxIdleConnsPerHost: 50,
    IdleConnTimeout:     90 * time.Second,
  },
}`,
        lineNotes: [
          { lines: '6-12', explanation: 'Tái sử dụng duy nhất 1 biến SharedClient dùng chung Connection Pool cho toàn dịch vụ Go.' },
          { lines: '10', explanation: 'Go mặc định MaxIdleConnsPerHost chỉ có 2 — cần tăng lên 50+ cho tải Production!' },
        ],
      },
    ],
    interactiveLab: 'cli-debug',
    quizzes: [
      {
        id: 'eng-3-q1',
        question: 'Tại sao cần thêm "Jitter" (độ trễ ngẫu nhiên) vào công thức Exponential Backoff khi Retry?',
        options: [
          'Để tránh hiện tượng hàng nghìn Client cùng đồng loạt thử lại đúng 1 tích tắc (Thundering Herd) làm sập lại Server vừa phục hồi',
          'Để tăng dung lượng gói tin lên gấp đôi',
          'Để tắt kết nối Keep-Alive',
          'Để bỏ qua Timeout',
        ],
        correctIndex: 0,
        explanation: 'Jitter rải đều các lần thử lại theo thời gian, giúp Server mục tiêu hồi phục êm ái.',
      },
      {
        id: 'eng-3-q2',
        question: 'Khi Circuit Breaker chuyển sang trạng thái OPEN, hành vi nào xảy ra với các Request tiếp theo?',
        options: [
          'Ngắt nhanh ngay lập tức (Fail Fast) mà không đẩy tiếp áp lực sang dịch vụ đang hỏng, cho tới hết thời gian hồi phục',
          'Đợi mãi không bao giờ trả lỗi',
          'Tự động xóa dữ liệu người dùng',
          'Gửi qua cổng 22 SSH',
        ],
        correctIndex: 0,
        explanation: 'Circuit Breaker bảo vệ toàn hệ thống khỏi hiệu ứng domino sập dây chuyền khi 1 microservice phụ gặp sự cố.',
      },
      {
        id: 'eng-3-q3',
        question: 'Connection Pooling (HTTP Keep-Alive) giúp tối ưu hiệu năng mạng chủ yếu bằng cách nào?',
        options: [
          'Giữ sẵn kết nối TCP/TLS đã bắt tay để tái sử dụng cho nhiều Request liên tiếp, giảm độ trễ RTT và CPU',
          'Nén trang web thành tệp .psd',
          'Tăng số lần bắt tay 3 bước lên 10 lần mỗi request',
          'Bỏ qua kiểm tra DNS',
        ],
        correctIndex: 0,
        explanation: 'Không phải làm lại TCP 3-Way Handshake + TLS Handshake cho mỗi request giúp tiết kiệm hàng chục đến hàng trăm mili-giây.',
      },
    ],
  },
];
