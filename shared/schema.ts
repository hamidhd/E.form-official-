import type { Person } from '../lib/personnelData';
import type { PersonnelArchiveRecord } from '../lib/archiveStore';

/**
 * Shared Central Database Schema (E.Form + sycho)
 *
 * جدول مشترک `personnel` به گونه‌ای طراحی شده که هم سامانه معاینات شغلی (E.Form)
 * و هم پروژه `sycho` به صورت همزمان از یک جدول واحد و استاندارد استفاده کنند.
 */
export const SHARED_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS personnel (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(64) NOT NULL UNIQUE,
  fname VARCHAR(120) NOT NULL,
  lname VARCHAR(120) NOT NULL DEFAULT '',
  full_name VARCHAR(255) GENERATED ALWAYS AS (TRIM(fname || ' ' || lname)) STORED,
  natid VARCHAR(32) NOT NULL DEFAULT '',
  bdate VARCHAR(32) NOT NULL DEFAULT '',
  gender VARCHAR(24) NOT NULL DEFAULT 'مذکر',
  children VARCHAR(16) NOT NULL DEFAULT '0',
  marital VARCHAR(32) NOT NULL DEFAULT 'متأهل',
  jobtitle VARCHAR(200) NOT NULL DEFAULT '',
  dept VARCHAR(200) NOT NULL DEFAULT '',
  start_date VARCHAR(32) NOT NULL DEFAULT '',
  father_name VARCHAR(120) NOT NULL DEFAULT '',
  military VARCHAR(64) NOT NULL DEFAULT '',
  military_exemption_reason TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  source_app VARCHAR(32) NOT NULL DEFAULT 'eform',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_personnel_natid ON personnel (natid);
CREATE INDEX IF NOT EXISTS idx_personnel_dept ON personnel (dept);
CREATE INDEX IF NOT EXISTS idx_personnel_source_app ON personnel (source_app);

CREATE TABLE IF NOT EXISTS occupational_forms (
  id VARCHAR(128) PRIMARY KEY,
  person_code VARCHAR(64) NOT NULL,
  person_name VARCHAR(255) NOT NULL DEFAULT '',
  national_id VARCHAR(32) NOT NULL DEFAULT '',
  dept VARCHAR(200) NOT NULL DEFAULT '',
  jobtitle VARCHAR(200) NOT NULL DEFAULT '',
  record_title VARCHAR(255) NOT NULL DEFAULT '',
  exam_date VARCHAR(32) NOT NULL DEFAULT '',
  exam_type VARCHAR(24) NOT NULL DEFAULT 'periodic',
  periodic_turn VARCHAR(64) NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  summary JSONB NOT NULL,
  form_data JSONB NOT NULL,
  created_at VARCHAR(64) NOT NULL DEFAULT '',
  updated_at VARCHAR(64) NOT NULL DEFAULT '',
  db_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  db_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_occupational_forms_person_code ON occupational_forms (person_code);
CREATE INDEX IF NOT EXISTS idx_occupational_forms_exam_date ON occupational_forms (exam_date);
CREATE INDEX IF NOT EXISTS idx_occupational_forms_exam_type ON occupational_forms (exam_type);

CREATE TABLE IF NOT EXISTS app_workspace_state (
  app_name VARCHAR(32) NOT NULL DEFAULT 'eform',
  state_key VARCHAR(128) NOT NULL,
  state_value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (app_name, state_key)
);
`;

export interface SharedPersonnelRow {
  id?: number;
  code: string;
  fname: string;
  lname: string;
  full_name?: string;
  natid: string;
  bdate: string;
  gender: string;
  children: string;
  marital: string;
  jobtitle: string;
  dept: string;
  start_date?: string;
  father_name?: string;
  military?: string;
  military_exemption_reason?: string;
  address?: string;
  is_custom?: boolean;
  source_app?: 'eform' | 'sycho' | string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface OccupationalFormRow {
  id: string;
  person_code: string;
  person_name: string;
  national_id: string;
  dept: string;
  jobtitle: string;
  record_title: string;
  exam_date: string;
  exam_type: 'initial' | 'periodic' | 'special';
  periodic_turn?: string;
  tags?: string[];
  notes?: string;
  summary: PersonnelArchiveRecord['summary'];
  form_data: PersonnelArchiveRecord['data'];
  created_at: string;
  updated_at: string;
}

export function mapSharedRowToPerson(row: SharedPersonnelRow): Person {
  return {
    code: String(row.code),
    fname: row.fname || '',
    lname: row.lname || '',
    natid: row.natid || '',
    bdate: row.bdate || '',
    gender: row.gender || 'مذکر',
    children: row.children || '0',
    marital: row.marital || 'متأهل',
    jobtitle: row.jobtitle || '',
    dept: row.dept || '',
    startDate: row.start_date || '',
    fatherName: row.father_name || '',
    military: row.military || '',
    militaryExemptionReason: row.military_exemption_reason || '',
    address: row.address || '',
    isCustom: Boolean(row.is_custom),
  };
}

export function mapPersonToSharedRow(
  person: Person,
  sourceApp: 'eform' | 'sycho' = 'eform'
): SharedPersonnelRow {
  return {
    code: String(person.code).trim(),
    fname: (person.fname || '').trim(),
    lname: (person.lname || '').trim(),
    natid: (person.natid || '').trim(),
    bdate: (person.bdate || '').trim(),
    gender: (person.gender || 'مذکر').trim(),
    children: (person.children || '0').trim(),
    marital: (person.marital || 'متأهل').trim(),
    jobtitle: (person.jobtitle || '').trim(),
    dept: (person.dept || '').trim(),
    start_date: (person.startDate || '').trim(),
    father_name: (person.fatherName || '').trim(),
    military: (person.military || '').trim(),
    military_exemption_reason: (person.militaryExemptionReason || '').trim(),
    address: (person.address || '').trim(),
    is_custom: Boolean(person.isCustom),
    source_app: sourceApp,
    is_active: true,
  };
}

export function mapFormRowToArchiveRecord(row: OccupationalFormRow): PersonnelArchiveRecord {
  return {
    id: row.id,
    personCode: row.person_code,
    personName: row.person_name,
    nationalId: row.national_id,
    dept: row.dept,
    jobtitle: row.jobtitle,
    recordTitle: row.record_title,
    examDate: row.exam_date,
    examType: row.exam_type,
    periodicTurn: row.periodic_turn || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    notes: row.notes || '',
    summary: row.summary,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    data: row.form_data,
  };
}
