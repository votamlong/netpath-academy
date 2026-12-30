import { useState } from 'react';
import { Globe, Send } from 'lucide-react';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface SandboxResponse {
  status: number;
  statusText: string;
  latencyMs: number;
  explanation: string;
  headers: Record<string, string>;
  body: unknown;
}

export default function HttpSandboxLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [method, setMethod] = useState<Method>('GET');
  const [endpoint, setEndpoint] = useState('/api/students');
  const [authToken, setAuthToken] = useState('Bearer netpath-jwt-demo');
  const [requestBody, setRequestBody] = useState('{\n  "name": "Nguyễn Minh Quân",\n  "level": "thpt"\n}');
  const [response, setResponse] = useState<SandboxResponse | null>(null);

  function sendRequest() {
    const start = Math.floor(Math.random() * 25) + 12;
    const hasAuth = authToken.trim().toLowerCase().startsWith('bearer ') && authToken.trim().length > 10;

    let status = 200;
    let statusText = 'OK';
    let explanation = '';
    let body: unknown = {};

    if (!endpoint.startsWith('/api/')) {
      status = 404;
      statusText = 'Not Found';
      explanation = 'Đường dẫn URL không khớp với route nào trên Server (404). Hãy dùng các endpoint /api/students hoặc /api/auth/login.';
      body = { error: 'Route not found', path: endpoint };
    } else if (method !== 'GET' && !hasAuth) {
      status = 401;
      statusText = 'Unauthorized';
      explanation = 'Thao tác ghi dữ liệu (POST/PUT/DELETE) yêu cầu Header Authorization: Bearer <token> hợp lệ (401).';
      body = { error: 'Thiếu JWT Bearer Token hợp lệ trong Authorization Header' };
    } else if (method === 'GET') {
      status = 200;
      statusText = 'OK';
      explanation = 'GET thành công (200 OK): Server trả về danh sách dữ liệu JSON an toàn, không làm thay đổi trạng thái Server.';
      body = {
        total: 2,
        items: [
          { id: 1, name: 'Nguyễn Minh Quân', xp: 240 },
          { id: 2, name: 'Phạm Thu Hà', xp: 580 },
        ],
      };
    } else if (method === 'POST') {
      try {
        const parsed = JSON.parse(requestBody);
        status = 201;
        statusText = 'Created';
        explanation = 'POST thành công (201 Created): Tài nguyên mới đã được lưu vào Database!';
        body = { created: true, id: 101, data: parsed };
      } catch {
        status = 400;
        statusText = 'Bad Request';
        explanation = 'JSON trong Request Body bị lỗi cú pháp (400 Bad Request). Hãy kiểm tra lại dấu ngoặc kép / dấu phẩy.';
        body = { error: 'Invalid JSON syntax in request body' };
      }
    } else if (method === 'PUT') {
      try {
        const parsed = JSON.parse(requestBody);
        status = 200;
        statusText = 'OK';
        explanation = 'PUT thành công (200 OK): Cập nhật toàn bộ bản ghi theo dữ liệu mới gửi lên.';
        body = { updated: true, data: parsed };
      } catch {
        status = 400;
        statusText = 'Bad Request';
        explanation = 'JSON body không hợp lệ (400).';
        body = { error: 'Invalid JSON syntax' };
      }
    } else if (method === 'DELETE') {
      status = 200;
      statusText = 'OK';
      explanation = 'DELETE thành công (200 OK): Bản ghi đã được xóa khỏi hệ thống (hoặc có thể trả 204 No Content).';
      body = { deleted: true, target: endpoint };
    }

    setResponse({
      status,
      statusText,
      latencyMs: start,
      explanation,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': method === 'GET' ? 'public, max-age=60' : 'no-store',
      },
      body,
    });
    onLabComplete?.();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900 space-y-4">
      <div>
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Globe className="h-5 w-5 text-emerald-500" /> HTTP Request / Response Sandbox
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Thử nghiệm gửi Method (GET/POST/PUT/DELETE), Headers &amp; Body để hiểu cách Server phản hồi các mã HTTP 200, 201, 400, 401, 404
        </p>
      </div>

      {/* Request URL & Method */}
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as Method)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-300"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
        <input
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          placeholder="/api/students"
        />
        <button
          type="button"
          onClick={sendRequest}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-600 shadow-sm"
        >
          <Send className="h-3.5 w-3.5" /> Gửi Request
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Request Headers & Body */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Header: Authorization</label>
            <input
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder="Thử xóa trống để test lỗi 401 Unauthorized"
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
          {(method === 'POST' || method === 'PUT') && (
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Request JSON Body</label>
              <textarea
                rows={4}
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
          )}
        </div>

        {/* Simulated Response */}
        <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs font-mono text-slate-200 space-y-2.5">
          {!response ? (
            <div className="text-slate-400 py-8 text-center">Nhấn "Gửi Request" để xem HTTP Status Code, Headers &amp; JSON Body trả về.</div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span
                  className={`rounded-md px-2 py-0.5 font-bold ${
                    response.status < 300
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  HTTP/2 {response.status} {response.statusText}
                </span>
                <span className="text-slate-400">{response.latencyMs} ms</span>
              </div>
              <p className="font-sans text-xs text-sky-300">{response.explanation}</p>
              <div className="text-[11px] text-slate-400">
                {Object.entries(response.headers).map(([k, v]) => (
                  <div key={k}>
                    {k}: <span className="text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
              <pre className="rounded-lg bg-slate-900 p-2.5 text-emerald-300 overflow-x-auto">
                {JSON.stringify(response.body, null, 2)}
              </pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
