import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import worker from '../worker/index.js';

function createMemoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  return {
    prepare(sql) {
      let bound = [];
      const stmtApi = {
        bind(...params) {
          bound = params;
          return stmtApi;
        },
        async first() {
          const stmt = sqlite.prepare(sql);
          const row = stmt.get(...bound);
          return row ?? null;
        },
        async all() {
          const stmt = sqlite.prepare(sql);
          const results = stmt.all(...bound);
          return { results };
        },
        async run() {
          const stmt = sqlite.prepare(sql);
          const info = stmt.run(...bound);
          return { success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
        },
      };
      return stmtApi;
    },
  };
}

async function verifyCurriculumAndCidr() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'netpath-test-'));
  try {
    buildSync({
      entryPoints: [
        path.resolve('src/data/levels.ts'),
        path.resolve('src/data/lessons.ts'),
        path.resolve('src/utils/cidr.ts'),
        path.resolve('src/utils/networkTopology.ts'),
        path.resolve('src/utils/virtualDevices.ts'),
      ],
      outdir: tmpDir,
      bundle: true,
      platform: 'node',
      format: 'esm',
    });

    const { LEVELS } = await import(pathToFileURL(path.join(tmpDir, 'data/levels.js')).href);
    const { LESSONS } = await import(pathToFileURL(path.join(tmpDir, 'data/lessons.js')).href);
    const { calculateSubnetCidr } = await import(pathToFileURL(path.join(tmpDir, 'utils/cidr.js')).href);
    const {
      TOPOLOGY_SCENARIOS,
      getDefaultChoices,
      getOptimalChoices,
      gradeTopologyDesign,
    } = await import(pathToFileURL(path.join(tmpDir, 'utils/networkTopology.js')).href);
    const {
      getScenarioDevices,
      validateDeviceConnection,
      runVirtualCli,
    } = await import(pathToFileURL(path.join(tmpDir, 'utils/virtualDevices.js')).href);

    assert.equal(LEVELS.length, 5, 'Phải có đúng 5 cấp độ lộ trình');
    for (const lvl of LEVELS) {
      const lvlLessons = LESSONS.filter((l) => l.levelId === lvl.id);
      assert.ok(lvlLessons.length >= 3, `Cấp độ ${lvl.id} phải có ít nhất 3 bài học (hiện có ${lvlLessons.length})`);
      for (const lesson of lvlLessons) {
        assert.ok(lesson.title.length > 5 && !lesson.title.toLowerCase().includes('lorem'));
        assert.ok(lesson.sections.length >= 2, `Bài ${lesson.id} thiếu nội dung lý thuyết`);
        assert.ok(lesson.quizzes.length >= 3, `Bài ${lesson.id} phải có ít nhất 3 câu quiz`);
      }
    }
    console.log(`[PASS] Curriculum check: ${LEVELS.length} levels, ${LESSONS.length} full lessons verified.`);

    const c24 = calculateSubnetCidr('192.168.1.45/24');
    assert.equal(c24.valid, true);
    assert.equal(c24.networkAddress, '192.168.1.0');
    assert.equal(c24.broadcastAddress, '192.168.1.255');
    assert.equal(c24.subnetMask, '255.255.255.0');
    assert.equal(c24.firstHost, '192.168.1.1');
    assert.equal(c24.lastHost, '192.168.1.254');
    assert.equal(c24.usableHosts, 254);

    const c26 = calculateSubnetCidr('192.168.10.45/26');
    assert.equal(c26.valid, true);
    assert.equal(c26.networkAddress, '192.168.10.0');
    assert.equal(c26.broadcastAddress, '192.168.10.63');
    assert.equal(c26.subnetMask, '255.255.255.192');
    assert.equal(c26.usableHosts, 62);

    const c32 = calculateSubnetCidr('10.0.0.8/32');
    assert.equal(c32.valid, true);
    assert.equal(c32.usableHosts, 1);

    const bad = calculateSubnetCidr('999.1.1.1/24');
    assert.equal(bad.valid, false);
    console.log('[PASS] CIDR Calculator check: /24, /26, /32 and invalid IP verified.');

    assert.equal(TOPOLOGY_SCENARIOS.length, 4, 'Phải có 4 kịch bản lắp mạng thực tế');
    for (const sc of TOPOLOGY_SCENARIOS) {
      const optimal = gradeTopologyDesign(sc.id, getOptimalChoices(sc));
      assert.equal(optimal.score, 100, `Kịch bản ${sc.id} phương án chuẩn phải đạt 100/100`);
      assert.equal(optimal.passed, true);
      const suboptimal = gradeTopologyDesign(sc.id, getDefaultChoices(sc));
      assert.ok(suboptimal.score < 75 && !suboptimal.passed, `Kịch bản ${sc.id} lựa chọn mặc định sai phải chưa đạt`);

      const devs = getScenarioDevices(sc.id);
      assert.ok(devs.length >= 6, `Kịch bản ${sc.id} phải có ít nhất 6 thiết bị ảo chi tiết`);
      for (const d of devs) {
        const diag = validateDeviceConnection(d, devs);
        assert.equal(diag.ok, true, `Thiết bị mặc định ${d.label} ở ${sc.id} phải hợp lệ`);
      }
    }
    const labDevs = getScenarioDevices('lab-room');
    const hs01 = labDevs.find((d) => d.id === 'pc1');
    const conflictDevs = labDevs.map((d) => (d.id === 'pc1' ? { ...d, ip: '192.168.10.10' } : d));
    const conflictDiag = validateDeviceConnection(conflictDevs.find((d) => d.id === 'pc1'), conflictDevs);
    assert.equal(conflictDiag.ok, false, 'Phải phát hiện trùng IP với PC-GiaoVien');
    const cliOk = runVirtualCli(hs01, 'ipconfig', labDevs, true);
    assert.ok(cliOk.some((l) => l.includes('192.168.10.21')));
    const cliPing = runVirtualCli(hs01, 'ping 192.168.10.10', labDevs, true);
    assert.ok(cliPing.some((l) => l.includes('TTL=128')));
    console.log(`[PASS] Network Topology & Virtual Hardware Devices check: ${TOPOLOGY_SCENARIOS.length} scenarios verified.`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function verifyWorkerD1Sync() {
  const db = createMemoryD1();
  const env = { DB: db, JWT_SECRET: 'test-jwt-secret' };

  const call = async (urlPath, method = 'GET', body = null, token = '') => {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = new Request(`https://netpath-academy.test${urlPath}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const res = await worker.fetch(req, env);
    const bytes = new Uint8Array(await res.arrayBuffer());
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);
    return { status: res.status, text, bytes, json: text.startsWith('{') ? JSON.parse(text) : null };
  };

  const health = await call('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.liveDb, true);
  assert.equal(health.json.mode, 'cloudflare-d1');

  // Login seeded student
  const seededLogin = await call('/api/auth/login', 'POST', { username: 'hocvien', password: '123456' });
  assert.equal(seededLogin.status, 200);
  assert.equal(seededLogin.json.user.role, 'student');

  // Register new learner
  const reg = await call('/api/auth/register', 'POST', {
    username: 'lananh_9b',
    password: 'pass1234',
    fullName: 'Nguyễn Lan Anh',
    targetLevel: 'thpt',
  });
  assert.equal(reg.status, 201);
  const studentToken = reg.json.token;

  // Change password + verify old fails & new succeeds
  const chPass = await call(
    '/api/auth/change-password',
    'POST',
    { currentPassword: 'pass1234', newPassword: 'newpass99' },
    studentToken,
  );
  assert.equal(chPass.status, 200);

  const oldFail = await call('/api/auth/login', 'POST', { username: 'lananh_9b', password: 'pass1234' });
  assert.equal(oldFail.status, 401);

  const newLogin = await call('/api/auth/login', 'POST', { username: 'lananh_9b', password: 'newpass99' });
  assert.equal(newLogin.status, 200);

  // Sync progress (lesson + lab + switch targetLevel)
  const syncRes = await call(
    '/api/progress/sync',
    'POST',
    {
      targetLevel: 'uni-1-2',
      completeLessonId: 'thpt-1',
      quizScore: 3,
      quizTotal: 3,
      xpGain: 60,
      labId: 'http-sandbox',
    },
    newLogin.json.token,
  );
  assert.equal(syncRes.status, 200);
  assert.equal(syncRes.json.user.xp, 90);
  assert.equal(syncRes.json.user.targetLevel, 'uni-1-2');
  assert.ok(syncRes.json.user.completedLessons.includes('thpt-1'));
  assert.ok(syncRes.json.user.labsCompleted.includes('http-sandbox'));

  // Teacher view + CSV BOM export
  const teacherLogin = await call('/api/auth/login', 'POST', { username: 'giaovien', password: '123456' });
  assert.equal(teacherLogin.status, 200);
  const learners = await call('/api/teacher/learners', 'GET', null, teacherLogin.json.token);
  assert.equal(learners.status, 200);
  assert.ok(learners.json.learners.some((u) => u.username === 'lananh_9b' && u.xp === 90));

  const csv = await call('/api/teacher/export-csv', 'GET', null, teacherLogin.json.token);
  assert.equal(csv.status, 200);
  assert.ok(csv.text.startsWith('\uFEFF'), 'CSV export must start with UTF-8 BOM');
  assert.ok(csv.text.includes('lananh_9b'));
  console.log('[PASS] Cloudflare Worker + D1 SQLite Auth, Progress Sync & CSV export verified.');
}

await verifyCurriculumAndCidr();
await verifyWorkerD1Sync();
