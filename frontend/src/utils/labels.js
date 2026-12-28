export const CATEGORY = {
  power_outage: 'Power outage',
  voltage_fluctuation: 'Voltage fluctuation',
  transformer_fault: 'Transformer fault',
  damaged_equipment: 'Damaged electrical equipment',
  other: 'Other electrical issue',
};
export const STATUS = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};
export const options = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : '');
export const formatDate = (value) => (value ? date.format(new Date(value)) : '');
export const formatHours = (hours) => {
  if (hours == null) return 'No data';
  if (hours < 0.1) return 'Under 0.1 h';
  return hours >= 48 ? `${(hours / 24).toFixed(1)} days` : `${hours} h`;
};
/** Value for a datetime-local input, in the viewer's own time zone. */
export const localInputValue = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
