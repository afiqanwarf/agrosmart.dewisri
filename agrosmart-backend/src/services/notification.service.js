import { pool } from "../config/db.js";
import { getRealtimeWeather } from "./weather.service.js";

function localYmd() {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function daysBetweenYmd(a, b) {
  return Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 86400000);
}

async function buildWeatherNotif(locationId, lat, lon, label) {
  try {
    const w = await getRealtimeWeather({ locationId, lat, lon, label });
    const today = w.forecast?.[0];
    const todayDate = today?.date || localYmd();
    const rainChance = today?.rainChance ?? 0;

    if (w.current.icon === "rain" || rainChance >= 60) {
      return {
        key: `weather-rain-${todayDate}`,
        type: "weather",
        title: `Waspada hujan di ${w.location.name}`,
        text: `Kondisi ${w.current.label.toLowerCase()} (${w.current.temp}°C), peluang hujan ${rainChance}%. Periksa drainase polybag dan tunda penyiraman.`,
        link: "/cuaca",
        createdAt: w.updatedAt,
      };
    }
    if (w.current.uvIndex >= 7) {
      return {
        key: `weather-uv-${todayDate}`,
        type: "weather",
        title: `Cuaca terik di ${w.location.name}`,
        text: `Suhu ${w.current.temp}°C dengan indeks UV ${w.current.uvIndex} (${w.current.uvLabel}). Siram pagi & sore serta lindungi bibit muda.`,
        link: "/cuaca",
        createdAt: w.updatedAt,
      };
    }
    return {
      key: `weather-info-${todayDate}`,
      type: "weather",
      title: `Cuaca hari ini di ${w.location.name}`,
      text: `${w.current.label}, ${w.current.temp}°C, kelembapan ${w.current.humidity}%. Cek saran penyiraman tanamanmu.`,
      link: "/cuaca",
      createdAt: w.updatedAt,
    };
  } catch {
    return null;
  }
}

async function buildCareNotif(userId) {
  const today = localYmd();

  const [plants] = await pool.query(
    `SELECT p.id, p.name, p.fertilize_every AS fertilizeEvery, p.pest_check_every AS pestCheckEvery
     FROM user_plants up JOIN plants p ON p.id = up.plant_id WHERE up.user_id = ?`,
    [userId]
  );
  const [careLogs] = await pool.query(
    `SELECT plant_id AS plantId, task_id AS taskId, DATE_FORMAT(done_on, '%Y-%m-%d') AS doneOn
     FROM care_logs WHERE user_id = ?`,
    [userId]
  );
  const doneMap = Object.fromEntries(careLogs.map((l) => [`${l.plantId}:${l.taskId}`, l.doneOn]));

  const dueNames = new Set();
  let dueCount = 0;
  for (const p of plants) {
    const tasks = [
      { id: "pupuk", every: p.fertilizeEvery },
      { id: "hama", every: p.pestCheckEvery },
      { id: "gulma", every: 7 },
    ];
    for (const t of tasks) {
      const last = doneMap[`${p.id}:${t.id}`];
      if (!last || (last !== today && daysBetweenYmd(last, today) >= t.every)) {
        dueCount++;
        dueNames.add(p.name);
      }
    }
  }

  const [plans] = await pool.query(
    `SELECT id, plant, disease, DATE_FORMAT(start_date, '%Y-%m-%d') AS startDate, duration_days AS durationDays, steps
     FROM care_plans WHERE user_id = ?`,
    [userId]
  );
  const [planLogs] = await pool.query(
    `SELECT l.plan_id AS planId, l.step_id AS stepId, DATE_FORMAT(l.done_on, '%Y-%m-%d') AS doneOn
     FROM care_plan_logs l JOIN care_plans p ON p.id = l.plan_id WHERE p.user_id = ?`,
    [userId]
  );
  const planDoneMap = Object.fromEntries(planLogs.map((l) => [`${l.planId}:${l.stepId}`, l.doneOn]));

  for (const plan of plans) {
    const elapsed = daysBetweenYmd(plan.startDate, today) + 1;
    if (elapsed > plan.durationDays) continue;
    let steps = [];
    try { steps = JSON.parse(plan.steps); } catch { steps = []; }
    for (const s of steps) {
      const last = planDoneMap[`${plan.id}:${s.id}`];
      if (!last || (last !== today && daysBetweenYmd(last, today) >= s.everyDays)) {
        dueCount++;
        dueNames.add(plan.plant);
      }
    }
  }

  if (dueCount === 0) return null;
  const list = [...dueNames].slice(0, 3).join(", ");
  return {
    key: `care-due-${today}-${dueCount}`,
    type: "care",
    title: `${dueCount} tugas perawatan jatuh tempo hari ini`,
    text: `Periksa dan catat perawatan untuk ${list}${dueNames.size > 3 ? ", dan lainnya" : ""}.`,
    link: "/perawatan",
    createdAt: new Date().toISOString(),
  };
}

export async function listNotifications(userId, weatherQuery = {}) {
  const [weatherNotif, careNotif, [replies], [recentDiscussions], [recentDiagnoses], [readRows]] = await Promise.all([
    buildWeatherNotif(weatherQuery.location, weatherQuery.lat, weatherQuery.lon, weatherQuery.label),
    buildCareNotif(userId),
    pool.query(
      `SELECT c.id, c.body, c.created_at AS createdAt, d.id AS discussionId, d.title AS discussionTitle, u.name AS authorName
       FROM comments c
       JOIN discussions d ON d.id = c.discussion_id
       JOIN users u ON u.id = c.user_id
       WHERE d.user_id = ? AND c.user_id != ?
       ORDER BY c.created_at DESC LIMIT 5`,
      [userId, userId]
    ),
    pool.query(
      `SELECT d.id, d.title, d.tag, d.created_at AS createdAt, u.name AS authorName
       FROM discussions d JOIN users u ON u.id = d.user_id
       WHERE d.user_id != ?
       ORDER BY d.created_at DESC LIMIT 3`,
      [userId]
    ),
    pool.query(
      `SELECT id, plant, disease, healthy, confidence, created_at AS createdAt
       FROM diagnoses WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 3`,
      [userId]
    ),
    pool.query("SELECT notif_key AS notifKey, dismissed FROM notification_reads WHERE user_id = ?", [userId]),
  ]);

  const statusMap = new Map(readRows.map((r) => [r.notifKey, !!r.dismissed]));
  const items = [];

  if (weatherNotif) items.push(weatherNotif);
  if (careNotif) items.push(careNotif);

  for (const r of replies) {
    const preview = r.body.length > 70 ? `${r.body.slice(0, 70)}…` : r.body;
    items.push({
      key: `comment-${r.id}`,
      type: "community",
      title: `${r.authorName} membalas diskusimu`,
      text: `"${preview}" pada "${r.discussionTitle}"`,
      link: `/diskusi/${r.discussionId}`,
      createdAt: new Date(r.createdAt).toISOString(),
    });
  }

  if (replies.length === 0) {
    for (const d of recentDiscussions) {
      items.push({
        key: `discussion-${d.id}`,
        type: "community",
        title: `${d.tag} baru dari ${d.authorName}`,
        text: d.title,
        link: `/diskusi/${d.id}`,
        createdAt: new Date(d.createdAt).toISOString(),
      });
    }
  }

  for (const diag of recentDiagnoses) {
    items.push({
      key: `diagnosis-${diag.id}`,
      type: "diagnosis",
      title: `Diagnosis ${diag.plant}: ${diag.disease}`,
      text: diag.healthy
        ? `Tanaman terdeteksi sehat (${diag.confidence}% keyakinan).`
        : `Keyakinan AI ${diag.confidence}%. Klik untuk lihat penanganan & jadwal perawatan.`,
      link: `/diagnosis/hasil?id=${diag.id}`,
      createdAt: new Date(diag.createdAt).toISOString(),
    });
  }

  const visible = items
    .filter((item) => statusMap.get(item.key) !== true)
    .map((item) => ({
      ...item,
      unread: !statusMap.has(item.key),
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = visible.filter((i) => i.unread).length;
  return { items: visible, unreadCount, updatedAt: new Date().toISOString() };
}

export async function markRead(userId, keys) {
  const clean = (Array.isArray(keys) ? keys : [])
    .map((k) => (typeof k === "string" ? k.trim().slice(0, 80) : ""))
    .filter(Boolean)
    .slice(0, 50);
  if (clean.length === 0) return;

  const values = clean.map((k) => [userId, k]);
  await pool.query("INSERT IGNORE INTO notification_reads (user_id, notif_key) VALUES ?", [values]);
}

export async function dismissNotification(userId, key) {
  const clean = typeof key === "string" ? key.trim().slice(0, 80) : "";
  if (!clean) return;
  await pool.query(
    `INSERT INTO notification_reads (user_id, notif_key, dismissed) VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE dismissed = 1`,
    [userId, clean]
  );
}
