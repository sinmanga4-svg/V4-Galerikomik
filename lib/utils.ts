export function formatTimeAgo(dateInput?: string | number | Date): string {
  if (!dateInput) return '';
  try {
    let parsed: any = dateInput;
    if (typeof dateInput === 'number' && dateInput > 0 && dateInput < 1e11) {
      parsed = dateInput * 1000;
    } else if (typeof dateInput === 'string' && /^\d{9,11}$/.test(dateInput.trim())) {
      parsed = parseInt(dateInput.trim(), 10) * 1000;
    }
    const date = new Date(parsed);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffMins < 1) return '1 min';
    if (diffMins < 60) return `${diffMins} min`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
    if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''}`;
    return `${diffYears} year${diffYears > 1 ? 's' : ''}`;
  } catch {
    return '';
  }
}

export function formatNumber(num?: number | string): string {
  if (!num) return '0';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}
