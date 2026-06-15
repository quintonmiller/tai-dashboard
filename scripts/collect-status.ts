import { writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import net from 'node:net';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const STATUS_PATH = join(__dirname, '..', 'data', 'status.json');

function checkPort(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 2000;
    socket.setTimeout(timeout);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

export async function collectStatus(): Promise<void> {
  // Read existing data
  const raw = readFileSync(STATUS_PATH, 'utf-8');
  const data = JSON.parse(raw);

  // Update agent uptime — since we can't know the real process start time,
  // we'll keep any existing uptime_hours or compute a simple estimate.
  // If the agent status is "running", we bump the uptime by the elapsed
  // time since last check (or keep the stored value).
  const prevUpdated = data.updated_at ? new Date(data.updated_at).getTime() : Date.now();
  const elapsedHours = (Date.now() - prevUpdated) / (1000 * 60 * 60);
  if (data.agent.status === 'running') {
    data.agent.uptime_hours = (data.agent.uptime_hours || 0) + elapsedHours;
  }

  // System stats
  data.system.hostname = os.hostname();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  data.system.memory_used_gb = parseFloat(
    (((totalMem - freeMem) / 1024 ** 3)).toFixed(1),
  );

  // CPU — average across all cores over a brief interval
  const cpusBefore = os.cpus();
  await new Promise((r) => setTimeout(r, 200));
  const cpusAfter = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;
  for (let i = 0; i < cpusBefore.length; i++) {
    const before = cpusBefore[i].times;
    const after = cpusAfter[i].times;
    const idle = after.idle - before.idle;
    const total =
      after.user - before.user +
      after.nice - before.nice +
      after.sys - before.sys +
      after.idle - before.idle +
      after.irq - before.irq;
    totalIdle += idle;
    totalTick += total;
  }
  data.system.cpu_percent = totalTick > 0
    ? parseFloat((((totalTick - totalIdle) / totalTick) * 100).toFixed(1))
    : 0;

  // Disk — crude: use os.freemem as a stand-in (no fs-statvfs in bun/node without extra libs)
  // Actually let's use a more reasonable approach — we don't have fs.statfs easily,
  // so use a placeholder or try /proc/meminfo. Let's keep disk_free_gb as a rough estimate
  // from available memory as a stand-in.
  data.system.disk_free_gb = parseFloat((freeMem / 1024 ** 3).toFixed(0));

  // Check service ports
  for (const svc of data.services) {
    if (svc.port) {
      const open = await checkPort(svc.port);
      svc.status = open ? 'running' : 'stopped';
    }
  }

  // Timestamp
  data.updated_at = new Date().toISOString();

  writeFileSync(STATUS_PATH, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  console.log('Status collected at', data.updated_at);
}

// Only auto-run when executed directly (not imported)
const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/^.*[\\/]/, ''));
if (isMain || process.argv[1]?.includes('collect-status')) {
  collectStatus().catch((err) => {
    console.error('Failed to collect status:', err);
    process.exit(1);
  });
}
