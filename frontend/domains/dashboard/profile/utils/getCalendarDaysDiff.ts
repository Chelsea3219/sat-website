const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** Calendar-day number for a date as seen in `timeZone`.
 *  Date-only strings ("2026-11-02") are taken as that exact date, with no timezone shift. */
function toCalendarDay(value: string | Date, timeZone: string): number {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [y, m, d] = value.split('-').map(Number);
        return Date.UTC(y, m - 1, d) / MS_PER_DAY;
    }
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
    }).formatToParts(new Date(value));
    const get = (type: string) => Number(parts.find(p => p.type === type)!.value);
    return Date.UTC(get('year'), get('month') - 1, get('day')) / MS_PER_DAY;
}

export function getCalendarDaysDiff(
    start: string | Date,
    end: string | Date,
    timeZone = 'UTC',
): number {
    return toCalendarDay(end, timeZone) - toCalendarDay(start, timeZone);
}