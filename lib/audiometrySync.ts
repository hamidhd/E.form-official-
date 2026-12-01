/**
 * ماژول همگام‌سازی دوطرفه داده‌های شنوایی‌سنجی (برگه دوم و برگه پنجم بند ب)
 * Bi-directional synchronization between Page 2 (AudiometryFormA4) and Page 5 Section 7 Part B (ParaclinicalFormA4)
 */

import { AudiometryDataState } from '@/components/AudiometryFormA4';
import { EarThresholds } from '@/components/AudiogramChart';
import {
  ParaclinicalAndFitnessState,
  Page5ParaclinicalState,
  Page5AudiometryFrequencies,
  INITIAL_PARACLINICAL_STATE,
} from './occupationalExamTypes';

export const AUDIOMETRY_FREQ_MAP: Array<{
  p5Key: keyof Page5AudiometryFrequencies;
  earKey: keyof EarThresholds;
  label: string;
}> = [
  { p5Key: 'f500', earKey: 'hz500', label: '۵۰۰' },
  { p5Key: 'f1000', earKey: 'hz1000', label: '۱۰۰۰' },
  { p5Key: 'f2000', earKey: 'hz2000', label: '۲۰۰۰' },
  { p5Key: 'f3000', earKey: 'hz3000', label: '۳۰۰۰' },
  { p5Key: 'f4000', earKey: 'hz4000', label: '۴۰۰۰' },
  { p5Key: 'f6000', earKey: 'hz6000', label: '۶۰۰۰' },
  { p5Key: 'f8000', earKey: 'hz8000', label: '۸۰۰۰' },
];

/**
 * همگام‌سازی داده‌های شنوایی‌سنجی از برگه دوم (AudiometryFormA4) به برگه پنجم (بند ب پاراکلینیک)
 */
export function syncAudiometryPage2ToPage5(
  audio: AudiometryDataState,
  currentParaclinical?: ParaclinicalAndFitnessState
): ParaclinicalAndFitnessState {
  const cur = currentParaclinical || INITIAL_PARACLINICAL_STATE;
  const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
  const curAudio5 = p5.audiometry;

  const nextRightAC: Page5AudiometryFrequencies = { ...curAudio5.rightEar.ac };
  const nextRightBC: Page5AudiometryFrequencies = { ...curAudio5.rightEar.bc };
  const nextLeftAC: Page5AudiometryFrequencies = { ...curAudio5.leftEar.ac };
  const nextLeftBC: Page5AudiometryFrequencies = { ...curAudio5.leftEar.bc };

  AUDIOMETRY_FREQ_MAP.forEach(({ p5Key, earKey }) => {
    nextRightAC[p5Key] = audio.rightAC?.[earKey] ?? '';
    nextRightBC[p5Key] = audio.rightBC?.[earKey] ?? '';
    nextLeftAC[p5Key] = audio.leftAC?.[earKey] ?? '';
    nextLeftBC[p5Key] = audio.leftBC?.[earKey] ?? '';
  });

  const examDate = audio.audioExamDate || audio.patientDate || curAudio5.examDate;
  const interpretation = audio.reportNotes || curAudio5.interpretation;

  const updatedPage5Data: Page5ParaclinicalState = {
    ...p5,
    audiometry: {
      ...curAudio5,
      examDate,
      rightEar: {
        ...curAudio5.rightEar,
        ac: nextRightAC,
        bc: nextRightBC,
        srt: audio.srtRight !== undefined ? audio.srtRight : curAudio5.rightEar.srt,
        sds: audio.sdsRightScore !== undefined ? audio.sdsRightScore : curAudio5.rightEar.sds,
      },
      leftEar: {
        ...curAudio5.leftEar,
        ac: nextLeftAC,
        bc: nextLeftBC,
        srt: audio.srtLeft !== undefined ? audio.srtLeft : curAudio5.leftEar.srt,
        sds: audio.sdsLeftScore !== undefined ? audio.sdsLeftScore : curAudio5.leftEar.sds,
      },
      interpretation,
    },
  };

  return {
    ...cur,
    page5Data: updatedPage5Data,
  };
}

/**
 * همگام‌سازی داده‌های شنوایی‌سنجی از برگه پنجم بند ب به برگه دوم (AudiometryFormA4)
 */
export function syncAudiometryPage5ToPage2(
  p5Audio: Page5ParaclinicalState['audiometry'],
  currentAudio: AudiometryDataState
): AudiometryDataState {
  const nextRightAC: EarThresholds = { ...(currentAudio.rightAC || {}) };
  const nextRightBC: EarThresholds = { ...(currentAudio.rightBC || {}) };
  const nextLeftAC: EarThresholds = { ...(currentAudio.leftAC || {}) };
  const nextLeftBC: EarThresholds = { ...(currentAudio.leftBC || {}) };

  AUDIOMETRY_FREQ_MAP.forEach(({ p5Key, earKey }) => {
    nextRightAC[earKey] = p5Audio.rightEar.ac[p5Key] ?? '';
    nextRightBC[earKey] = p5Audio.rightEar.bc[p5Key] ?? '';
    nextLeftAC[earKey] = p5Audio.leftEar.ac[p5Key] ?? '';
    nextLeftBC[earKey] = p5Audio.leftEar.bc[p5Key] ?? '';
  });

  return {
    ...currentAudio,
    patientDate: p5Audio.examDate || currentAudio.patientDate,
    audioExamDate: p5Audio.examDate || currentAudio.audioExamDate,
    rightAC: nextRightAC,
    rightBC: nextRightBC,
    leftAC: nextLeftAC,
    leftBC: nextLeftBC,
    srtRight: p5Audio.rightEar.srt !== undefined ? p5Audio.rightEar.srt : currentAudio.srtRight,
    sdsRightScore: p5Audio.rightEar.sds !== undefined ? p5Audio.rightEar.sds : currentAudio.sdsRightScore,
    srtLeft: p5Audio.leftEar.srt !== undefined ? p5Audio.leftEar.srt : currentAudio.srtLeft,
    sdsLeftScore: p5Audio.leftEar.sds !== undefined ? p5Audio.leftEar.sds : currentAudio.sdsLeftScore,
    reportNotes: p5Audio.interpretation !== undefined && p5Audio.interpretation !== ''
      ? p5Audio.interpretation
      : currentAudio.reportNotes,
  };
}
