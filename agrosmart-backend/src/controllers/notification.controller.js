import * as Notification from "../services/notification.service.js";

export async function list(req, res) {
  const { location, lat, lon, label } = req.query;
  res.json(await Notification.listNotifications(req.user.id, { location, lat, lon, label }));
}

export async function markRead(req, res) {
  await Notification.markRead(req.user.id, req.body?.keys);
  res.json({ ok: true });
}

export async function dismiss(req, res) {
  await Notification.dismissNotification(req.user.id, req.body?.key);
  res.json({ ok: true });
}
