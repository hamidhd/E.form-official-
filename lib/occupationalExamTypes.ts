export interface SmokingInfo {
  status: 'no' | 'yes' | 'past';
  type: string;
  dailyAmount: string;
  durationYears: string;
  startAge: string;
}

export interface AlcoholSubstanceInfo {
  status: 'no' | 'yes';
  details: string;
}

export interface FemaleReproductiveInfo {
  pregnancies: string;
  deliveries: string;
  abortions: string;
  complications: string;
}

export interface RosItem {
  asymptomatic: boolean;
  notes: string;
}

export interface MedicalHistoryQuestion {
  id: number;
  question: string;
  answer: 'yes' | 'no' | '';
  details: string;
}

export interface OrganExamFindings {
  symptoms: string[];
  signs: string[];
  notes: string;
  withoutSymptom: boolean;
  withoutSign: boolean;
  otherSymptom?: string;
  otherSign?: string;
}

export interface Section5ExamState {
  vitalSigns: {
    examDate: string;
    weight: string;
    height: string;
    bloodPressure: string;
    pulseRate: string;
  };
  organs: {
    general: OrganExamFindings;
    eye: OrganExamFindings;
    skinHairNails: OrganExamFindings;
    entMouth: OrganExamFindings;
    headNeck: OrganExamFindings;
  };
}

export interface MedicalHistoryState {
  hospitalization: string;
  workAccidents: string;
  sickLeaves: string;
  medications: string;
  smoking: SmokingInfo;
  alcoholSubstance: AlcoholSubstanceInfo;
  femaleInfo: FemaleReproductiveInfo;
  questionnaire?: MedicalHistoryQuestion[];
  section5Exam?: Section5ExamState;
  diseases: {
    hypertension: boolean;
    ischemicHeart: boolean;
    asthmaCopd: boolean;
    diabetes: boolean;
    kidneyStone: boolean;
    pepticUlcer: boolean;
    hepatitisLiver: boolean;
    lumbarDisc: boolean;
    cervicalDisc: boolean;
    epilepsySeizure: boolean;
    migraine: boolean;
    allergySkin: boolean;
    thyroid: boolean;
    cancer: boolean;
    other: string;
  };
  familyHistory: {
    heartDisease: boolean;
    hypertension: boolean;
    diabetes: boolean;
    cancer: boolean;
    asthma: boolean;
    mentalHealth: boolean;
    other: string;
  };
  ros: {
    general: RosItem;
    eye: RosItem;
    ent: RosItem;
    respiratory: RosItem;
    cardiovascular: RosItem;
    gastrointestinal: RosItem;
    genitourinary: RosItem;
    musculoskeletal: RosItem;
    nervous: RosItem;
    skin: RosItem;
  };
  notes: string;
}

export interface PhysicalExamItem {
  normal: boolean;
  notes: string;
}

export interface PhysicalExamState {
  vitalSigns: {
    systolicBp: string;
    diastolicBp: string;
    pulseRate: string;
    respiratoryRate: string;
    temperature: string;
    height: string;
    weight: string;
    bmi: string;
    bmiStatus: string;
  };
  vision: {
    farRightWithout: string;
    farLeftWithout: string;
    farRightWith: string;
    farLeftWith: string;
    nearRight: string;
    nearLeft: string;
    colorVision: 'normal' | 'abnormal';
    colorVisionNote: string;
    visualField: 'normal' | 'abnormal';
  };
  systems: {
    headNeck: PhysicalExamItem;
    eyes: PhysicalExamItem;
    ent: PhysicalExamItem;
    chestLungs: PhysicalExamItem;
    heartCirculation: PhysicalExamItem;
    abdomen: PhysicalExamItem;
    herniaGenital: PhysicalExamItem;
    spine: PhysicalExamItem;
    orthopedicTests: PhysicalExamItem;
    extremities: PhysicalExamItem;
    nervousSystem: PhysicalExamItem;
    skin: PhysicalExamItem;
  };
  generalDoctorNotes: string;
  examinerName: string;
  page4Exam?: Page4ExamState;
}

export type Page4OrganKey =
  | 'respiratory'
  | 'cardiovascular'
  | 'abdomenPelvis'
  | 'genitourinary'
  | 'musculoskeletal'
  | 'nervousSystem'
  | 'psychiatric';

export interface Page4ExamState {
  organs: Record<Page4OrganKey, OrganExamFindings>;
  otherFindings: string;
  doctorInfo: {
    doctorName: string;
    medicalCouncilCode: string;
    examDate: string;
  };
}

export interface SpirometryState {
  fvcPred: string;
  fvcMeas: string;
  fvcPerc: string;
  fev1Pred: string;
  fev1Meas: string;
  fev1Perc: string;
  fev1FvcPred: string;
  fev1FvcMeas: string;
  fev1FvcPerc: string;
  pefPred: string;
  pefMeas: string;
  pefPerc: string;
  fef2575Pred: string;
  fef2575Meas: string;
  fef2575Perc: string;
  pattern: 'normal' | 'obstructive' | 'restrictive' | 'mixed';
  quality: 'good' | 'acceptable' | 'repeat_needed';
  notes: string;
}

export interface LabResultsState {
  wbc: string;
  rbc: string;
  hb: string;
  hct: string;
  plt: string;
  fbs: string;
  chol: string;
  tg: string;
  hdl: string;
  ldl: string;
  bun: string;
  cr: string;
  uaProtein: string;
  uaGlucose: string;
  uaBlood: string;
  uaWbc: string;
  uaRbc: string;
  ast: string;
  alt: string;
  alkp: string;
  otherNotes: string;
}

export interface ParaclinicalAndFitnessState {
  spirometry: SpirometryState;
  lab: LabResultsState;
  ecg: {
    rhythm: string;
    rate: string;
    interpretation: string;
    result: 'normal' | 'abnormal';
  };
  cxr: {
    date: string;
    interpretation: string;
    result: 'normal' | 'abnormal';
  };
  otherTestsNotes: string;
  fitness: {
    summary: string;
    status: 'fit' | 'conditional' | 'unfit' | 'referral';
    conditionalRestrictions: string;
    recommendations: string;
    nextExamDate: string;
    doctorName: string;
    medicalCouncilCode: string;
    examDate: string;
  };
  page5Data?: Page5ParaclinicalState;
}

export interface Page5SpecialTestItem {
  type: string;
  result: string;
  date: string;
}

export interface Page5AudiometryFrequencies {
  f500: string;
  f1000: string;
  f2000: string;
  f3000: string;
  f4000: string;
  f6000: string;
  f8000: string;
}

export interface Page5ParaclinicalState {
  labTests: {
    examDate: string;
    cbc: {
      wbc: string;
      rbc: string;
      hb: string;
      hct: string;
      plt: string;
    };
    ua: {
      prot: string;
      glu: string;
      rbc: string;
      wbc: string;
      bact: string;
    };
    fbs: string;
    totalChol: string;
    ldl: string;
    hdl: string;
    tg: string;
    bun: string;
    cr: string;
    alt: string;
    ast: string;
    alkPh: string;
    psa: string;
    hbsAg: string;
    seOb: string;
    ppd: string;
    specialTests: [Page5SpecialTestItem, Page5SpecialTestItem, Page5SpecialTestItem];
  };
  optometry: {
    examDate: string;
    visualAcuity: {
      rightWithCorrection: string;
      rightWithoutCorrection: string;
      leftWithCorrection: string;
      leftWithoutCorrection: string;
    };
    colorVision: {
      right: 'normal' | 'abnormal' | '';
      left: 'normal' | 'abnormal' | '';
    };
    visualField: {
      right: 'normal' | 'abnormal' | '';
      left: 'normal' | 'abnormal' | '';
    };
    depthVisionArcSec: string;
  };
  audiometry: {
    examDate: string;
    rightEar: {
      ac: Page5AudiometryFrequencies;
      bc: Page5AudiometryFrequencies;
      srt: string;
      sds: string;
    };
    leftEar: {
      ac: Page5AudiometryFrequencies;
      bc: Page5AudiometryFrequencies;
      srt: string;
      sds: string;
    };
    interpretation: string;
  };
  spirometry: {
    examDate: string;
    fev1FvcRatio: string;
    fvcValue: string;
    fev1Value: string;
    vext: string;
    pef: string;
    fef2575: string;
    interpretation: string;
  };
}

export const INITIAL_MEDICAL_HISTORY_STATE: MedicalHistoryState = {
  hospitalization: 'بدون سابقه بستری یا جراحی مهم',
  workAccidents: 'بدون سابقه حادثه ناشی از کار',
  sickLeaves: 'ندارد',
  medications: 'عدم مصرف داروی مزمن',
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
  diseases: {
    hypertension: false,
    ischemicHeart: false,
    asthmaCopd: false,
    diabetes: false,
    kidneyStone: false,
    pepticUlcer: false,
    hepatitisLiver: false,
    lumbarDisc: false,
    cervicalDisc: false,
    epilepsySeizure: false,
    migraine: false,
    allergySkin: false,
    thyroid: false,
    cancer: false,
    other: '',
  },
  familyHistory: {
    heartDisease: false,
    hypertension: false,
    diabetes: false,
    cancer: false,
    asthma: false,
    mentalHealth: false,
    other: '',
  },
  ros: {
    general: { asymptomatic: true, notes: '' },
    eye: { asymptomatic: true, notes: '' },
    ent: { asymptomatic: true, notes: '' },
    respiratory: { asymptomatic: true, notes: '' },
    cardiovascular: { asymptomatic: true, notes: '' },
    gastrointestinal: { asymptomatic: true, notes: '' },
    genitourinary: { asymptomatic: true, notes: '' },
    musculoskeletal: { asymptomatic: true, notes: '' },
    nervous: { asymptomatic: true, notes: '' },
    skin: { asymptomatic: true, notes: '' },
  },
  notes: 'شاغل از نظر کلیه سیستم‌ها بدون علامت فعال و در سلامت عمومی ارزیابی شد.',
  section5Exam: {
    vitalSigns: {
      examDate: '1403/07/20',
      weight: '75',
      height: '175',
      bloodPressure: '120/80',
      pulseRate: '76',
    },
    organs: {
      general: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      eye: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      skinHairNails: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      entMouth: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      headNeck: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
    },
  },
};

export const INITIAL_PHYSICAL_EXAM_STATE: PhysicalExamState = {
  vitalSigns: {
    systolicBp: '120',
    diastolicBp: '80',
    pulseRate: '76',
    respiratoryRate: '16',
    temperature: '36.8',
    height: '175',
    weight: '75',
    bmi: '24.5',
    bmiStatus: 'طبیعی (نرمال)',
  },
  vision: {
    farRightWithout: '10/10',
    farLeftWithout: '10/10',
    farRightWith: '',
    farLeftWith: '',
    nearRight: 'J1',
    nearLeft: 'J1',
    colorVision: 'normal',
    colorVisionNote: 'طبیعی (ایشی‌هارا کامل)',
    visualField: 'normal',
  },
  systems: {
    headNeck: { normal: true, notes: 'تیروئید و غدد لنفاوی طبیعی، بدون توده' },
    eyes: { normal: true, notes: 'ملتحمه شفاف، قرنیه نرمال، مردمک‌ها واکنشی به نور' },
    ent: { normal: true, notes: 'اتوسکوپی دوطرفه پرده تمپان سالم، حلق و لوزه‌ها نرمال' },
    chestLungs: { normal: true, notes: 'سمع ریه‌ها شفاف، صداهای وزیکولار واضح، بدون ویز یا رال' },
    heartCirculation: { normal: true, notes: 'صداهای قلبی S1, S2 طبیعی و ریتمیک، فاقد سوفل، نبض‌های محیطی لمس‌پذیر' },
    abdomen: { normal: true, notes: 'نرم، غیرحساس، بدون تندرنس، کبد و طحال غیرقابل لمس' },
    herniaGenital: { normal: true, notes: 'فاقد هرنی اینگوینال، معاینه بدون علامت' },
    spine: { normal: true, notes: 'انحناهای طبیعی ستون فقرات، دامنه حرکتی کامل، بدون درد لمسی' },
    orthopedicTests: { normal: true, notes: 'تست‌های SLR، فالن و تینل منفی دوطرفه' },
    extremities: { normal: true, notes: 'مفاصل بدون تورم یا محدودیت حرکتی، فاقد واریس مشهود' },
    nervousSystem: { normal: true, notes: 'رفلکس‌های وتری نرمال، حس سطحی و عمقی سالم، تست رومبرگ منفی' },
    skin: { normal: true, notes: 'پوست سالم، فاقد اسکار، ضایعه، درماتیت یا اگزمای تماسی' },
  },
  generalDoctorNotes: 'معاینات بالینی در تمامی ارگان‌ها در محدوده طبیعی و فاقد یافته پاتولوژیک است.',
  examinerName: 'دکتر محمد حقیقت',
  page4Exam: {
    organs: {
      respiratory: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      cardiovascular: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      abdomenPelvis: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      genitourinary: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      musculoskeletal: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      nervousSystem: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      psychiatric: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
    },
    otherFindings: '',
    doctorInfo: {
      doctorName: 'دکتر محمد حقیقت',
      medicalCouncilCode: '142850',
      examDate: '1403/07/20',
    },
  },
};

export const INITIAL_PARACLINICAL_STATE: ParaclinicalAndFitnessState = {
  spirometry: {
    fvcPred: '4.50',
    fvcMeas: '4.45',
    fvcPerc: '99',
    fev1Pred: '3.80',
    fev1Meas: '3.75',
    fev1Perc: '98',
    fev1FvcPred: '82',
    fev1FvcMeas: '84',
    fev1FvcPerc: '102',
    pefPred: '8.5',
    pefMeas: '8.3',
    pefPerc: '97',
    fef2575Pred: '4.2',
    fef2575Meas: '4.1',
    fef2575Perc: '97',
    pattern: 'normal',
    quality: 'good',
    notes: 'الگوی اسپیرومتری طبیعی (Normal Spirometry) با تکرارپذیری مطلوب و بدون شواهد انسداد یا تحدید.',
  },
  lab: {
    wbc: '6.8',
    rbc: '4.9',
    hb: '14.8',
    hct: '44.2',
    plt: '240',
    fbs: '92',
    chol: '178',
    tg: '135',
    hdl: '46',
    ldl: '105',
    bun: '16',
    cr: '0.9',
    uaProtein: 'Neg',
    uaGlucose: 'Neg',
    uaBlood: 'Neg',
    uaWbc: '1-2',
    uaRbc: '0-1',
    ast: '22',
    alt: '25',
    alkp: '185',
    otherNotes: 'شمارش سلول‌های خونی، قند، پروفایل لیپید، تست‌های کلیوی، آنزیم‌های کبد و آنالیز ادرار نرمال است.',
  },
  ecg: {
    rhythm: 'سینوسی طبیعی (NSR)',
    rate: '74 bpm',
    interpretation: 'ریتم سینوسی نرمال، محور طبیعی، فاقد تغییرات ایسکمیک حاد قطعه ST یا موج T.',
    result: 'normal',
  },
  cxr: {
    date: '',
    interpretation: 'اندازه قلب و مدیاستن طبیعی، پارانشیم ریه‌ها پاک و فاقد ارتشاح، توده یا ضایعه پاتولوژیک.',
    result: 'normal',
  },
  otherTestsNotes: 'بررسی‌های بیولوژیکی و آزمایشگاهی متناسب با عوامل زیان‌آور شغلی انجام و کنترل گردید.',
  fitness: {
    summary: 'معاینات پزشکی، پاراکلینیکی، شنوایی‌سنجی و اسپیرومتری در حد طبیعی و سازگار با شرایط کار.',
    status: 'fit',
    conditionalRestrictions: 'اشتغال بلامانع است. توصیه به رعایت بهداشت فردی و استفاده مستمر از وسایل حفاظت فردی تخصصی (گوشی و عینک حفاظتی).',
    recommendations: '۱. استفاده مستمر از گوشی حفاظتی در محیط با تراز صوت بالا\n۲. آموزش اصول صحیح ارگونومی و جابجایی بار\n۳. شرکت منظم در معاینات دوره‌ای سالیانه',
    nextExamDate: '۱ سال بعد',
    doctorName: 'دکتر محمد حقیقت',
    medicalCouncilCode: '142850',
    examDate: '',
  },
  page5Data: {
    labTests: {
      examDate: '1403/07/20',
      cbc: {
        wbc: '6.8',
        rbc: '4.9',
        hb: '14.8',
        hct: '44.2',
        plt: '240',
      },
      ua: {
        prot: 'Neg',
        glu: 'Neg',
        rbc: '0-1',
        wbc: '1-2',
        bact: 'Neg',
      },
      fbs: '92',
      totalChol: '178',
      ldl: '105',
      hdl: '46',
      tg: '135',
      bun: '16',
      cr: '0.9',
      alt: '25',
      ast: '22',
      alkPh: '185',
      psa: '0.8',
      hbsAg: 'Neg',
      seOb: 'Neg',
      ppd: 'Neg',
      specialTests: [
        { type: '', result: '', date: '' },
        { type: '', result: '', date: '' },
        { type: '', result: '', date: '' },
      ],
    },
    optometry: {
      examDate: '1403/07/20',
      visualAcuity: {
        rightWithCorrection: '',
        rightWithoutCorrection: '10',
        leftWithCorrection: '',
        leftWithoutCorrection: '10',
      },
      colorVision: {
        right: 'normal',
        left: 'normal',
      },
      visualField: {
        right: 'normal',
        left: 'normal',
      },
      depthVisionArcSec: '40',
    },
    audiometry: {
      examDate: '1403/07/20',
      rightEar: {
        ac: { f500: '15', f1000: '15', f2000: '20', f3000: '20', f4000: '25', f6000: '20', f8000: '15' },
        bc: { f500: '15', f1000: '15', f2000: '20', f3000: '20', f4000: '20', f6000: '20', f8000: '15' },
        srt: '15',
        sds: '100%',
      },
      leftEar: {
        ac: { f500: '15', f1000: '15', f2000: '15', f3000: '20', f4000: '20', f6000: '20', f8000: '15' },
        bc: { f500: '15', f1000: '15', f2000: '15', f3000: '20', f4000: '20', f6000: '20', f8000: '15' },
        srt: '15',
        sds: '100%',
      },
      interpretation: 'شنوایی در هر دو گوش در محدوده هنجار (Normal Hearing) ارزیابی شد.',
    },
    spirometry: {
      examDate: '1403/07/20',
      fev1FvcRatio: '84%',
      fvcValue: '4.45 (99%)',
      fev1Value: '3.75 (98%)',
      vext: '< 100 ml',
      pef: '8.3 (97%)',
      fef2575: '4.1 (97%)',
      interpretation: 'الگوی اسپیرومتری طبیعی (Normal Spirometry) فاقد علایم انسداد یا تحدید ریوی.',
    },
  },
};

export interface ConsultationReferralItem {
  id: number;
  date: string;
  referralReason: string;
  specialtyType: string;
  referralResult: string;
}

export interface FinalMedicalOpinionState {
  // د) سایر اقدامات پاراکلینیک در صورت لزوم
  cxrFindings: string;
  cxrDate: string;
  ecgFindings: string;
  ecgDate: string;
  otherImagingResults: string;

  // ۸ ثبت مشاوره ها و نتایج ارجاع‌ها
  referrals: ConsultationReferralItem[];

  // ۹ نظریه نهایی پزشک متخصص طب کار/سلامت شغلی در خصوص کار شاغل
  fitnessResult: 'fit' | 'conditional' | 'unfit' | '';
  conditionalConditions: string;
  unfitReasons: string;
  medicalRecommendations: string;

  // مشخصات پزشک و امضا
  doctorName: string;
  healthExamCode: string;
  decisionDate: string;
}

export const INITIAL_FINAL_OPINION_STATE: FinalMedicalOpinionState = {
  cxrFindings: 'طبیعی، فاقد کدرشدگی، بدون شواهد ندول یا فیبروز و پاتولوژی حاد ریوی (Normal P-A CXR)',
  cxrDate: '1403/07/20',
  ecgFindings: 'ریتم سینوسی نرمال، فاقد تغییرات ایسکمیک، بلوک قلبی یا آریتمی (Normal ECG)',
  ecgDate: '1403/07/20',
  otherImagingResults: 'سونوگرافی و بررسی‌های تصویربرداری تکمیلی بر اساس پروتکل شغلی انجام گردید و فاقد یافته غیرطبیعی است.',
  referrals: [
    {
      id: 1,
      date: '',
      referralReason: '',
      specialtyType: '',
      referralResult: '',
    },
    {
      id: 2,
      date: '',
      referralReason: '',
      specialtyType: '',
      referralResult: '',
    },
  ],
  fitnessResult: 'fit',
  conditionalConditions: '',
  unfitReasons: '',
  medicalRecommendations: '۱. استفاده مستمر از وسایل حفاظت فردی مناسب (گوشی حفاظتی و دستکش کار ایمنی).\n۲. رعایت اصول استاندارد ارگونومی در حمل دستی بار و پیشگیری از خستگی اسکلتی-عضلانی.\n۳. شرکت در معاینات دوره‌ای سالیانه سلامت شغلی.',
  doctorName: '',
  healthExamCode: '',
  decisionDate: '',
};

