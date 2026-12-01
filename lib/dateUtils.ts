/**
 * Utility to get current date in Solar Hijri (Shamsi / Persian) calendar format.
 */
export function getTodayShamsiDate(): string {
  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(new Date());
  } catch {
    return '1403/05/22';
  }
}
