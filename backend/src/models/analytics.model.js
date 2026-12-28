import { pool } from '../config/db.js';

const HOURS = 'TIMESTAMPDIFF(MINUTE, created_at, resolved_at) / 60';
const all = async (sql, params = []) => (await pool.query(sql, params))[0];

export const byStatus = () => all('SELECT status, COUNT(*) AS count FROM complaints GROUP BY status');

export const byCategory = () => all('SELECT category, COUNT(*) AS count FROM complaints GROUP BY category ORDER BY count DESC, category');

export const byArea = () => all(
  `SELECT MIN(area) AS area, COUNT(*) AS total,
     CAST(SUM(status IN ('submitted','under_review','assigned','in_progress')) AS SIGNED) AS open,
     CAST(SUM(status = 'resolved') AS SIGNED) AS resolved,
     ROUND(AVG(IF(status = 'resolved', ${HOURS}, NULL)), 1) AS avgHours
   FROM complaints GROUP BY complaints.area ORDER BY total DESC, MIN(area) LIMIT 100`);

export const resolutionByCategory = () => all(
  `SELECT category, COUNT(*) AS resolved, ROUND(AVG(${HOURS}), 1) AS avgHours
   FROM complaints WHERE status = 'resolved' GROUP BY category ORDER BY avgHours DESC`);

export const resolutionSummary = async () => (await all(
  `SELECT COUNT(*) AS resolved, ROUND(AVG(${HOURS}), 1) AS avgHours, ROUND(MIN(${HOURS}), 1) AS fastestHours, ROUND(MAX(${HOURS}), 1) AS slowestHours
   FROM complaints WHERE status = 'resolved'`))[0];

export const resolutionSpread = () => all(
  `SELECT bucket, COUNT(*) AS count FROM (
     SELECT CASE WHEN h < 4 THEN 0 WHEN h < 12 THEN 1 WHEN h < 24 THEN 2 WHEN h < 72 THEN 3 ELSE 4 END AS bucket
     FROM (SELECT ${HOURS} AS h FROM complaints WHERE status = 'resolved') hours
   ) buckets GROUP BY bucket ORDER BY bucket`);

/** Complaints filed per day, in the viewer's time zone, since `start` (UTC instant). */
export const perDay = (start, offsetMinutes) => all(
  `SELECT day, COUNT(*) AS count FROM (
     SELECT DATE_FORMAT(DATE_SUB(created_at, INTERVAL ? MINUTE), '%Y-%m-%d') AS day FROM complaints WHERE created_at >= ?
   ) days GROUP BY day ORDER BY day`, [offsetMinutes, start]);
