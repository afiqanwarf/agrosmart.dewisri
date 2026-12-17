import { getRealtimeWeather } from "../services/weather.service.js";

export async function current(req, res) {
  const { location, lat, lon, label } = req.query;
  const data = await getRealtimeWeather({ locationId: location, lat, lon, label });
  res.json(data);
}
