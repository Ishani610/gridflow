export const CATEGORIES = ['power_outage', 'voltage_fluctuation', 'transformer_fault', 'damaged_equipment', 'other'];
export const STATUSES = ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected'];

/**
 * Which statuses an administrator may choose next. "assigned" is absent because
 * it is only ever reached by assigning a team.
 */
export const TRANSITIONS = {
  submitted: ['under_review', 'rejected'],
  under_review: ['rejected'],
  assigned: ['in_progress', 'under_review', 'rejected'],
  in_progress: ['resolved', 'under_review'],
  resolved: ['in_progress'],
  rejected: ['under_review'],
};

/** Statuses in which a team can be assigned or changed. */
export const ASSIGNABLE = ['submitted', 'under_review', 'assigned', 'in_progress'];
