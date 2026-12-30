import { useCallback, useEffect, useState } from 'react';
import { Download, KeyRound, RefreshCw, ShieldAlert, Users } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { netApi } from '../services/api';
import { LEVELS } from '../data/levels';
import { LESSONS } from '../data/lessons';
import type { LevelId, UserProfile } from '../types/curriculum';

export function TeacherPage() {
  const { user, liveDb } = useProgress();
  const [learners, setLearners] = useState<UserProfile[]>([]);
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchLearners = useCallback(async () => {
    if (!liveDb || user?.role !== 'teacher') return;
    setLoading(true);
    setError('');
    try {
      const res = await netApi.getLearners(levelFilter);
      setLearners(res.learners);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được danh sách học viên.');
    } finally {
      setLoading(false);
    }
  }, [liveDb, user?.role, levelFilter]);

  useEffect(() => {
    void fetchLearners();
  }, [fetchLearners]);

  if (user?.role !== 'teacher') {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="font-bold text-lg text-slate-900 dark:text-white">Khu vực dành cho Giáo viên</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Vui lòng đăng nhập bằng tài khoản giáo viên (mẫu: <code>giaovien / 123456</code>) khi đang kết nối Cloudflare
          D1 để theo dõi bảng điểm lớp và xuất báo cáo CSV.
        </p>
      </div>
    );
  }

  const handleResetPass = async (learner: UserProfile) => {
    setNotice('');
    setError('');
    try {
      const res = await netApi.resetLearnerPassword(learner.id, '123456');
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đặt lại được mật khẩu.');
    }
  };

  const handleExport = async () => {
    setError('');
    try {
      await netApi.downloadCsvReport(levelFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi xuất CSV.');
    }
  };

  const getLevelLabel = (id: LevelId) => LEVELS.find((l) => l.id === id)?.badge || id;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-500" /> Bảng theo dõi Học viên (Cloudflare D1 Live)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tổng hợp XP, số bài học &amp; phòng Lab hoàn thành đồng bộ từ mọi thiết bị.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
          >
            <option value="">Tất cả 5 cấp độ</option>
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.badge}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void fetchLearners()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
          </button>

          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Xuất CSV (Excel UTF-8)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Tài khoản</th>
              <th className="px-4 py-3">Họ và tên</th>
              <th className="px-4 py-3">Cấp độ</th>
              <th className="px-4 py-3">XP</th>
              <th className="px-4 py-3">Bài học</th>
              <th className="px-4 py-3">Phòng Lab</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {learners.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="px-4 py-3 font-mono text-xs text-sky-600 dark:text-sky-400">{item.username}</td>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{item.fullName}</td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{getLevelLabel(item.targetLevel)}</td>
                <td className="px-4 py-3 font-bold text-amber-500">{item.xp} XP</td>
                <td className="px-4 py-3">{item.completedLessons.length} / {LESSONS.length}</td>
                <td className="px-4 py-3">{item.labsCompleted.length} / 7</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => void handleResetPass(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:border-sky-500"
                  >
                    <KeyRound className="w-3 h-3" /> Reset 123456
                  </button>
                </td>
              </tr>
            ))}
            {!loading && learners.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                  Chưa có học viên nào khớp bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
