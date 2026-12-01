import React, { useState, useEffect, useRef } from 'react';
import { FormA4, FormDataState } from '@/components/FormA4';
import { AudiometryFormA4, INITIAL_AUDIOMETRY_STATE, AudiometryDataState } from '@/components/AudiometryFormA4';
import { MedicalHistoryFormA4 } from '@/components/MedicalHistoryFormA4';
import { PhysicalExamFormA4 } from '@/components/PhysicalExamFormA4';
import { ParaclinicalFormA4 } from '@/components/ParaclinicalFormA4';
import { FinalOpinionFormA4 } from '@/components/FinalOpinionFormA4';
import {
  INITIAL_MEDICAL_HISTORY_STATE,
  INITIAL_PHYSICAL_EXAM_STATE,
  INITIAL_PARACLINICAL_STATE,
  INITIAL_FINAL_OPINION_STATE,
  MedicalHistoryState,
  PhysicalExamState,
  ParaclinicalAndFitnessState,
  FinalMedicalOpinionState,
} from '@/lib/occupationalExamTypes';
import { Sidebar } from '@/components/Sidebar';
import { Toolbar, PageViewMode } from '@/components/Toolbar';
import { Person, PERSONNEL_LIST } from '@/lib/personnelData';
import { DEPARTMENT_HAZARD_MAP, HAZARD_LABELS } from '@/lib/hazardsData';
import { getTodayShamsiDate } from '@/lib/dateUtils';
import { PrintPreviewModal } from '@/components/PrintPreviewModal';
import { AnalyticsDashboardModal } from '@/components/AnalyticsDashboardModal';
import { syncAudiometryPage2ToPage5, syncAudiometryPage5ToPage2 } from '@/lib/audiometrySync';
import {
  CheckCircle2,
  Info,
  X,
  FileText,
  Archive,
  Users,
  UserPlus,
} from 'lucide-react';
import { PersonnelArchiveModal } from '@/components/PersonnelArchiveModal';
import { SaveToArchiveModal } from '@/components/SaveToArchiveModal';
import { ConfirmClearModal } from '@/components/ConfirmClearModal';
import { SaveNewPersonnelModal } from '@/components/SaveNewPersonnelModal';
import {
  mergePersonnelLists,
  generateNextPersonnelCode,
} from '@/lib/customPersonnelStore';
import {
  PersonnelArchiveRecord,
  getPersonnelRecordsCountMap,
  saveOrConsolidateDossier,
} from '@/lib/archiveStore';
import { apiService } from '@/lib/apiService';

function sanitizeHazards(data: FormDataState): FormDataState {
  if (!data || typeof data !== 'object') {
    return { ...INITIAL_FORM_STATE };
  }
  const sanitized: FormDataState = {
    ...INITIAL_FORM_STATE,
    ...data,
  };

  sanitized.curHazards = { ...(data.curHazards || {}) };
  sanitized.prvHazards = { ...(data.prvHazards || {}) };

  sanitized.audiometry = sanitized.audiometry
    ? { ...INITIAL_AUDIOMETRY_STATE, ...sanitized.audiometry }
    : INITIAL_AUDIOMETRY_STATE;

  sanitized.medicalHistory = sanitized.medicalHistory
    ? { ...INITIAL_MEDICAL_HISTORY_STATE, ...sanitized.medicalHistory }
    : INITIAL_MEDICAL_HISTORY_STATE;

  sanitized.physicalExam = sanitized.physicalExam
    ? { ...INITIAL_PHYSICAL_EXAM_STATE, ...sanitized.physicalExam }
    : INITIAL_PHYSICAL_EXAM_STATE;

  sanitized.paraclinical = sanitized.paraclinical
    ? { ...INITIAL_PARACLINICAL_STATE, ...sanitized.paraclinical }
    : INITIAL_PARACLINICAL_STATE;

  sanitized.finalOpinion = sanitized.finalOpinion
    ? { ...INITIAL_FINAL_OPINION_STATE, ...sanitized.finalOpinion }
    : INITIAL_FINAL_OPINION_STATE;

  return sanitized;
}

const INITIAL_FORM_STATE: FormDataState = {
  examType: 'periodic',
  periodicTurn: '',
  examDate: getTodayShamsiDate(),
  fileNumber: '',
  employeeId: '',
  fullName: '',
  fatherName: '',
  gender: 'male',
  marital: 'married',
  childrenCount: '',
  birthYear: '',
  nationalId: '',
  militaryStatus: 'served',
  militaryBranch: '',
  exemptionReason: '',
  workplaceAddress: 'شهرک صنعتی شرق بلوار جمهوری نبش میدان نبوت  شرکت دانیال استیل',
  curJobTitle: '',
  curJobDuty: '',
  curJobStartDate: '',
  curJobEndDate: '',
  curJobChangeReason: '',
  prvJobTitle: '',
  prvJobDuty: '',
  prvJobStartDate: '',
  prvJobEndDate: '',
  prvJobChangeReason: '',
  curHazards: {},
  prvHazards: {},
  previousJobHazards: '',
  hazardNotes: '',
  expertOpinion: '',
  expertName: 'حمید رفیعیان',
  signDate: getTodayShamsiDate(),
  audiometry: INITIAL_AUDIOMETRY_STATE,
  medicalHistory: INITIAL_MEDICAL_HISTORY_STATE,
  physicalExam: INITIAL_PHYSICAL_EXAM_STATE,
  paraclinical: INITIAL_PARACLINICAL_STATE,
  finalOpinion: INITIAL_FINAL_OPINION_STATE,
};

function buildFormDataForPerson(person: Person | null): FormDataState {
  const today = getTodayShamsiDate();
  if (!person) return { ...INITIAL_FORM_STATE, examDate: today, signDate: today };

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
    ...INITIAL_FORM_STATE,
    examDate: today,
    signDate: today,
    employeeId: person.code,
    fullName: `${person.fname} ${person.lname}`,
    fatherName: person.fatherName || '',
    nationalId: person.natid,
    birthYear: person.bdate || '',
    childrenCount: person.children || '0',
    curJobTitle: person.jobtitle,
    curJobDuty: `شاغل در بخش ${person.dept}`,
    curJobStartDate: person.startDate || '1400/01/01',
    curJobEndDate: '',
    curHazards: curHazardsObj,
    hazardNotes: notesText,
    expertOpinion: opinionText,
    fileNumber: person.code,
  };
}

function createBlankFormData(): FormDataState {
  const today = getTodayShamsiDate();
  return {
    ...INITIAL_FORM_STATE,
    examDate: today,
    signDate: today,
    fileNumber: '',
    employeeId: '',
    fullName: '',
    fatherName: '',
    gender: 'male',
    marital: 'married',
    childrenCount: '',
    birthYear: '',
    nationalId: '',
    militaryStatus: 'served',
    militaryBranch: '',
    exemptionReason: '',
    workplaceAddress: 'شهرک صنعتی شرق بلوار جمهوری نبش میدان نبوت  شرکت دانیال استیل',
    curJobTitle: '',
    curJobDuty: '',
    curJobStartDate: '',
    curJobEndDate: '',
    curJobChangeReason: '',
    prvJobTitle: '',
    prvJobDuty: '',
    prvJobStartDate: '',
    prvJobEndDate: '',
    prvJobChangeReason: '',
    curHazards: {},
    prvHazards: {},
    previousJobHazards: '',
    hazardNotes: '',
    expertOpinion: '',
    expertName: 'حمید رفیعیان',
    audiometry: {
      ...INITIAL_AUDIOMETRY_STATE,
      patientName: '',
      patientAge: '',
      patientJob: '',
      patientFileNo: '',
      patientDate: today,
      rightAC: {},
      rightBC: {},
      leftAC: {},
      leftBC: {},
      satRight: '',
      satLeft: '',
      srtRight: '',
      srtLeftMask: '',
      srtLeft: '',
      srtRightMask: '',
      sdsRightScore: '',
      sdsRightHL: '',
      sdsRightSL: '',
      sdsRightLeftMask: '',
      sdsLeftScore: '',
      sdsLeftHL: '',
      sdsLeftSL: '',
      sdsLeftRightMask: '',
      uclRight: '',
      uclLeft: '',
      reportNotes: '',
      audioExamDate: today,
      signDate: today,
    },
    medicalHistory: {
      ...INITIAL_MEDICAL_HISTORY_STATE,
      hospitalization: '',
      workAccidents: '',
      sickLeaves: '',
      medications: '',
      notes: '',
      smoking: {
        status: 'no',
        type: 'سیگار',
        dailyAmount: '',
        durationYears: '',
        startAge: '',
      },
      alcoholSubstance: {
        status: 'no',
        details: '',
      },
      femaleInfo: {
        pregnancies: '',
        deliveries: '',
        abortions: '',
        complications: '',
      },
      section5Exam: INITIAL_MEDICAL_HISTORY_STATE.section5Exam
        ? {
            ...INITIAL_MEDICAL_HISTORY_STATE.section5Exam,
            vitalSigns: {
              examDate: today,
              weight: '',
              height: '',
              bloodPressure: '',
              pulseRate: '',
            },
          }
        : undefined,
    },
    physicalExam: {
      ...INITIAL_PHYSICAL_EXAM_STATE,
      generalDoctorNotes: '',
      page4Exam: INITIAL_PHYSICAL_EXAM_STATE.page4Exam
        ? {
            ...INITIAL_PHYSICAL_EXAM_STATE.page4Exam,
            doctorInfo: {
              doctorName: '',
              medicalCouncilCode: '',
              examDate: today,
            },
            otherFindings: '',
          }
        : undefined,
    },
    paraclinical: {
      ...INITIAL_PARACLINICAL_STATE,
      ecg: {
        rhythm: '',
        rate: '',
        interpretation: '',
        result: 'normal',
      },
      cxr: {
        date: '',
        interpretation: '',
        result: 'normal',
      },
      fitness: {
        summary: '',
        status: 'fit',
        conditionalRestrictions: '',
        recommendations: '',
        nextExamDate: '',
        doctorName: '',
        medicalCouncilCode: '',
        examDate: today,
      },
      page5Data: {
        ...INITIAL_PARACLINICAL_STATE.page5Data!,
        labTests: {
          ...INITIAL_PARACLINICAL_STATE.page5Data!.labTests,
          examDate: today,
        },
        audiometry: {
          examDate: today,
          rightEar: {
            ac: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            bc: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            srt: '',
            sds: '',
          },
          leftEar: {
            ac: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            bc: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            srt: '',
            sds: '',
          },
          interpretation: '',
        },
      },
    },
    finalOpinion: {
      ...INITIAL_FINAL_OPINION_STATE,
      cxrFindings: '',
      cxrDate: '',
      ecgFindings: '',
      ecgDate: '',
      otherImagingResults: '',
      referrals: [
        { id: 1, date: '', referralReason: '', specialtyType: '', referralResult: '' },
        { id: 2, date: '', referralReason: '', specialtyType: '', referralResult: '' },
      ],
      fitnessResult: 'fit',
      conditionalConditions: '',
      unfitReasons: '',
      medicalRecommendations: '',
      doctorName: '',
      healthExamCode: '',
      decisionDate: today,
    },
  };
}

export default function App() {
  const [allPersonnel, setAllPersonnel] = useState<Person[]>(PERSONNEL_LIST);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(PERSONNEL_LIST[0]);
  const [formData, setFormData] = useState<FormDataState>(() => buildFormDataForPerson(PERSONNEL_LIST[0]));
  const [savedFormsMap, setSavedFormsMap] = useState<Record<string, FormDataState>>({});
  const [archiveRecords, setArchiveRecords] = useState<PersonnelArchiveRecord[]>([]);
  const [activeArchiveRecordId, setActiveArchiveRecordId] = useState<string | null>(null);

  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<PageViewMode>('page1');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState<boolean>(false);
  const [showArchiveModal, setShowArchiveModal] = useState<boolean>(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState<boolean>(false);
  const [showSaveArchiveModal, setShowSaveArchiveModal] = useState<boolean>(false);
  const [showClearModal, setShowClearModal] = useState<boolean>(false);
  const [showSaveNewPersonnelModal, setShowSaveNewPersonnelModal] = useState<boolean>(false);
  const [isNewPersonnelDraft, setIsNewPersonnelDraft] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [printModalData, setPrintModalData] = useState<PersonnelArchiveRecord | null>(null);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('saved');
  const [autoSyncAudiometry, setAutoSyncAudiometry] = useState<boolean>(true);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const skipNextDraftSaveRef = useRef<boolean>(true);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 4500);
  };

  // Initial load from central backend API (/api/personnel, /api/forms, /api/state)
  useEffect(() => {
    let cancelled = false;
    async function hydrateFromServer() {
      try {
        const [personnelRes, formsRes, stateRes] = await Promise.all([
          apiService.getPersonnel(),
          apiService.getForms(),
          apiService.getWorkspaceState(),
        ]);

        if (cancelled) return;

        const combined = mergePersonnelLists(personnelRes, false);
        const resolvedPersonnel = combined.length > 0 ? combined : PERSONNEL_LIST;
        setAllPersonnel(resolvedPersonnel);
        setArchiveRecords(formsRes);

        if (typeof stateRes.autoSyncAudiometry === 'boolean') {
          setAutoSyncAudiometry(stateRes.autoSyncAudiometry);
        }

        if (stateRes.savedFormsMap && typeof stateRes.savedFormsMap === 'object') {
          setSavedFormsMap(stateRes.savedFormsMap);
        }

        const activeRecordId =
          typeof stateRes.activeRecordId === 'string' ? stateRes.activeRecordId : null;
        if (activeRecordId) {
          const found = formsRes.find(r => r.id === activeRecordId);
          if (found) {
            setActiveArchiveRecordId(found.id);
            setSelectedPerson(resolvedPersonnel.find(p => p.code === found.personCode) || null);
            skipNextDraftSaveRef.current = true;
            setFormData(sanitizeHazards(found.data));
            setIsHydrated(true);
            return;
          }
        }

        if (stateRes.activeFormDraft && typeof stateRes.activeFormDraft === 'object') {
          const draft = sanitizeHazards(stateRes.activeFormDraft);
          const matchedPerson =
            resolvedPersonnel.find(p => p.code === draft.employeeId) || resolvedPersonnel[0] || null;
          setSelectedPerson(matchedPerson);
          skipNextDraftSaveRef.current = true;
          setFormData(draft);
        } else if (resolvedPersonnel[0]) {
          setSelectedPerson(resolvedPersonnel[0]);
          skipNextDraftSaveRef.current = true;
          setFormData(buildFormDataForPerson(resolvedPersonnel[0]));
        }
      } catch (err) {
        console.error('خطا در بارگذاری داده‌ها از سرور مرکزی:', err);
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    }

    hydrateFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced auto-save active form draft to central backend
  useEffect(() => {
    if (!isHydrated) return;
    if (skipNextDraftSaveRef.current) {
      skipNextDraftSaveRef.current = false;
      return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(() => {
      apiService
        .saveWorkspaceState('activeFormDraft', formData)
        .then(() => setSaveStatus('saved'))
        .catch(err => {
          console.error('خطا در ذخیره پیش‌نویس در سرور:', err);
          setSaveStatus('idle');
        });
    }, 600);

    return () => clearTimeout(timer);
  }, [formData, isHydrated]);

  const handleSelectPerson = (person: Person) => {
    setSelectedPerson(person);
    setIsNewPersonnelDraft(false);

    const personDossiers = archiveRecords.filter(r => r.personCode === person.code);
    if (personDossiers.length > 0) {
      const sorted = [...personDossiers].sort((a, b) => (b.examDate || '').localeCompare(a.examDate || ''));
      const latest = sorted[0];
      setActiveArchiveRecordId(latest.id);
      apiService.saveWorkspaceState('activeRecordId', latest.id).catch(console.error);
      setFormData(sanitizeHazards(latest.data));
      return;
    }

    setActiveArchiveRecordId(null);
    apiService.deleteWorkspaceState('activeRecordId').catch(console.error);

    if (savedFormsMap[person.code]) {
      setFormData(sanitizeHazards(savedFormsMap[person.code]));
    } else {
      const newForm = buildFormDataForPerson(person);
      setFormData(newForm);
    }
  };

  const handleFormChange = (updater: (prev: FormDataState) => FormDataState) => {
    setFormData(prev => {
      const next = updater(prev);
      const sanitized = sanitizeHazards(next);
      if (selectedPerson) {
        setSavedFormsMap(mapPrev => {
          const updatedMap = { ...mapPrev, [selectedPerson.code]: sanitized };
          apiService.saveWorkspaceState('savedFormsMap', updatedMap).catch(console.error);
          return updatedMap;
        });
      }
      return sanitized;
    });
  };

  const toggleAutoSyncAudiometry = () => {
    setAutoSyncAudiometry(prev => {
      const next = !prev;
      apiService.saveWorkspaceState('autoSyncAudiometry', next).catch(console.error);
      showToast(
        next
          ? 'همگام‌سازی خودکار اودیومتری (برگه ۲ و برگه ۵ بند ب) فعال شد.'
          : 'همگام‌سازی خودکار اودیومتری غیرفعال شد.'
      );
      return next;
    });
  };

  const handleSyncFromPage2ToPage5 = () => {
    handleFormChange(prev => {
      const audio = prev.audiometry || INITIAL_AUDIOMETRY_STATE;
      const syncedParaclinical = syncAudiometryPage2ToPage5(audio, prev.paraclinical);
      return {
        ...prev,
        paraclinical: syncedParaclinical,
      };
    });
    showToast('داده‌های اودیومتری برگه ۲ با موفقیت در بند ب برگه ۵ درج گردید.');
  };

  const handleSyncFromPage5ToPage2 = () => {
    handleFormChange(prev => {
      const p5Audio = prev.paraclinical?.page5Data?.audiometry;
      if (!p5Audio) return prev;
      const syncedAudio = syncAudiometryPage5ToPage2(p5Audio, prev.audiometry || INITIAL_AUDIOMETRY_STATE);
      return {
        ...prev,
        audiometry: syncedAudio,
      };
    });
    showToast('داده‌های اودیومتری بند ب برگه ۵ با موفقیت به برگه ۲ منتقل گردید.');
  };

  const handleAudiometryChange = (updater: (prev: AudiometryDataState) => AudiometryDataState) => {
    handleFormChange(prev => {
      const curAudio = prev.audiometry || INITIAL_AUDIOMETRY_STATE;
      const nextAudio = updater(curAudio);

      if (!autoSyncAudiometry) {
        return {
          ...prev,
          audiometry: nextAudio,
        };
      }

      const syncedParaclinical = syncAudiometryPage2ToPage5(nextAudio, prev.paraclinical);
      return {
        ...prev,
        audiometry: nextAudio,
        paraclinical: syncedParaclinical,
      };
    });
  };

  const handleMedicalHistoryChange = (updater: (prev: MedicalHistoryState) => MedicalHistoryState) => {
    handleFormChange(prev => ({
      ...prev,
      medicalHistory: updater(prev.medicalHistory || INITIAL_MEDICAL_HISTORY_STATE),
    }));
  };

  const handlePhysicalExamChange = (updater: (prev: PhysicalExamState) => PhysicalExamState) => {
    handleFormChange(prev => ({
      ...prev,
      physicalExam: updater(prev.physicalExam || INITIAL_PHYSICAL_EXAM_STATE),
    }));
  };

  const handleParaclinicalChange = (updater: (prev: ParaclinicalAndFitnessState) => ParaclinicalAndFitnessState) => {
    handleFormChange(prev => {
      const curParaclinical = prev.paraclinical || INITIAL_PARACLINICAL_STATE;
      const nextParaclinical = updater(curParaclinical);

      if (!autoSyncAudiometry) {
        return {
          ...prev,
          paraclinical: nextParaclinical,
        };
      }

      const curPage5Audio = curParaclinical.page5Data?.audiometry;
      const nextPage5Audio = nextParaclinical.page5Data?.audiometry;
      let nextAudio = prev.audiometry || INITIAL_AUDIOMETRY_STATE;

      if (nextPage5Audio && nextPage5Audio !== curPage5Audio) {
        nextAudio = syncAudiometryPage5ToPage2(nextPage5Audio, nextAudio);
      }

      return {
        ...prev,
        paraclinical: nextParaclinical,
        audiometry: nextAudio,
      };
    });
  };

  const handleFinalOpinionChange = (updater: (prev: FinalMedicalOpinionState) => FinalMedicalOpinionState) => {
    handleFormChange(prev => ({
      ...prev,
      finalOpinion: updater(prev.finalOpinion || INITIAL_FINAL_OPINION_STATE),
    }));
  };

  const activeArchiveRecord = archiveRecords.find(r => r.id === activeArchiveRecordId) || null;

  const handleSelectArchiveRecord = (record: PersonnelArchiveRecord) => {
    setActiveArchiveRecordId(record.id);
    setIsNewPersonnelDraft(false);
    apiService.saveWorkspaceState('activeRecordId', record.id).catch(console.error);
    const matchedPerson = allPersonnel.find(p => p.code === record.personCode) || null;
    setSelectedPerson(matchedPerson);
    setFormData(sanitizeHazards(record.data));
  };

  const handleSaveToArchiveSubmit = async (options: {
    recordTitle: string;
    examDate: string;
    examType: 'initial' | 'periodic' | 'special';
    periodicTurn: string;
    notes: string;
    isUpdateExisting: boolean;
    existingRecordId?: string;
  }) => {
    setSaveStatus('saving');
    const updatedForm = sanitizeHazards({
      ...formData,
      examDate: options.examDate,
      examType: options.examType,
      periodicTurn: options.periodicTurn,
    });

    const result = saveOrConsolidateDossier(
      updatedForm,
      {
        recordTitle: options.recordTitle,
        examDate: options.examDate,
        examType: options.examType,
        periodicTurn: options.periodicTurn,
        notes: options.notes,
        isUpdateExisting: options.isUpdateExisting,
        existingRecordId: options.existingRecordId || activeArchiveRecordId || undefined,
      },
      archiveRecords
    );

    setArchiveRecords(result.updatedList);
    setActiveArchiveRecordId(result.record.id);
    try {
      await apiService.saveForm(result.record);
      await apiService.saveWorkspaceState('activeRecordId', result.record.id);
      setSaveStatus('saved');
      if (result.isNew) {
        showToast('پرونده جامع ۶ صفحه‌ای با موفقیت در دیتابیس مرکزی ذخیره شد.');
      } else {
        showToast('پرونده ۶ صفحه‌ای شاغل با موفقیت در دیتابیس مرکزی بروزرسانی شد.');
      }
    } catch (err) {
      console.error('خطا در ذخیره پرونده در سرور:', err);
      setSaveStatus('idle');
      showToast('خطا در ذخیره پرونده در سرور مرکزی رخ داد.');
    }
  };

  const handleQuickSaveDossier = async () => {
    if (!formData.fullName && !formData.employeeId) {
      showToast('لطفاً ابتدا نام یا کد پرسنلی را مشخص فرمایید.');
      return;
    }
    setSaveStatus('saving');
    const today = getTodayShamsiDate();
    const curYear = formData.examDate ? formData.examDate.substring(0, 4) : today.substring(0, 4);
    const title = activeArchiveRecord?.recordTitle || `پرونده سلامت شغلی ${curYear} - ${formData.fullName || 'شاغل'}`;

    const result = saveOrConsolidateDossier(
      formData,
      {
        recordTitle: title,
        examDate: formData.examDate || today,
        examType: formData.examType || 'periodic',
        periodicTurn: formData.periodicTurn || '',
        notes: activeArchiveRecord?.notes || 'ذخیره خودکار پرونده جامع ۶ صفحه‌ای',
        isUpdateExisting: true,
        existingRecordId: activeArchiveRecordId || undefined,
      },
      archiveRecords
    );

    setArchiveRecords(result.updatedList);
    setActiveArchiveRecordId(result.record.id);
    try {
      await apiService.saveForm(result.record);
      await apiService.saveWorkspaceState('activeRecordId', result.record.id);
      setSaveStatus('saved');
      showToast(`پرونده جامع ۶ صفحه‌ای ${formData.fullName || ''} با موفقیت در سرور ذخیره گردید.`);
    } catch (err) {
      console.error('خطا در ذخیره سریع پرونده:', err);
      setSaveStatus('idle');
      showToast('خطا در ارسال اطلاعات به سرور مرکزی.');
    }
  };

  const handleResetPersonToDefault = () => {
    if (!selectedPerson) return;
    if (window.confirm(`آیا از بازنشانی فرم «${selectedPerson.fname} ${selectedPerson.lname}» به اطلاعات اولیه و لغو تغییرات ذخیره‌شده اطمینان دارید؟`)) {
      const defaultData = buildFormDataForPerson(selectedPerson);
      setFormData(defaultData);
      setSavedFormsMap(prev => {
        const copy = { ...prev };
        delete copy[selectedPerson.code];
        apiService.saveWorkspaceState('savedFormsMap', copy).catch(console.error);
        return copy;
      });
      showToast(`فرم «${selectedPerson.fname} ${selectedPerson.lname}» به حالت پیش‌فرض بازنشانی گردید.`);
    }
  };

  const handleClear = () => {
    setShowClearModal(true);
  };

  const handleConfirmClear = () => {
    setIsNewPersonnelDraft(false);
    setSelectedPerson(null);
    setActiveArchiveRecordId(null);
    apiService.deleteWorkspaceState('activeRecordId').catch(console.error);
    const blank = createBlankFormData();
    setFormData(blank);
    showToast('تمامی فیلدهای فرم در هر ۶ صفحه پاک شدند و فرم به حالت خام بازنشانی شد.');
  };

  const handleNewBlankForm = () => {
    setIsNewPersonnelDraft(true);
    setSelectedPerson(null);
    setActiveArchiveRecordId(null);
    apiService.deleteWorkspaceState('activeRecordId').catch(console.error);
    const blank = createBlankFormData();
    setFormData(blank);
    setViewMode('page1');
    showToast('فرم خام پرسنل جدید آماده است. اطلاعات را وارد کرده و بر روی «ثبت در لیست پرسنل» کلیک نمایید.');
  };

  const handleSaveNewPerson = async (person: Person) => {
    try {
      const savedPerson = await apiService.savePersonnel(person);
      const updatedPersonnel = mergePersonnelLists([
        savedPerson,
        ...allPersonnel.filter(p => p.code !== savedPerson.code),
      ], false);
      setAllPersonnel(updatedPersonnel);
      setSelectedPerson(savedPerson);
      setIsNewPersonnelDraft(false);

      const updatedForm = sanitizeHazards({
        ...formData,
        employeeId: savedPerson.code,
        fileNumber: savedPerson.code,
        fullName: `${savedPerson.fname} ${savedPerson.lname}`,
        fatherName: savedPerson.fatherName || formData.fatherName,
        nationalId: savedPerson.natid || formData.nationalId,
        birthYear: savedPerson.bdate ? savedPerson.bdate.substring(0, 4) : formData.birthYear,
        childrenCount: savedPerson.children || formData.childrenCount,
        gender: savedPerson.gender === 'مؤنث' ? 'female' : 'male',
        marital: savedPerson.marital === 'مجرد' ? 'single' : 'married',
        curJobTitle: savedPerson.jobtitle || formData.curJobTitle,
        curJobDuty: `شاغل در بخش ${savedPerson.dept}`,
        curJobStartDate: savedPerson.startDate || formData.curJobStartDate,
        workplaceAddress: savedPerson.address || formData.workplaceAddress,
      });
      setFormData(updatedForm);

      setSavedFormsMap(prev => {
        const copy = { ...prev, [savedPerson.code]: updatedForm };
        apiService.saveWorkspaceState('savedFormsMap', copy).catch(console.error);
        return copy;
      });

      showToast(`پرسنل «${savedPerson.fname} ${savedPerson.lname}» با کد «${savedPerson.code}» در دیتابیس مشترک ثبت شد.`);
    } catch (err) {
      console.error('خطا در ثبت پرسنل جدید:', err);
      showToast('خطا در ثبت پرسنل در دیتابیس مرکزی.');
    }
  };

  const handleDeleteCustomPerson = async (code: string) => {
    try {
      await apiService.deletePersonnel(code);
      const updatedPersonnel = allPersonnel.filter(p => p.code !== code);
      setAllPersonnel(updatedPersonnel);

      if (selectedPerson?.code === code) {
        const fallback = updatedPersonnel[0] || null;
        if (fallback) {
          handleSelectPerson(fallback);
        } else {
          handleNewBlankForm();
        }
      }
      showToast('پرسنل انتخابی از فهرست پرسنل حذف شد.');
    } catch (err) {
      console.error('خطا در حذف پرسنل:', err);
      showToast('خطا در حذف پرسنل از سرور.');
    }
  };

  const departmentOptions = React.useMemo(() => {
    const set = new Set<string>();
    allPersonnel.forEach(p => {
      if (p.dept && p.dept.trim()) {
        set.add(p.dept.trim());
      }
    });
    return Array.from(set).sort();
  }, [allPersonnel]);

  const handlePrint = () => {
    window.print();
  };

  const hasCustomEdits = isHydrated && Boolean(selectedPerson && savedFormsMap[selectedPerson.code]);

  const personHeaderData = {
    fullName: formData.fullName,
    fatherName: formData.fatherName,
    nationalId: formData.nationalId,
    employeeId: formData.employeeId,
    fileNumber: formData.fileNumber,
    curJobTitle: formData.curJobTitle,
    curJobDuty: formData.curJobDuty,
    examType: formData.examType,
    examDate: formData.examDate,
  };

  return (
    <div className="min-h-screen bg-slate-200/90 flex flex-col antialiased text-slate-800 selection:bg-blue-200" dir="rtl">
      <Toolbar
        currentPerson={selectedPerson}
        onPrint={handlePrint}
        onShowPrintPreview={() => {
          setPrintModalData(null);
          setShowPrintPreviewModal(true);
        }}
        onClear={handleClear}
        onNewBlankForm={handleNewBlankForm}
        onOpenSaveNewPersonnel={() => setShowSaveNewPersonnelModal(true)}
        isNewPersonnelDraft={isNewPersonnelDraft}
        onResetPersonToDefault={handleResetPersonToDefault}
        hasCustomEdits={hasCustomEdits}
        saveStatus={saveStatus}
        onShowHelp={() => setShowHelpModal(true)}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        isSidebarOpen={isSidebarOpen}
        zoomLevel={zoomLevel}
        onZoomChange={setZoomLevel}
        onResetZoom={() => setZoomLevel(1.0)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenArchive={() => setShowArchiveModal(true)}
        onOpenAnalytics={() => setShowAnalyticsModal(true)}
        onOpenSaveToArchive={() => setShowSaveArchiveModal(true)}
        onQuickSaveDossier={handleQuickSaveDossier}
        archiveRecordsCount={archiveRecords.length}
        activeRecordTitle={activeArchiveRecord?.recordTitle || null}
      />

      <div className="flex-1 flex relative">
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="fixed top-20 right-0 z-30 bg-slate-900/95 hover:bg-blue-600 text-white pl-3.5 pr-2.5 py-2 rounded-l-xl shadow-xl border-y border-l border-slate-700/80 flex items-center gap-2 cursor-pointer transition-all duration-200 no-print group"
            title="باز کردن منوی پرسنل"
          >
            <Users className="w-4 h-4 text-blue-400 group-hover:text-white" />
            <span className="text-[8pt] font-bold">فهرست پرسنل</span>
            <span className="text-[7.2pt] font-mono bg-slate-800 group-hover:bg-blue-700 px-1.5 py-0.5 rounded text-slate-300 group-hover:text-white">
              {allPersonnel.length}
            </span>
          </button>
        )}

        <Sidebar
          personnelList={allPersonnel}
          selectedPersonCode={selectedPerson?.code || null}
          onSelectPerson={handleSelectPerson}
          onNewPersonnel={handleNewBlankForm}
          onDeleteCustomPerson={handleDeleteCustomPerson}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(prev => !prev)}
          recordsCountMap={getPersonnelRecordsCountMap(archiveRecords)}
          onOpenPersonArchive={person => {
            handleSelectPerson(person);
            setShowArchiveModal(true);
          }}
        />

        <main
          className={`flex-1 transition-[margin] duration-300 p-3 sm:p-6 flex flex-col items-center justify-start overflow-x-auto ${
            isSidebarOpen ? 'lg:mr-[320px]' : 'mr-0'
          }`}
        >
          {toastMessage && (
            <div className="w-full max-w-[210mm] mb-3 no-print bg-emerald-800 text-white text-[8.5pt] px-4 py-2.5 rounded-xl shadow-lg border border-emerald-600 flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                <span>{toastMessage}</span>
              </div>
              <button
                onClick={() => setToastMessage(null)}
                className="p-1 hover:bg-emerald-700 rounded text-emerald-200 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isNewPersonnelDraft && (
            <div className="w-full max-w-[210mm] mb-3 no-print bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white rounded-xl p-3 shadow-md flex items-center justify-between gap-3 flex-wrap border border-emerald-500/40">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-white/10 rounded-lg">
                  <UserPlus className="w-5 h-5 text-emerald-200" />
                </div>
                <div>
                  <p className="font-bold text-[8.8pt] flex items-center gap-1.5">
                    <span>در حال ایجاد فرم خام برای پرسنل جدید</span>
                    <span className="text-[7.2pt] bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-400/40">پیش‌نویس خام</span>
                  </p>
                  <p className="text-[7.6pt] text-emerald-100">
                    مشخصات هویتی و شغلی شاغل را در فرم وارد نمایید؛ سپس با کلیک روی «ثبت در لیست پرسنل» این پرونده در دیتابیس مشترک ذخیره خواهد شد.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSaveNewPersonnelModal(true)}
                  className="px-3.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 font-black rounded-lg text-[8pt] shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>ثبت در لیست پرسنل</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewPersonnelDraft(false);
                    if (allPersonnel.length > 0) {
                      handleSelectPerson(allPersonnel[0]);
                    }
                  }}
                  className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[7.5pt] transition-colors cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </div>
          )}

          <div className="w-full max-w-[210mm] mb-3 no-print flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-3.5 py-2 text-[8.3pt] text-blue-900 shadow-sm flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>
                <strong>پرونده جامع سلامت شغلی شاغل (۶ صفحه رسمی وزارت بهداشت):</strong> ۱. معاینات شغلی • ۲. شنوایی‌سنجی • ۳. سوابق پزشکی و ارگان‌ها • ۴. معاینات بالینی • ۵. آزمایشات و پاراکلینیک • ۶. نظریه نهایی طب کار.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowArchiveModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-md text-[7.8pt] font-bold flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
                title="مشاهده و مرور تمامی سوابق جدید و قدیمی پرسنل"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>آرشیو سوابق پرونده‌ها ({archiveRecords.length})</span>
              </button>
              <button
                onClick={() => {
                  setPrintModalData(null);
                  setShowPrintPreviewModal(true);
                }}
                className="text-blue-700 hover:text-blue-900 font-bold whitespace-nowrap underline underline-offset-2 flex items-center gap-1 cursor-pointer"
              >
                پیش‌نمایش و چاپ پرونده
              </button>
            </div>
          </div>

          <div
            className="print-page-container transition-transform origin-top my-1 flex flex-col items-center gap-8"
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
            }}
          >
            <div className={`w-full flex justify-center ${viewMode === 'page1' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <FormA4 data={formData} onChange={handleFormChange} />
            </div>

            <div className={`w-full flex justify-center ${viewMode === 'page2' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <AudiometryFormA4
                personData={personHeaderData}
                data={formData.audiometry}
                onChange={handleAudiometryChange}
                isAutoSyncEnabled={autoSyncAudiometry}
                onToggleAutoSync={toggleAutoSyncAudiometry}
                onSyncFromPage5={handleSyncFromPage5ToPage2}
              />
            </div>

            <div className={`w-full flex justify-center ${viewMode === 'page3' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <MedicalHistoryFormA4
                personData={personHeaderData}
                data={formData.medicalHistory}
                onChange={handleMedicalHistoryChange}
              />
            </div>

            <div className={`w-full flex justify-center ${viewMode === 'page4' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <PhysicalExamFormA4
                personData={personHeaderData}
                data={formData.physicalExam}
                onChange={handlePhysicalExamChange}
              />
            </div>

            <div className={`w-full flex justify-center ${viewMode === 'page5' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <ParaclinicalFormA4
                personData={personHeaderData}
                data={formData.paraclinical}
                onChange={handleParaclinicalChange}
                isAutoSyncEnabled={autoSyncAudiometry}
                onToggleAutoSync={toggleAutoSyncAudiometry}
                onSyncFromPage2={handleSyncFromPage2ToPage5}
              />
            </div>

            <div className={`w-full flex justify-center ${viewMode === 'page6' || viewMode === 'all' ? 'block' : 'hidden print:block'}`}>
              <FinalOpinionFormA4
                personData={personHeaderData}
                data={formData.finalOpinion}
                onChange={handleFinalOpinionChange}
              />
            </div>
          </div>
        </main>
      </div>

      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 no-print animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative" dir="rtl">
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-4 left-4 p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-slate-900 text-base mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              راهنمای استفاده از سامانه پرونده پزشکی
            </h3>
            <div className="space-y-3 text-[8.5pt] text-slate-700 leading-relaxed">
              <p>
                این سامانه مختص ثبت، تکمیل تعاملی، ویرایش و چاپ ۶ صفحه رسمی پرونده جامع معاینات سلامت شغلی شاغل مصوب وزارت بهداشت با ذخیره‌سازی متمرکز روی سرور است:
              </p>
              <ul className="list-disc pr-4 space-y-1">
                <li><strong>صفحه ۱:</strong> مشخصات فردی، سوابق شغلی و ارزیابی عوامل زیان‌آور محیط کار</li>
                <li><strong>صفحه ۲:</strong> ارزیابی شنوایی‌سنجی، رسم ادیوگرام راست و چپ و آزمون‌های گفتاری</li>
                <li><strong>صفحه ۳:</strong> سوابق فردی، خانوادگی، پزشکی و علائم حیاتی و معاینات اولیه ارگان‌ها</li>
                <li><strong>صفحه ۴:</strong> معاینات بالینی دستگاه‌ها و ارگان‌های بدن (بخش دهم)</li>
                <li><strong>صفحه ۵:</strong> آزمایش‌های پاراکلینیک، اسپیرومتری و بینایی‌سنجی (بخش یازدهم)</li>
                <li><strong>صفحه ۶:</strong> اقدامات پاراکلینیک تکمیلی (CXR, ECG)، ثبت مشاوره‌ها و ارجاع‌ها، و نظریه نهایی متخصص طب کار</li>
                <li>می‌توانید با استفاده از زبانه‌های بالای صفحه بین صفحات جابجا شده یا با انتخاب گزینه «همه صفحات» هر ۶ صفحه را همزمان مشاهده و تکمیل فرمایید.</li>
                <li>برای چاپ دقیق و فیت شده روی برگه A4، از دکمه «پیش‌نمایش و چاپ» یا کلید میانبر Ctrl+P استفاده نمایید.</li>
              </ul>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-[8.5pt] hover:bg-blue-700 cursor-pointer"
              >
                متوجه شدم
              </button>
            </div>
          </div>
        </div>
      )}

      <PersonnelArchiveModal
        isOpen={showArchiveModal}
        onClose={() => setShowArchiveModal(false)}
        selectedPerson={selectedPerson}
        allPersonnel={allPersonnel}
        records={archiveRecords}
        activeRecordId={activeArchiveRecordId}
        onRecordsChange={(newRecords) => {
          setArchiveRecords(newRecords);
          apiService.syncFormsBatch(newRecords, 'replace').catch(err => {
            console.error('خطا در همگام‌سازی آرشیو با سرور:', err);
          });
        }}
        onLoadRecord={(rec) => {
          handleSelectArchiveRecord(rec);
          setShowArchiveModal(false);
        }}
        onOpenSaveModal={() => {
          setShowArchiveModal(false);
          setShowSaveArchiveModal(true);
        }}
        onPrintRecord={(rec) => {
          setPrintModalData(rec);
          setShowArchiveModal(false);
          setShowPrintPreviewModal(true);
        }}
        onOpenAnalytics={() => {
          setShowArchiveModal(false);
          setShowAnalyticsModal(true);
        }}
      />

      <AnalyticsDashboardModal
        isOpen={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
        records={archiveRecords}
      />

      <SaveToArchiveModal
        isOpen={showSaveArchiveModal}
        onClose={() => setShowSaveArchiveModal(false)}
        formData={formData}
        activeRecord={activeArchiveRecord}
        allRecords={archiveRecords}
        onSave={(options) => {
          handleSaveToArchiveSubmit(options);
          setShowSaveArchiveModal(false);
        }}
      />

      <PrintPreviewModal
        isOpen={showPrintPreviewModal}
        onClose={() => {
          setShowPrintPreviewModal(false);
          setPrintModalData(null);
        }}
        data={printModalData ? printModalData.data : formData}
        onPrint={handlePrint}
      />

      <ConfirmClearModal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirmClear={handleConfirmClear}
        onConfirmBlankNewPersonnel={handleNewBlankForm}
      />

      <SaveNewPersonnelModal
        isOpen={showSaveNewPersonnelModal}
        onClose={() => setShowSaveNewPersonnelModal(false)}
        formData={formData}
        suggestedCode={generateNextPersonnelCode(allPersonnel)}
        departmentOptions={departmentOptions}
        onSavePerson={handleSaveNewPerson}
      />
    </div>
  );
}
