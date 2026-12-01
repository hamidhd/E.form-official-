import { Person, PERSONNEL_LIST } from './personnelData';

/**
 * تجمیع پرسنل سفارشی/جدید و پرسنل پایه کارخانه بدون تکرار کد پرسنلی
 */
export function mergePersonnelLists(
  customOrDbPersonnel: Person[],
  includeBaseFallback = true
): Person[] {
  const customFirst = customOrDbPersonnel.filter(p => p.isCustom);
  const restFromDb = customOrDbPersonnel.filter(p => !p.isCustom);

  if (!includeBaseFallback) {
    return [...customFirst, ...restFromDb];
  }

  const knownCodes = new Set(customOrDbPersonnel.map(p => p.code));
  const missingBase = PERSONNEL_LIST.filter(p => !knownCodes.has(p.code));
  return [...customFirst, ...restFromDb, ...missingBase];
}

/**
 * تفکیک نام و نام خانوادگی از نام کامل
 */
export function splitFullName(fullName: string): { fname: string; lname: string } {
  const trimmed = (fullName || '').trim();
  if (!trimmed) return { fname: '', lname: '' };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return { fname: parts[0], lname: '' };
  }
  const fname = parts[0];
  const lname = parts.slice(1).join(' ');
  return { fname, lname };
}

/**
 * تولید کد پرسنلی پیشنهادی برای پرسنل جدید
 */
export function generateNextPersonnelCode(allPersonnel: Person[]): string {
  let maxCode = 22350;
  allPersonnel.forEach(p => {
    const num = parseInt(p.code, 10);
    if (!isNaN(num) && num > maxCode && num < 99999) {
      maxCode = num;
    }
  });
  return (maxCode + 1).toString();
}
