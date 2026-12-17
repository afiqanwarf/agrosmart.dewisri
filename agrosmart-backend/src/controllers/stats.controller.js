import * as Stats from "../models/stats.model.js";

export async function mine(req, res) {
  res.json(await Stats.forUser(req.user.id));
}
