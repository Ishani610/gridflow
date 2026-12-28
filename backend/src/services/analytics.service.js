import * as analytics from '../models/analytics.model.js';
import { STATUSES } from '../config/constants.js';

const DAY = 86_400_000;
const SPREAD = ['Under 4 h', '4 to 12 h', '12 to 24 h', '1 to 3 days', 'Over 3 days'];

export async function overview(offset = 0, days = 30) {
  const todayLocal = Math.floor((Date.now() - offset * 60_000) / DAY) * DAY;
  const firstLocal = todayLocal - (days - 1) * DAY;
  const [statusRows, byCategory, byArea, resolution, resolutionByCategory, spreadRows, dayRows] = await Promise.all([
    analytics.byStatus(), analytics.byCategory(), analytics.byArea(), analytics.resolutionSummary(),
    analytics.resolutionByCategory(), analytics.resolutionSpread(), analytics.perDay(new Date(firstLocal + offset * 60_000), offset),
  ]);
  const count = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const row of statusRows) count[row.status] = row.count;
  const perDay = Object.fromEntries(dayRows.map((row) => [row.day, row.count]));
  return {
    totals: {
      total: Object.values(count).reduce((a, b) => a + b, 0),
      pending: count.submitted + count.under_review,
      assigned: count.assigned,
      inProgress: count.in_progress,
      resolved: count.resolved,
      rejected: count.rejected,
    },
    byStatus: STATUSES.map((status) => ({ status, count: count[status] })),
    byCategory,
    byArea,
    resolution,
    resolutionByCategory,
    resolutionSpread: SPREAD.map((label, bucket) => ({ label, count: spreadRows.find((r) => r.bucket === bucket)?.count ?? 0 })),
    perDay: Array.from({ length: days }, (_, i) => {
      const day = new Date(firstLocal + i * DAY).toISOString().slice(0, 10);
      return { day, count: perDay[day] ?? 0 };
    }),
  };
}
