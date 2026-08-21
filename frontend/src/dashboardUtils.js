/**
 * Groups an array of records by a date string (YYYY-MM-DD) derived from created_at.
 * Records without created_at (pre-existing data from before this field existed)
 * are counted under "Unknown" and excluded from the timeline chart.
 */
export function groupByDay(records) {
  const counts = {};
  records.forEach((r) => {
    if (!r.created_at) return;
    const day = r.created_at.slice(0, 10); // "2026-08-20T..." -> "2026-08-20"
    counts[day] = (counts[day] || 0) + 1;
  });
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}

export function formatRelativeDate(isoString) {
  if (!isoString) return "Unknown date";
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}