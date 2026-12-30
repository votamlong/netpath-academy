import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { LEVELS } from '../data/levels';
import { LESSONS } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import type { LabType } from '../types/curriculum';

const LAB_CARDS: { id: LabType; title: string; badge: string; desc: string }[] = [
  {
    id: 'topology-builder',
    title: 'Lắp mạng Phòng máy / Trường / Tòa nhà',
    badge: 'Lab Thực tế • Kiến trúc Mạng',
    desc: 'Chọn thiết bị, đi dây Cat6/Cáp quang & chia VLAN cho phòng 40 máy, trường học 3 khu nhà, tòa nhà 5 tầng.',
  },
  {
    id: 'packet-journey',
    title: 'Packet Journey Simulator',
    badge: 'Lab 1 • Cơ bản → Senior',
    desc: 'Xem gói tin HTTP / DNS / TCP chạy từng chặng Client → Router → DNS → Server kèm lời giải phù hợp cấp độ.',
  },
  {
    id: 'tcp-handshake',
    title: 'TCP 3-Way Handshake Visual',
    badge: 'Lab 2 • Tầng Giao vận',
    desc: 'Mô phỏng bắt tay 3 bước SYN → SYN-ACK → ACK, kịch bản mất gói Timeout/Retry và so sánh UDP.',
  },
  {
    id: 'subnet-cidr',
    title: 'Subnet & CIDR Calculator',
    badge: 'Lab 3 • Chia mạng IPv4',
    desc: 'Nhập IP/CIDR bất kỳ để tính tức thì Network, Broadcast, Netmask, dải Host và dãy nhị phân 32-bit.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { activeLevel, setActiveLevel, completedLessons, labsCompleted, xp } = useProgress();

  const currentLevelInfo = LEVELS.find((l) => l.id === activeLevel) || LEVELS[0];
  const levelLessons = LESSONS.filter((l) => l.levelId === currentLevelInfo.id);

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-6 sm:p-10 shadow-xl">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

        <div className="relative grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold">
              <Globe className="w-3.5 h-3.5" />
              Lộ trình Lập trình Mạng Xuyên suốt • 5 Cấp độ chuẩn thực chiến
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
              NetPath Academy — Làm chủ Mạng Máy Tính &amp; Hệ thống Phân tán
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Từ hình ảnh ví von gần gũi cho học sinh THCS (IP là số nhà, Tên miền là tên đường) đến lập trình Socket đa
              luồng, REST/WebSocket/gRPC/QUIC, bảo mật JWT/TLS và vận hành Production cho kỹ sư đi làm.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={`/bai-hoc?level=${currentLevelInfo.id}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-sky-500/25"
              >
                <BookOpen className="w-4 h-4" />
                Vào học ngay ({currentLevelInfo.badge.split('•')[0].trim()})
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/phong-lab"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm transition"
              >
                <FlaskConical className="w-4 h-4 text-cyan-400" />
                Mở Phòng Lab Mô phỏng
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Điểm kinh nghiệm
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{xp} XP</div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-400" /> Bài học hoàn thành
              </div>
              <div className="text-2xl font-bold text-sky-400 mt-1">
                {completedLessons.length} / {LESSONS.length}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> Phòng Lab đã chạy
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{labsCompleted.length} / 7</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Level Roadmap */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Compass className="w-4 h-4" /> Bản đồ lộ trình 5 cấp độ
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Chọn cấp độ hiện tại của bạn để lọc bài học &amp; mô phỏng
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Đang chọn: <strong className="text-sky-500">{currentLevelInfo.badge}</strong>
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          {LEVELS.map((lvl) => {
            const isSelected = lvl.id === activeLevel;
            const totalInLevel = LESSONS.filter((l) => l.levelId === lvl.id).length;
            const doneInLevel = LESSONS.filter(
              (l) => l.levelId === lvl.id && completedLessons.includes(l.id),
            ).length;

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setActiveLevel(lvl.id)}
                className={`text-left rounded-2xl p-4 border transition flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-sky-500 bg-sky-500/10 dark:bg-sky-500/15 shadow-md ring-2 ring-sky-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold text-white"
                      style={{ backgroundColor: lvl.color }}
                    >
                      Cấp {lvl.order}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {doneInLevel}/{totalInLevel} bài
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{lvl.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{lvl.audience}</p>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${totalInLevel ? (doneInLevel / totalInLevel) * 100 : 0}%`,
                      backgroundColor: lvl.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Preview Card */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: currentLevelInfo.color }}
              >
                {currentLevelInfo.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {currentLevelInfo.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentLevelInfo.subtitle}
              </p>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Mục tiêu đạt được sau chặng này
                </div>
                {currentLevelInfo.outcomes.map((o, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/bai-hoc?level=${currentLevelInfo.id}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-semibold transition"
                >
                  <BookOpen className="w-4 h-4" />
                  Học {levelLessons.length} bài cấp độ này
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/phong-lab?lab=${currentLevelInfo.recommendedLab}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 text-xs sm:text-sm font-semibold transition"
                >
                  <FlaskConical className="w-4 h-4 text-cyan-500" />
                  Mở Lab gợi ý
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-3">
              {levelLessons.map((lesson, idx) => {
                const done = completedLessons.includes(lesson.id);
                return (
                  <Link
                    key={lesson.id}
                    to={`/bai-hoc?level=${lesson.levelId}&lesson=${lesson.id}`}
                    className="group p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-sky-500 transition flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-sky-500">Bài {idx + 1}</span>
                        <span>• {lesson.durationMinutes} phút</span>
                        <span>• +{lesson.xpReward} XP</span>
                        {lesson.codeExamples && lesson.codeExamples.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-500 font-semibold text-[10px]">
                            Code mẫu đa ngôn ngữ
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-sky-500 transition">
                        {lesson.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{lesson.summary}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        done
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {done ? 'Đã xong' : 'Bắt đầu'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Labs Spotlight */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              <Cpu className="w-4 h-4" /> Phòng thí nghiệm mô phỏng trực quan
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Thực hành ngay trên trình duyệt — Không cần cài đặt
            </h2>
          </div>
          <Link
            to="/phong-lab"
            className="text-sm font-semibold text-sky-500 hover:text-sky-400 inline-flex items-center gap-1"
          >
            Xem toàn bộ 7 phòng Lab <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_CARDS.map((lab) => (
            <Link
              key={lab.id}
              to={`/phong-lab?lab=${lab.id}`}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-500 hover:-translate-y-0.5 transition flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-300">
                  {lab.badge}
                </span>
                <h3 className="font-bold text-slate-900 dark:text-white">{lab.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{lab.desc}</p>
              </div>
              <span className="text-xs font-semibold text-sky-500 inline-flex items-center gap-1">
                Khởi chạy Lab <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
            <Layers className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Code mẫu Python, Node.js &amp; C/Go</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Chuyển tab đối chiếu cách viết Socket, HTTP API, Retry Backoff giữa nhiều ngôn ngữ.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Quiz &amp; Đồng bộ Cloudflare D1</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Trắc nghiệm cuối mỗi bài tự động giải thích chi tiết và đồng bộ XP giữa mọi máy tính.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3">
            <Terminal className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Kịch bản Debug CLI Production</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Thực hành đọc output từ ping, traceroute, curl -v, netstat/ss và bộ lọc tcpdump thực chiến.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
