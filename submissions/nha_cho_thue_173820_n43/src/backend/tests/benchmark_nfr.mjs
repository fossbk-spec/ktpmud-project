import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, '..');

// ===== Chế độ chạy máy chủ đo tài nguyên (--server) =====
if (process.argv.includes('--server')) {
  const metricsFile = process.env.METRICS_FILE;
  const cpuCount = os.cpus().length || 1;
  let lastCpu = process.cpuUsage();
  let lastTime = process.hrtime.bigint();

  const timer = setInterval(() => {
    const nowTime = process.hrtime.bigint();
    const elapsedUs = Number(nowTime - lastTime) / 1000;
    const diff = process.cpuUsage(lastCpu);
    lastCpu = process.cpuUsage();
    lastTime = nowTime;

    const totalCpuUs = diff.user + diff.system;
    const singleCorePct = (totalCpuUs / Math.max(1, elapsedUs)) * 100;
    const machinePct = singleCorePct / cpuCount;
    const mem = process.memoryUsage();

    fs.appendFileSync(
      metricsFile,
      `${JSON.stringify({
        ts: Date.now(),
        singleCorePct: Number(singleCorePct.toFixed(1)),
        machinePct: Number(machinePct.toFixed(1)),
        rssMb: Number((mem.rss / 1024 / 1024).toFixed(1)),
        heapUsedMb: Number((mem.heapUsed / 1024 / 1024).toFixed(1)),
      })}\n`,
    );
  }, 250);
  timer.unref();

  await import('../src/index.js');
} else {
  // ===== Chế độ chạy bài đo Benchmark NFR =====
  const PORT = 5088;
  const BASE = `http://127.0.0.1:${PORT}/api`;
  const PG_DIR = path.join(BACKEND_DIR, 'data', `bench-pgdata-${Date.now()}`);
  const METRICS_FILE = path.join(BACKEND_DIR, 'data', `bench-metrics-${Date.now()}.jsonl`);

  fs.mkdirSync(path.join(BACKEND_DIR, 'data'), { recursive: true });
  fs.writeFileSync(METRICS_FILE, '');

  const server = spawn(process.execPath, [__filename, '--server'], {
    cwd: BACKEND_DIR,
    env: { ...process.env, PORT: String(PORT), PGLITE_DIR: PG_DIR, METRICS_FILE },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  server.stderr.on('data', (d) => process.stderr.write(`[server err] ${d}`));

  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const max = (a) => (a.length ? Math.max(...a) : 0);
  const pct = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)] : 0);

  async function waitHealth() {
    for (let i = 0; i < 200; i += 1) {
      try {
        const r = await fetch(`${BASE}/health`);
        if (r.ok) return await r.json();
      } catch { /* wait */ }
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error('Server did not start in time');
  }

  async function runLoadStage({ name, concurrency, durationMs, endpoints, headers }) {
    fs.writeFileSync(METRICS_FILE, '');
    const stats = Object.fromEntries(endpoints.map((ep) => [ep, { times: [], errors: 0 }]));
    const stopAt = Date.now() + durationMs;

    await Promise.all(
      Array.from({ length: concurrency }, async (_, w) => {
        let i = w;
        while (Date.now() < stopAt) {
          const ep = endpoints[i % endpoints.length];
          i += 1;
          const t0 = performance.now();
          try {
            const res = await fetch(`${BASE}${ep}`, { headers });
            await res.arrayBuffer();
            const dt = performance.now() - t0;
            if (res.ok) stats[ep].times.push(dt);
            else stats[ep].errors += 1;
          } catch {
            stats[ep].errors += 1;
          }
        }
      }),
    );

    const lines = fs.readFileSync(METRICS_FILE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
    let totalReq = 0;
    let totalErr = 0;
    const epSummary = {};
    for (const ep of endpoints) {
      const t = stats[ep].times.sort((a, b) => a - b);
      totalReq += t.length + stats[ep].errors;
      totalErr += stats[ep].errors;
      epSummary[ep] = {
        count: t.length,
        errors: stats[ep].errors,
        avgMs: Number(avg(t).toFixed(1)),
        p50Ms: Number(pct(t, 50).toFixed(1)),
        p95Ms: Number(pct(t, 95).toFixed(1)),
        p99Ms: Number(pct(t, 99).toFixed(1)),
        maxMs: Number(max(t).toFixed(1)),
      };
    }

    return {
      name,
      concurrency,
      durationSec: durationMs / 1000,
      totalRequests: totalReq,
      totalErrors: totalErr,
      rps: Number((totalReq / (durationMs / 1000)).toFixed(1)),
      errorRatePct: Number(((totalErr / Math.max(1, totalReq)) * 100).toFixed(2)),
      cpu: {
        avgMachinePct: Number(avg(lines.map((l) => l.machinePct)).toFixed(1)),
        maxMachinePct: Number(max(lines.map((l) => l.machinePct)).toFixed(1)),
        avgSingleCorePct: Number(avg(lines.map((l) => l.singleCorePct)).toFixed(1)),
        maxSingleCorePct: Number(max(lines.map((l) => l.singleCorePct)).toFixed(1)),
      },
      ram: {
        avgRssMb: Number(avg(lines.map((l) => l.rssMb)).toFixed(1)),
        maxRssMb: Number(max(lines.map((l) => l.rssMb)).toFixed(1)),
        maxHeapMb: Number(max(lines.map((l) => l.heapUsedMb)).toFixed(1)),
      },
      endpoints: epSummary,
    };
  }

  try {
    const health = await waitHealth();

    const adminLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }),
    });
    const { token: adminToken } = await adminLogin.json();
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    const tenantLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'tenant01', password: '123456' }),
    });
    const { token: tenantToken } = await tenantLogin.json();

    // Warmup
    await fetch(`${BASE}/rooms`, { headers: adminHeaders });
    await fetch(`${BASE}/stats/dashboard`, { headers: adminHeaders });

    // 1. Bài đo NFR07 (50 người dùng đồng thời, 10s)
    const stage50 = await runLoadStage({
      name: 'NFR07 - 50 concurrent users (sustained)',
      concurrency: 50,
      durationMs: 10000,
      endpoints: ['/rooms', '/tenants', '/contracts', '/invoices'],
      headers: adminHeaders,
    });

    // 2. Bài đo NFR01 + NFR02 + NFR03 (100 người dùng đồng thời, 12s)
    const stage100 = await runLoadStage({
      name: 'NFR01/02/03 - 100 concurrent users (API + Dashboard + CPU/RAM)',
      concurrency: 100,
      durationMs: 12000,
      endpoints: ['/rooms', '/tenants', '/contracts', '/invoices', '/stats/dashboard'],
      headers: adminHeaders,
    });

    // 3. Kiểm tra nhanh NFR10 (phân quyền 403)
    const rbacChecks = await Promise.all([
      fetch(`${BASE}/stats/dashboard`, { headers: { Authorization: `Bearer ${tenantToken}` } }),
      fetch(`${BASE}/users`, { headers: { Authorization: `Bearer ${tenantToken}` } }),
      fetch(`${BASE}/tenants`, { headers: { Authorization: `Bearer ${tenantToken}` } }),
    ]);

    const report = {
      timestamp: new Date().toISOString(),
      environment: {
        node: process.version,
        platform: `${os.platform()} ${os.arch()}`,
        cpuModel: os.cpus()[0]?.model || 'unknown',
        cpuCores: os.cpus().length,
        totalMemoryGb: Number((os.totalmem() / 1024 / 1024 / 1024).toFixed(1)),
        dbEngine: health.db,
        datasetNote: 'Dữ liệu mẫu chuẩn (14 phòng, 11 người thuê, 11 hợp đồng, 30 hóa đơn)',
      },
      stages: [stage50, stage100],
      securityNfr10: {
        tenantBlockedWith403: rbacChecks.every((r) => r.status === 403),
        statuses: rbacChecks.map((r) => r.status),
      },
    };

    console.log(JSON.stringify(report, null, 2));
  } finally {
    server.kill();
    setTimeout(() => {
      fs.rmSync(PG_DIR, { recursive: true, force: true });
      fs.rmSync(METRICS_FILE, { force: true });
    }, 500);
  }
}
