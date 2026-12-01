import { FormDataState } from '@/components/FormA4';
import { Person, PERSONNEL_LIST } from './personnelData';
import { DEPARTMENT_HAZARD_MAP, HAZARD_LABELS } from './hazardsData';
import { getTodayShamsiDate } from './dateUtils';
import {
  INITIAL_AUDIOMETRY_STATE,
  AudiometryDataState,
} from '@/components/AudiometryFormA4';
import { EarThresholds } from '@/components/AudiogramChart';
import {
  INITIAL_MEDICAL_HISTORY_STATE,
  INITIAL_PHYSICAL_EXAM_STATE,
  INITIAL_PARACLINICAL_STATE,
  INITIAL_FINAL_OPINION_STATE,
} from './occupationalExamTypes';

export type FitnessStatusType = 'fit' | 'conditional' | 'unfit' | 'referral';

export interface RecordSummary {
  fitnessStatus: FitnessStatusType;
  fitnessSummaryText: string;
  doctorName: string;
  medicalCouncilCode: string;
  bloodPressure: string;
  bmi: string;
  hearingStatus: {
    rightPta: number | null;
    leftPta: number | null;
    hasNoiseLoss: boolean;
    label: string;
  };
  spirometryPattern: string;
}

export interface PersonnelArchiveRecord {
  id: string; // e.g. "rec_22005_1404_periodic"
  personCode: string;
  personName: string;
  nationalId: string;
  dept: string;
  jobtitle: string;
  recordTitle: string; // e.g. "معاینات دوره‌ای سال ۱۴۰۴" یا "معاینات بدو استخدام"
  examDate: string; // تاریخ معاینه شمسی e.g. "1404/07/20"
  examType: 'initial' | 'periodic' | 'special';
  periodicTurn?: string; // مثلاً "نوبت اول" یا "سالانه"
  tags?: string[];
  notes?: string;
  summary: RecordSummary;
  createdAt: string; // تاریخ ثبت شمسی یا زمان
  updatedAt: string;
  data: FormDataState;
}

export const STORAGE_KEY_ARCHIVE = 'danial_steel_personnel_archive_records_v2';
export const STORAGE_KEY_ACTIVE_RECORD_ID = 'danial_steel_active_record_id_v2';
export const STORAGE_KEY_LEGACY_MAP = 'danial_steel_personnel_forms_map_v1';

/**
 * استخراج خلاصه وضعیت شاغل از اطلاعات فرم ۵ صفحه‌ای
 */
export function extractRecordSummary(data: FormDataState): RecordSummary {
  let status: FitnessStatusType = 'fit';
  if (data?.finalOpinion?.fitnessResult === 'unfit') {
    status = 'unfit';
  } else if (data?.finalOpinion?.fitnessResult === 'conditional') {
    status = 'conditional';
  } else if (data?.finalOpinion?.fitnessResult === 'fit') {
    status = 'fit';
  } else if (data?.finalOpinion?.referrals && data.finalOpinion.referrals.some(r => r.referralReason?.trim() || r.specialtyType?.trim())) {
    status = 'referral';
  } else if (data?.paraclinical?.fitness?.status) {
    status = data.paraclinical.fitness.status;
  }

  const doctorName = data?.finalOpinion?.doctorName || 'دکتر محمد حقیقت';
  const medicalCouncilCode = data?.finalOpinion?.healthExamCode || '142850';
  const fitnessSummaryText =
    data?.finalOpinion?.medicalRecommendations ||
    data?.expertOpinion ||
    'تناسب با شغل مورد نظر احراز گردید.';

  let bloodPressure = '120/80';
  if (data?.physicalExam?.vitalSigns?.systolicBp && data?.physicalExam?.vitalSigns?.diastolicBp) {
    bloodPressure = `${data.physicalExam.vitalSigns.systolicBp}/${data.physicalExam.vitalSigns.diastolicBp}`;
  }

  let bmi = '24.2';
  if (data?.physicalExam?.vitalSigns?.bmi) {
    bmi = data.physicalExam.vitalSigns.bmi;
  }

  const audio = data?.audiometry;
  const calcPta = (thresholds?: EarThresholds) => {
    if (!thresholds) return null;
    const vals = [thresholds.hz500, thresholds.hz1000, thresholds.hz2000]
      .map(v => (v ? parseFloat(v) : NaN))
      .filter(v => !isNaN(v));
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  };

  const rightPta = calcPta(audio?.rightAC);
  const leftPta = calcPta(audio?.leftAC);
  const right4k = audio?.rightAC?.hz4000 ? parseFloat(audio.rightAC.hz4000) : NaN;
  const left4k = audio?.leftAC?.hz4000 ? parseFloat(audio.leftAC.hz4000) : NaN;
  const hasNoiseLoss = Boolean(
    audio?.nihlNotch === 'yes' ||
    (audio?.rightDiagnosis && audio.rightDiagnosis.includes('نویز')) ||
    (audio?.leftDiagnosis && audio.leftDiagnosis.includes('نویز')) ||
    (!isNaN(right4k) && right4k >= 35) ||
    (!isNaN(left4k) && left4k >= 35)
  );

  let hearingLabel = 'طبیعی';
  if (hasNoiseLoss) {
    hearingLabel = 'افت ناشی از نویز (NIHL)';
  } else if ((rightPta && rightPta > 25) || (leftPta && leftPta > 25)) {
    hearingLabel = 'افت شنوایی خفیف تا متوسط';
  }

  const spirometryPattern =
    data?.paraclinical?.spirometry?.pattern ||
    data?.finalOpinion?.medicalRecommendations?.includes('تنفسی')
      ? 'انسدادی خفیف'
      : 'نرمال';

  return {
    fitnessStatus: status,
    fitnessSummaryText,
    doctorName,
    medicalCouncilCode,
    bloodPressure,
    bmi,
    hearingStatus: {
      rightPta,
      leftPta,
      hasNoiseLoss,
      label: hearingLabel,
    },
    spirometryPattern,
  };
}

/**
 * ایجاد فرم اولیه برای یک شخص
 */
export function buildInitialFormDataForPerson(
  person: Person,
  examType: 'initial' | 'periodic' | 'special' = 'periodic',
  examDate = getTodayShamsiDate(),
  turn = 'نوبت سالانه'
): FormDataState {
  const deptInfo = DEPARTMENT_HAZARD_MAP[person.dept] || null;
  const curHazardsObj: Record<string, boolean> = {};
  if (deptInfo && deptInfo.h) {
    deptInfo.h.forEach(hazardKey => {
      curHazardsObj[hazardKey] = true;
    });
  }

  let notesText = '';
  if (deptInfo && deptInfo.h && deptInfo.h.length > 0) {
    const hazardNames = deptInfo.h.map(k => HAZARD_LABELS[k] || k).join('، ');
    notesText = `عوامل زیان‌آور شناسایی‌شده در واحد «${person.dept}»: ${hazardNames}. نتایج پایش‌های آلاینده‌سنجی نشان‌دهنده لزوم کاربرد منظم وسایل حفاظت فردی و کنترل‌های فنی است.`;
  }

  let opinionText = '';
  if (deptInfo) {
    opinionText = `${deptInfo.exp}\n\nتوصیه‌های کنترلی و بهداشتی:\n${deptInfo.rec}`;
  }

  return {
    examType,
    periodicTurn: turn,
    examDate,
    fileNumber: person.code,
    employeeId: person.code,
    fullName: `${person.fname} ${person.lname}`,
    fatherName: person.fatherName || '',
    gender: person.gender === 'مونث' ? 'female' : 'male',
    marital: person.marital?.includes('مجرد') ? 'single' : 'married',
    childrenCount: person.children || '0',
    birthYear: person.bdate || '',
    nationalId: person.natid,
    militaryStatus: 'served',
    militaryBranch: 'نیروی زمینی',
    exemptionReason: '',
    workplaceAddress: 'شهرک صنعتی شرق بلوار جمهوری نبش میدان نبوت شرکت دانیال استیل',
    curJobTitle: person.jobtitle || '',
    curJobDuty: person.dept || '',
    curJobStartDate: person.startDate || '',
    curJobEndDate: '',
    curJobChangeReason: '',
    prvJobTitle: '',
    prvJobDuty: '',
    prvJobStartDate: '',
    prvJobEndDate: '',
    prvJobChangeReason: '',
    curHazards: curHazardsObj,
    prvHazards: {},
    previousJobHazards: '',
    hazardNotes: notesText,
    expertOpinion: opinionText,
    expertName: 'حمید رفیعیان',
    signDate: examDate,
    audiometry: {
      ...INITIAL_AUDIOMETRY_STATE,
      testerName: 'حمید رفیعیان',
      audioExamDate: examDate,
      signDate: examDate,
    },
    medicalHistory: INITIAL_MEDICAL_HISTORY_STATE,
    physicalExam: INITIAL_PHYSICAL_EXAM_STATE,
    paraclinical: INITIAL_PARACLINICAL_STATE,
    finalOpinion: INITIAL_FINAL_OPINION_STATE,
  };
}

/**
 * ایجاد سوابق پیش‌فرض (قدیمی و جدید) برای نمونه‌ای از پرسنل
 * تا آرشیو بلافاصله با پرونده‌های واقعی سال‌های گذشته (۱۴۰۲، ۱۴۰۳ و ۱۴۰۴) قابل مشاهده و مرور باشد
 */
export function generateDefaultSeedArchive(): PersonnelArchiveRecord[] {
  const seedRecords: PersonnelArchiveRecord[] = [];
  const selectedEmployees = PERSONNEL_LIST.slice(0, 16); // ۱۶ پرسنل از واحدهای مختلف شرکت

  // ماه‌ها و روزهای نمونه برای ایجاد روند ماهانه واقعی در آمار
  const months1402 = ['02/10', '03/15', '05/20', '06/25', '07/12', '08/18', '09/05', '10/14'];
  const months1403 = ['01/22', '02/18', '04/05', '05/15', '06/20', '07/10', '08/24', '10/08', '11/12'];
  const months1404 = ['01/15', '02/20', '03/10', '04/18', '05/08', '06/14', '07/20', '08/02'];

  selectedEmployees.forEach((person, idx) => {
    // وضعیت سلامت متنوع برای تست دقیق نمودارها
    let fitnessStatus: 'fit' | 'conditional' | 'referral' | 'unfit' = 'fit';
    let recommendations = 'تناسب کامل با شغل احراز گردید. استفاده مستمر از وسایل حفاظت فردی مصوب.';
    let systolic = '120';
    let diastolic = '80';
    let bmiVal = '24.2';
    let hasNihl = false;

    if (idx % 5 === 1) {
      fitnessStatus = 'conditional';
      recommendations = 'مشروط: لزوم استفاده اجباری از گوشی ایرپلاگ دوبل در محیط پرس و محدودیت حمل بار بیش از ۱۵ کیلوگرم.';
      systolic = '130';
      diastolic = '85';
      bmiVal = '27.4';
      hasNihl = true;
    } else if (idx % 7 === 2) {
      fitnessStatus = 'referral';
      recommendations = 'ارجاع به متخصص قلب و عروق جهت کنترل پرفشاری خون و بازسنجی پس از درمان دارویی.';
      systolic = '150';
      diastolic = '95';
      bmiVal = '31.2';
    } else if (idx === 11) {
      fitnessStatus = 'unfit';
      recommendations = 'عدم تناسب در شغل پرسکاری سنگین به دلیل دیسکوپاتی کمری؛ پیشنهاد تغییر شغل به واحد سبک‌تر.';
      systolic = '135';
      diastolic = '85';
      bmiVal = '29.0';
    }

    // ۱. پرونده سال ۱۴۰۲
    const date1402 = `1402/${months1402[idx % months1402.length]}`;
    const form1402 = buildInitialFormDataForPerson(person, 'periodic', date1402, 'سال ۱۴۰۲');
    form1402.finalOpinion = {
      ...form1402.finalOpinion!,
      fitnessResult: idx % 6 === 1 ? 'conditional' : 'fit',
      doctorName: 'دکتر محمد حقیقت',
      medicalRecommendations: recommendations,
    };
    if (form1402.physicalExam?.vitalSigns) {
      form1402.physicalExam.vitalSigns.systolicBp = systolic;
      form1402.physicalExam.vitalSigns.diastolicBp = diastolic;
      form1402.physicalExam.vitalSigns.bmi = bmiVal;
    }
    seedRecords.push({
      id: `rec_${person.code}_1402_periodic`,
      personCode: person.code,
      personName: `${person.fname} ${person.lname}`,
      nationalId: person.natid,
      dept: person.dept,
      jobtitle: person.jobtitle,
      recordTitle: `معاینات دوره‌ای سال ۱۴۰۲`,
      examDate: date1402,
      examType: 'periodic',
      periodicTurn: 'سال ۱۴۰۲',
      notes: 'پرونده بایگانی‌شده معاینات سلامت شغلی سال ۱۴۰۲',
      summary: extractRecordSummary(form1402),
      createdAt: date1402,
      updatedAt: date1402,
      data: form1402,
    });

    // ۲. پرونده سال ۱۴۰۳
    const date1403 = `1403/${months1403[idx % months1403.length]}`;
    const form1403 = buildInitialFormDataForPerson(person, 'periodic', date1403, 'سال ۱۴۰۳');
    const res1403: 'fit' | 'conditional' | 'unfit' =
      fitnessStatus === 'referral'
        ? 'conditional'
        : fitnessStatus;
    form1403.finalOpinion = {
      ...form1403.finalOpinion!,
      fitnessResult: res1403,
      referrals:
        fitnessStatus === 'referral'
          ? [
              {
                id: 1,
                date: date1403,
                referralReason: 'کنترل پرفشاری خون و بررسی‌های تکمیلی',
                specialtyType: 'متخصص قلب و عروق',
                referralResult: 'تحت درمان دارویی',
              },
            ]
          : [],
      doctorName: 'دکتر محمد حقیقت',
      medicalRecommendations: recommendations,
    };
    if (form1403.physicalExam?.vitalSigns) {
      form1403.physicalExam.vitalSigns.systolicBp = systolic;
      form1403.physicalExam.vitalSigns.diastolicBp = diastolic;
      form1403.physicalExam.vitalSigns.bmi = bmiVal;
    }
    if (form1403.audiometry) {
      form1403.audiometry.rightAC = {
        hz500: '15',
        hz1000: '15',
        hz2000: '15',
        hz4000: (hasNihl ? 45 : 20 + (idx % 3) * 5).toString(),
      };
      form1403.audiometry.leftAC = {
        hz500: '10',
        hz1000: '15',
        hz2000: '15',
        hz4000: (hasNihl ? 40 : 15 + (idx % 2) * 5).toString(),
      };
      form1403.audiometry.nihlNotch = hasNihl ? 'yes' : 'no';
      form1403.audiometry.rightDiagnosis = hasNihl ? 'افت ناشی از نویز (NIHL)' : 'طبیعی';
      form1403.audiometry.leftDiagnosis = hasNihl ? 'افت ناشی از نویز (NIHL)' : 'طبیعی';
    }
    seedRecords.push({
      id: `rec_${person.code}_1403_periodic`,
      personCode: person.code,
      personName: `${person.fname} ${person.lname}`,
      nationalId: person.natid,
      dept: person.dept,
      jobtitle: person.jobtitle,
      recordTitle: `معاینات دوره‌ای سال ۱۴۰۳`,
      examDate: date1403,
      examType: 'periodic',
      periodicTurn: 'سال ۱۴۰۳',
      notes: 'معاینات دوره‌ای سلامت شغلی سال ۱۴۰۳ - پایش عوامل زیان‌آور محیط کار',
      summary: extractRecordSummary(form1403),
      createdAt: date1403,
      updatedAt: date1403,
      data: form1403,
    });

    // ۳. پرونده جدید سال جاری (۱۴۰۴)
    const date1404 = `1404/${months1404[idx % months1404.length]}`;
    const form1404 = buildInitialFormDataForPerson(person, 'periodic', date1404, 'سال ۱۴۰۴');
    const res1404: 'fit' | 'conditional' | 'unfit' =
      fitnessStatus === 'referral'
        ? 'conditional'
        : fitnessStatus;
    form1404.finalOpinion = {
      ...form1404.finalOpinion!,
      fitnessResult: res1404,
      referrals:
        fitnessStatus === 'referral'
          ? [
              {
                id: 1,
                date: date1404,
                referralReason: 'کنترل پرفشاری خون و بررسی‌های تکمیلی',
                specialtyType: 'متخصص قلب و عروق',
                referralResult: 'تحت درمان دارویی',
              },
            ]
          : [],
      doctorName: 'دکتر محمد حقیقت',
      medicalRecommendations: recommendations,
    };
    if (form1404.physicalExam?.vitalSigns) {
      form1404.physicalExam.vitalSigns.systolicBp = systolic;
      form1404.physicalExam.vitalSigns.diastolicBp = diastolic;
      form1404.physicalExam.vitalSigns.bmi = bmiVal;
    }
    if (form1404.audiometry && hasNihl) {
      form1404.audiometry.rightAC = { hz500: '20', hz1000: '20', hz2000: '25', hz4000: '50' };
      form1404.audiometry.leftAC = { hz500: '15', hz1000: '20', hz2000: '20', hz4000: '45' };
      form1404.audiometry.nihlNotch = 'yes';
      form1404.audiometry.rightDiagnosis = 'افت ناشی از نویز (NIHL)';
      form1404.audiometry.leftDiagnosis = 'افت ناشی از نویز (NIHL)';
    }
    seedRecords.push({
      id: `rec_${person.code}_1404_periodic`,
      personCode: person.code,
      personName: `${person.fname} ${person.lname}`,
      nationalId: person.natid,
      dept: person.dept,
      jobtitle: person.jobtitle,
      recordTitle: `معاینات دوره‌ای سال ۱۴۰۴ (پرونده جاری)`,
      examDate: date1404,
      examType: 'periodic',
      periodicTurn: 'نوبت اول ۱۴۰۴',
      notes: 'پرونده سلامت شغلی سال جاری - ثبت اطلاعات ۵ برگی استاندارد وزارت بهداشت',
      summary: extractRecordSummary(form1404),
      createdAt: date1404,
      updatedAt: date1404,
      data: form1404,
    });
  });

  return seedRecords;
}

/**
 * دریافت سوابق آرشیو (در صورت خالی بودن، تولید مجموعه نمونه اولیه برای راه‌اندازی سرور)
 * ذخیره‌سازی واقعی از طریق apiService و دیتابیس مرکزی انجام می‌شود.
 */
export function getArchiveRecords(records?: PersonnelArchiveRecord[]): PersonnelArchiveRecord[] {
  if (Array.isArray(records) && records.length > 0) {
    return records;
  }
  return generateDefaultSeedArchive();
}

/**
 * تابع کمکی بدون ذخیره محلی (جهت حفظ سازگاری داخلی)
 */
export function persistArchiveRecords(_records: PersonnelArchiveRecord[]): boolean {
  return true;
}

/**
 * ذخیره یا به‌روزرسانی یک رکورد در لیست آرشیو (Pure helper - persisted by apiService)
 */
export function saveOrUpdateArchiveRecord(
  record: PersonnelArchiveRecord,
  allRecords?: PersonnelArchiveRecord[]
): PersonnelArchiveRecord[] {
  const current = allRecords || [];
  const index = current.findIndex(r => r.id === record.id);
  let updatedList: PersonnelArchiveRecord[];

  const updatedRecord = {
    ...record,
    updatedAt: getTodayShamsiDate(),
    summary: extractRecordSummary(record.data),
  };

  if (index >= 0) {
    updatedList = [...current];
    updatedList[index] = updatedRecord;
  } else {
    updatedList = [updatedRecord, ...current];
  }

  return updatedList;
}

/**
 * پیدا کردن پرونده ثبت‌شده برای یک شخص در سال مشخص
 */
export function findExistingRecordForPersonAndYear(
  records: PersonnelArchiveRecord[],
  personCode: string,
  year: string,
  examType?: string
): PersonnelArchiveRecord | undefined {
  if (!personCode) return undefined;
  return records.find(r => {
    if (r.personCode !== personCode) return false;
    const rYear = r.examDate ? r.examDate.substring(0, 4) : '';
    const matchYear = !year || rYear === year;
    const matchType = !examType || r.examType === examType;
    return matchYear && matchType;
  });
}

/**
 * ذخیره هوشمند و یکپارچه پرونده ۶ صفحه‌ای برای شاغل:
 * اگر برای این شخص در این سال پرونده قبلاً وجود داشته باشد، همان پرونده را به‌روزرسانی می‌کند
 * تا از چندتکه شدن و ایجاد ۶ پرونده مجزا پس از تکمیل هر صفحه جلوگیری شود.
 */
export function saveOrConsolidateDossier(
  formData: FormDataState,
  options: {
    recordTitle?: string;
    examDate?: string;
    examType?: 'initial' | 'periodic' | 'special';
    periodicTurn?: string;
    notes?: string;
    activeRecordId?: string | null;
    forceNewRecord?: boolean;
    isUpdateExisting?: boolean;
    existingRecordId?: string;
  },
  allRecords?: PersonnelArchiveRecord[]
): {
  updatedList: PersonnelArchiveRecord[];
  savedRecord: PersonnelArchiveRecord;
  record: PersonnelArchiveRecord;
  isUpdated: boolean;
  isNew: boolean;
} {
  const current = allRecords || [];
  const code = formData.employeeId || formData.fileNumber || 'unknown';
  const examDate = options.examDate || formData.examDate || getTodayShamsiDate();
  const year = examDate.substring(0, 4);
  const examType = options.examType || formData.examType || 'periodic';
  const person = PERSONNEL_LIST.find(p => p.code === code);
  const today = getTodayShamsiDate();

  const isForcedNew = options.forceNewRecord === true || options.isUpdateExisting === false;
  const targetId = options.existingRecordId || options.activeRecordId;

  let targetRecord: PersonnelArchiveRecord | undefined;

  // ۱. بررسی بر اساس شناسه پرونده در حال ویرایش
  if (targetId && !isForcedNew) {
    targetRecord = current.find(r => r.id === targetId);
  }

  // ۲. در صورتی که شناسه ثبت نشده باشد، بررسی کن که آیا برای این شاغل در همین سال پرونده‌ای وجود دارد
  if (!targetRecord && !isForcedNew && code !== 'unknown') {
    targetRecord = findExistingRecordForPersonAndYear(current, code, year, examType);
  }

  const updatedFormData: FormDataState = {
    ...formData,
    examDate,
    examType,
    periodicTurn: options.periodicTurn !== undefined ? options.periodicTurn : (formData.periodicTurn || ''),
  };

  if (targetRecord) {
    // به‌روزرسانی پرونده موجود (یکپارچه‌سازی تمام ۶ صفحه در پرونده واحد شاغل)
    const updatedRecord: PersonnelArchiveRecord = {
      ...targetRecord,
      personCode: code,
      personName: formData.fullName || targetRecord.personName || (person ? `${person.fname} ${person.lname}` : 'شاغل'),
      nationalId: formData.nationalId || targetRecord.nationalId || person?.natid || '',
      dept: formData.curJobDuty || targetRecord.dept || person?.dept || '',
      jobtitle: formData.curJobTitle || targetRecord.jobtitle || person?.jobtitle || '',
      recordTitle: options.recordTitle || targetRecord.recordTitle || `معاینات ${examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'} سال ${year}`,
      examDate,
      examType,
      periodicTurn: options.periodicTurn !== undefined ? options.periodicTurn : targetRecord.periodicTurn,
      notes: options.notes !== undefined ? options.notes : targetRecord.notes,
      updatedAt: today,
      data: updatedFormData,
      summary: extractRecordSummary(updatedFormData),
    };

    const updatedList = saveOrUpdateArchiveRecord(updatedRecord, current);
    return {
      updatedList,
      savedRecord: updatedRecord,
      record: updatedRecord,
      isUpdated: true,
      isNew: false,
    };
  } else {
    // ایجاد پرونده جامع جدید
    const title = options.recordTitle || `معاینات ${examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'} سال ${year}`;
    const newRecord: PersonnelArchiveRecord = {
      id: `rec_${code}_${year}_${Date.now()}`,
      personCode: code,
      personName: formData.fullName || (person ? `${person.fname} ${person.lname}` : 'شاغل'),
      nationalId: formData.nationalId || person?.natid || '',
      dept: formData.curJobDuty || person?.dept || '',
      jobtitle: formData.curJobTitle || person?.jobtitle || '',
      recordTitle: title,
      examDate,
      examType,
      periodicTurn: options.periodicTurn || '',
      notes: options.notes || 'پرونده جامع ۶ صفحه‌ای سلامت شغلی',
      summary: extractRecordSummary(updatedFormData),
      createdAt: today,
      updatedAt: today,
      data: updatedFormData,
    };

    const updatedList = saveOrUpdateArchiveRecord(newRecord, current);
    return {
      updatedList,
      savedRecord: newRecord,
      record: newRecord,
      isUpdated: false,
      isNew: true,
    };
  }
}

/**
 * ایجاد رکورد جدید در آرشیو از فرم فعال
 */
export function createArchiveRecordFromFormData(
  formData: FormDataState,
  title: string,
  notes = '',
  examType = formData.examType || 'periodic'
): PersonnelArchiveRecord {
  const code = formData.employeeId || 'unknown';
  const person = PERSONNEL_LIST.find(p => p.code === code);
  const now = Date.now();
  const today = getTodayShamsiDate();

  const record: PersonnelArchiveRecord = {
    id: `rec_${code}_${now}`,
    personCode: code,
    personName: formData.fullName || (person ? `${person.fname} ${person.lname}` : 'شاغل'),
    nationalId: formData.nationalId || person?.natid || '',
    dept: formData.curJobDuty || person?.dept || '',
    jobtitle: formData.curJobTitle || person?.jobtitle || '',
    recordTitle: title || `معاینات ${examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'} (${formData.examDate || today})`,
    examDate: formData.examDate || today,
    examType: examType as 'initial' | 'periodic' | 'special',
    periodicTurn: formData.periodicTurn || '',
    notes: notes || 'ثبت‌شده در آرشیو سلامت شغلی',
    summary: extractRecordSummary(formData),
    createdAt: today,
    updatedAt: today,
    data: { ...formData },
  };

  return record;
}

/**
 * حذف یک رکورد از آرشیو
 */
export function deleteArchiveRecordById(
  recordId: string,
  allRecords?: PersonnelArchiveRecord[]
): PersonnelArchiveRecord[] {
  const current = allRecords || [];
  const filtered = current.filter(r => r.id !== recordId);
  return filtered;
}

/**
 * تکثیر یک رکورد برای نوبت جدید (مثلاً تبدیل پرونده ۱۴۰۳ به سال ۱۴۰۴ با تاریخ جدید)
 */
export function duplicateArchiveRecord(
  sourceRecord: PersonnelArchiveRecord,
  newTitle: string,
  newExamDate: string,
  allRecords?: PersonnelArchiveRecord[]
): { updatedList: PersonnelArchiveRecord[]; newRecord: PersonnelArchiveRecord } {
  const current = allRecords || [];
  const now = Date.now();
  const today = getTodayShamsiDate();

  const clonedData: FormDataState = JSON.parse(JSON.stringify(sourceRecord.data));
  clonedData.examDate = newExamDate || today;
  clonedData.signDate = newExamDate || today;
  if (clonedData.audiometry) {
    clonedData.audiometry.audioExamDate = newExamDate || today;
    clonedData.audiometry.signDate = newExamDate || today;
    clonedData.audiometry.patientDate = newExamDate || today;
  }

  const newRecord: PersonnelArchiveRecord = {
    ...sourceRecord,
    id: `rec_${sourceRecord.personCode}_${now}`,
    recordTitle: newTitle || `رونوشت معاینات (${newExamDate || today})`,
    examDate: newExamDate || today,
    notes: `ایجاد شده بر پایه سابقه «${sourceRecord.recordTitle}»`,
    summary: extractRecordSummary(clonedData),
    createdAt: today,
    updatedAt: today,
    data: clonedData,
  };

  const updatedList = [newRecord, ...current];
  return { updatedList, newRecord };
}

/**
 * فیلتر کردن رکوردهای مربوط به یک پرسنل مشخص، مرتب‌شده از جدید به قدیم
 */
export function getRecordsForPersonCode(
  records: PersonnelArchiveRecord[],
  personCode: string
): PersonnelArchiveRecord[] {
  return records
    .filter(r => r.personCode === personCode)
    .sort((a, b) => (b.examDate || '').localeCompare(a.examDate || ''));
}

/**
 * محاسبه تعداد رکوردهای آرشیو برای هر کد پرسنلی
 */
export function getPersonnelRecordsCountMap(
  records: PersonnelArchiveRecord[]
): Record<string, number> {
  const map: Record<string, number> = {};
  records.forEach(r => {
    if (r.personCode) {
      map[r.personCode] = (map[r.personCode] || 0) + 1;
    }
  });
  return map;
}

/**
 * خروجی کل آرشیو به صورت فایل JSON جهت دانلود بک‌آپ
 */
export function exportArchiveAsJSON(records: PersonnelArchiveRecord[]): string {
  const exportPayload = {
    app: 'سامانه معاینات شغلی و شنوایی‌سنجی شرکت دانیال استیل',
    exportDate: getTodayShamsiDate(),
    exportTimestamp: new Date().toISOString(),
    totalRecords: records.length,
    records,
  };
  return JSON.stringify(exportPayload, null, 2);
}

/**
 * ایمپورت داده‌ها از فایل پشتیبان JSON
 */
export function importArchiveFromJSON(
  jsonText: string,
  mode: 'merge' | 'replace' = 'merge',
  currentRecords?: PersonnelArchiveRecord[]
): { success: boolean; count: number; updatedList: PersonnelArchiveRecord[]; error?: string } {
  try {
    const parsed = JSON.parse(jsonText);
    let incomingRecords: PersonnelArchiveRecord[] = [];

    if (Array.isArray(parsed)) {
      incomingRecords = parsed;
    } else if (parsed && Array.isArray(parsed.records)) {
      incomingRecords = parsed.records;
    } else {
      return { success: false, count: 0, updatedList: currentRecords || [], error: 'ساختار فایل پشتیبان نامعتبر است.' };
    }

    if (incomingRecords.length === 0) {
      return { success: false, count: 0, updatedList: currentRecords || [], error: 'فایل پشتیبان خالی است.' };
    }

    let finalRecords: PersonnelArchiveRecord[];
    if (mode === 'replace') {
      finalRecords = incomingRecords;
    } else {
      const existing = currentRecords || [];
      const map = new Map<string, PersonnelArchiveRecord>();
      existing.forEach(r => map.set(r.id, r));
      incomingRecords.forEach(r => map.set(r.id, r));
      finalRecords = Array.from(map.values());
    }

    return { success: true, count: incomingRecords.length, updatedList: finalRecords };
  } catch (e: any) {
    return { success: false, count: 0, updatedList: currentRecords || [], error: e?.message || 'خطا در پردازش JSON' };
  }
}

/**
 * خروجی اکسل/CSV از فهرست سوابق آرشیو
 */
export function exportArchiveAsCSV(records: PersonnelArchiveRecord[]): string {
  const headers = [
    'کد پرسنلی',
    'نام و نام خانوادگی',
    'کد ملی',
    'واحد سازمانی',
    'عنوان شغل',
    'عنوان پرونده',
    'نوع معاینه',
    'تاریخ معاینه',
    'نظریه تناسب شغلی',
    'فشار خون',
    'شاخص BMI',
    'وضعیت شنوایی',
    'پزشک معاینه‌کننده',
    'یادداشت آرشیو',
  ];

  const rows = records.map(r => {
    const fitnessText =
      r.summary.fitnessStatus === 'fit'
        ? 'بلامانع'
        : r.summary.fitnessStatus === 'conditional'
        ? 'مشروط'
        : r.summary.fitnessStatus === 'unfit'
        ? 'نامناسب'
        : 'ارجاع به تخصصی';

    return [
      `"${r.personCode}"`,
      `"${r.personName}"`,
      `"${r.nationalId}"`,
      `"${r.dept}"`,
      `"${r.jobtitle}"`,
      `"${r.recordTitle}"`,
      `"${r.examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'}"`,
      `"${r.examDate}"`,
      `"${fitnessText}"`,
      `"${r.summary.bloodPressure}"`,
      `"${r.summary.bmi}"`,
      `"${r.summary.hearingStatus.label}"`,
      `"${r.summary.doctorName}"`,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  // UTF-8 BOM for Excel Persian compatibility
  return '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
}

export interface PersonYearArchiveGroup {
  personCode: string;
  personName: string;
  nationalId: string;
  dept: string;
  jobtitle: string;
  recordsByYear: Record<string, PersonnelArchiveRecord[]>;
  years: string[];
  totalRecords: number;
}

export interface DepartmentArchiveGroup {
  deptName: string;
  totalRecords: number;
  uniquePersonnelCount: number;
  personnel: PersonYearArchiveGroup[];
}

/**
 * گروه‌بندی سوابق بر اساس دپارتمان / قسمت و سنوات پرسنل
 */
export function groupRecordsByDepartmentAndYears(
  records: PersonnelArchiveRecord[],
  allPersonnelList: Person[]
): DepartmentArchiveGroup[] {
  const personMap = new Map<string, PersonYearArchiveGroup>();

  allPersonnelList.forEach(p => {
    personMap.set(p.code, {
      personCode: p.code,
      personName: `${p.fname} ${p.lname}`,
      nationalId: p.natid,
      dept: p.dept || 'سایر واحدها',
      jobtitle: p.jobtitle || '',
      recordsByYear: {},
      years: [],
      totalRecords: 0,
    });
  });

  records.forEach(r => {
    let pGroup = personMap.get(r.personCode);
    if (!pGroup) {
      pGroup = {
        personCode: r.personCode,
        personName: r.personName,
        nationalId: r.nationalId,
        dept: r.dept || 'سایر واحدها',
        jobtitle: r.jobtitle || '',
        recordsByYear: {},
        years: [],
        totalRecords: 0,
      };
      personMap.set(r.personCode, pGroup);
    }

    const year = r.examDate ? r.examDate.substring(0, 4) : 'نامشخص';
    if (!pGroup.recordsByYear[year]) {
      pGroup.recordsByYear[year] = [];
      pGroup.years.push(year);
    }
    pGroup.recordsByYear[year].push(r);
    pGroup.totalRecords++;
  });

  personMap.forEach(p => {
    p.years.sort().reverse();
  });

  const deptMap = new Map<string, DepartmentArchiveGroup>();

  personMap.forEach(p => {
    const dept = p.dept || 'سایر واحدها';
    let dGroup = deptMap.get(dept);
    if (!dGroup) {
      dGroup = {
        deptName: dept,
        totalRecords: 0,
        uniquePersonnelCount: 0,
        personnel: [],
      };
      deptMap.set(dept, dGroup);
    }
    dGroup.personnel.push(p);
    dGroup.totalRecords += p.totalRecords;
    if (p.totalRecords > 0) {
      dGroup.uniquePersonnelCount++;
    }
  });

  return Array.from(deptMap.values()).sort((a, b) => a.deptName.localeCompare(b.deptName, 'fa'));
}

/**
 * گروه‌بندی سوابق یک شاغل به تفکیک سنوات
 */
export function groupPersonRecordsByYears(records: PersonnelArchiveRecord[], personCode: string): {
  year: string;
  records: PersonnelArchiveRecord[];
}[] {
  const pRecords = records.filter(r => r.personCode === personCode);
  const map: Record<string, PersonnelArchiveRecord[]> = {};

  pRecords.forEach(r => {
    const year = r.examDate ? r.examDate.substring(0, 4) : 'نامشخص';
    if (!map[year]) map[year] = [];
    map[year].push(r);
  });

  const sortedYears = Object.keys(map).sort().reverse();
  return sortedYears.map(year => ({
    year,
    records: map[year],
  }));
}

