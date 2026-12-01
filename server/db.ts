import fs from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import { Person, PERSONNEL_LIST } from '../lib/personnelData';
import {
  PersonnelArchiveRecord,
  extractRecordSummary,
  generateDefaultSeedArchive,
} from '../lib/archiveStore';
import {
  SHARED_SCHEMA_SQL,
  SharedPersonnelRow,
  OccupationalFormRow,
  mapSharedRowToPerson,
  mapPersonToSharedRow,
  mapFormRowToArchiveRecord,
} from '../shared/schema';

interface LocalCentralDbSnapshot {
  personnel: SharedPersonnelRow[];
  forms: PersonnelArchiveRecord[];
  workspaceState: Record<string, unknown>;
}

const LOCAL_DB_FILE = path.resolve(process.cwd(), 'data', 'central-db.json');

let pgPool: Pool | null = null;
let usingPostgres = false;
let initialized = false;

let localCache: LocalCentralDbSnapshot = {
  personnel: [],
  forms: [],
  workspaceState: {
    autoSyncAudiometry: true,
  },
};

export function isPostgresConnected(): boolean {
  return usingPostgres;
}

async function persistLocalCache(): Promise<void> {
  try {
    await fs.mkdir(path.dirname(LOCAL_DB_FILE), { recursive: true });
    await fs.writeFile(LOCAL_DB_FILE, JSON.stringify(localCache, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[central-db] Unable to persist local JSON snapshot:', err);
  }
}

async function loadOrSeedLocalCache(): Promise<void> {
  try {
    const raw = await fs.readFile(LOCAL_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LocalCentralDbSnapshot>;
    localCache = {
      personnel: Array.isArray(parsed.personnel) && parsed.personnel.length > 0
        ? parsed.personnel
        : PERSONNEL_LIST.map(p => mapPersonToSharedRow(p, 'eform')),
      forms: Array.isArray(parsed.forms) && parsed.forms.length > 0
        ? parsed.forms
        : generateDefaultSeedArchive(),
      workspaceState:
        parsed.workspaceState && typeof parsed.workspaceState === 'object'
          ? parsed.workspaceState
          : { autoSyncAudiometry: true },
    };
  } catch {
    localCache = {
      personnel: PERSONNEL_LIST.map(p => mapPersonToSharedRow(p, 'eform')),
      forms: generateDefaultSeedArchive(),
      workspaceState: { autoSyncAudiometry: true },
    };
    await persistLocalCache();
  }
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;

  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  if (databaseUrl) {
    try {
      const pool = new Pool({ connectionString: databaseUrl });
      await pool.query('SELECT 1');
      await pool.query(SHARED_SCHEMA_SQL);

      // Seed shared personnel table if empty
      const { rows: countPersonnelRows } = await pool.query<{ cnt: string }>(
        'SELECT COUNT(*)::text AS cnt FROM personnel'
      );
      if (Number(countPersonnelRows[0]?.cnt || 0) === 0) {
        for (const p of PERSONNEL_LIST) {
          const row = mapPersonToSharedRow(p, 'eform');
          await pool.query(
            `INSERT INTO personnel (
              code, fname, lname, natid, bdate, gender, children, marital,
              jobtitle, dept, start_date, father_name, military,
              military_exemption_reason, address, is_custom, source_app, is_active
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8,
              $9, $10, $11, $12, $13,
              $14, $15, $16, $17, $18
            ) ON CONFLICT (code) DO NOTHING`,
            [
              row.code,
              row.fname,
              row.lname,
              row.natid,
              row.bdate,
              row.gender,
              row.children,
              row.marital,
              row.jobtitle,
              row.dept,
              row.start_date || '',
              row.father_name || '',
              row.military || '',
              row.military_exemption_reason || '',
              row.address || '',
              Boolean(row.is_custom),
              row.source_app || 'eform',
              true,
            ]
          );
        }
      }

      // Seed occupational_forms table if empty
      const { rows: countFormsRows } = await pool.query<{ cnt: string }>(
        'SELECT COUNT(*)::text AS cnt FROM occupational_forms'
      );
      if (Number(countFormsRows[0]?.cnt || 0) === 0) {
        const seedForms = generateDefaultSeedArchive();
        for (const rec of seedForms) {
          await pool.query(
            `INSERT INTO occupational_forms (
              id, person_code, person_name, national_id, dept, jobtitle,
              record_title, exam_date, exam_type, periodic_turn, tags,
              notes, summary, form_data, created_at, updated_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6,
              $7, $8, $9, $10, $11::jsonb,
              $12, $13::jsonb, $14::jsonb, $15, $16
            ) ON CONFLICT (id) DO NOTHING`,
            [
              rec.id,
              rec.personCode,
              rec.personName,
              rec.nationalId,
              rec.dept,
              rec.jobtitle,
              rec.recordTitle,
              rec.examDate,
              rec.examType,
              rec.periodicTurn || '',
              JSON.stringify(rec.tags || []),
              rec.notes || '',
              JSON.stringify(rec.summary),
              JSON.stringify(rec.data),
              rec.createdAt,
              rec.updatedAt,
            ]
          );
        }
      }

      pgPool = pool;
      usingPostgres = true;
      initialized = true;
      console.log('[central-db] Connected to central PostgreSQL (shared personnel + occupational_forms)');
      return;
    } catch (err) {
      console.warn('[central-db] PostgreSQL connection failed, falling back to local central store:', err);
    }
  }

  await loadOrSeedLocalCache();
  usingPostgres = false;
  initialized = true;
  console.log('[central-db] Using local central database store (data/central-db.json)');
}

export async function listPersonnel(query?: string, dept?: string): Promise<Person[]> {
  await initDatabase();

  let list: Person[];
  if (usingPostgres && pgPool) {
    const { rows } = await pgPool.query<SharedPersonnelRow>(
      `SELECT code, fname, lname, natid, bdate, gender, children, marital,
              jobtitle, dept, start_date, father_name, military,
              military_exemption_reason, address, is_custom, source_app
       FROM personnel
       WHERE is_active = TRUE
       ORDER BY is_custom DESC, code ASC`
    );
    list = rows.map(mapSharedRowToPerson);
  } else {
    const customFirst = localCache.personnel.filter(p => p.is_custom);
    const rest = localCache.personnel.filter(p => !p.is_custom);
    list = [...customFirst, ...rest].map(mapSharedRowToPerson);
  }

  const q = (query || '').trim().toLowerCase();
  return list.filter(p => {
    const matchDept = !dept || dept === 'all' || p.dept === dept;
    const matchQ =
      !q ||
      p.fname.toLowerCase().includes(q) ||
      p.lname.toLowerCase().includes(q) ||
      `${p.fname} ${p.lname}`.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.natid.toLowerCase().includes(q) ||
      (p.dept || '').toLowerCase().includes(q) ||
      (p.jobtitle || '').toLowerCase().includes(q);
    return matchDept && matchQ;
  });
}

export async function upsertPersonnel(
  person: Person,
  sourceApp: 'eform' | 'sycho' = 'eform'
): Promise<Person> {
  await initDatabase();
  const row = mapPersonToSharedRow({ ...person, isCustom: person.isCustom ?? true }, sourceApp);

  if (usingPostgres && pgPool) {
    const { rows } = await pgPool.query<SharedPersonnelRow>(
      `INSERT INTO personnel (
        code, fname, lname, natid, bdate, gender, children, marital,
        jobtitle, dept, start_date, father_name, military,
        military_exemption_reason, address, is_custom, source_app, is_active, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13,
        $14, $15, $16, $17, TRUE, NOW()
      )
      ON CONFLICT (code) DO UPDATE SET
        fname = EXCLUDED.fname,
        lname = EXCLUDED.lname,
        natid = EXCLUDED.natid,
        bdate = EXCLUDED.bdate,
        gender = EXCLUDED.gender,
        children = EXCLUDED.children,
        marital = EXCLUDED.marital,
        jobtitle = EXCLUDED.jobtitle,
        dept = EXCLUDED.dept,
        start_date = EXCLUDED.start_date,
        father_name = EXCLUDED.father_name,
        military = EXCLUDED.military,
        military_exemption_reason = EXCLUDED.military_exemption_reason,
        address = EXCLUDED.address,
        is_custom = EXCLUDED.is_custom,
        source_app = EXCLUDED.source_app,
        is_active = TRUE,
        updated_at = NOW()
      RETURNING *`,
      [
        row.code,
        row.fname,
        row.lname,
        row.natid,
        row.bdate,
        row.gender,
        row.children,
        row.marital,
        row.jobtitle,
        row.dept,
        row.start_date || '',
        row.father_name || '',
        row.military || '',
        row.military_exemption_reason || '',
        row.address || '',
        Boolean(row.is_custom),
        row.source_app || sourceApp,
      ]
    );
    return mapSharedRowToPerson(rows[0]);
  }

  const idx = localCache.personnel.findIndex(p => p.code === row.code);
  if (idx >= 0) {
    localCache.personnel[idx] = { ...localCache.personnel[idx], ...row };
  } else {
    localCache.personnel.unshift(row);
  }
  await persistLocalCache();
  return mapSharedRowToPerson(row);
}

export async function deletePersonnelByCode(code: string): Promise<boolean> {
  await initDatabase();
  if (usingPostgres && pgPool) {
    const res = await pgPool.query(
      'UPDATE personnel SET is_active = FALSE, updated_at = NOW() WHERE code = $1',
      [code]
    );
    return (res.rowCount || 0) > 0;
  }

  const prevLen = localCache.personnel.length;
  localCache.personnel = localCache.personnel.filter(p => p.code !== code);
  await persistLocalCache();
  return localCache.personnel.length < prevLen;
}

export async function listForms(personCode?: string): Promise<PersonnelArchiveRecord[]> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    const query = personCode
      ? 'SELECT * FROM occupational_forms WHERE person_code = $1 ORDER BY exam_date DESC, db_updated_at DESC'
      : 'SELECT * FROM occupational_forms ORDER BY exam_date DESC, db_updated_at DESC';
    const params = personCode ? [personCode] : [];
    const { rows } = await pgPool.query<OccupationalFormRow>(query, params);
    return rows.map(mapFormRowToArchiveRecord);
  }

  const list = personCode
    ? localCache.forms.filter(r => r.personCode === personCode)
    : [...localCache.forms];
  return list.sort((a, b) => (b.examDate || '').localeCompare(a.examDate || ''));
}

export async function getFormById(id: string): Promise<PersonnelArchiveRecord | null> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    const { rows } = await pgPool.query<OccupationalFormRow>(
      'SELECT * FROM occupational_forms WHERE id = $1 LIMIT 1',
      [id]
    );
    return rows[0] ? mapFormRowToArchiveRecord(rows[0]) : null;
  }

  return localCache.forms.find(r => r.id === id) || null;
}

export async function upsertForm(record: PersonnelArchiveRecord): Promise<PersonnelArchiveRecord> {
  await initDatabase();
  const normalized: PersonnelArchiveRecord = {
    ...record,
    summary: extractRecordSummary(record.data),
  };

  if (usingPostgres && pgPool) {
    const { rows } = await pgPool.query<OccupationalFormRow>(
      `INSERT INTO occupational_forms (
        id, person_code, person_name, national_id, dept, jobtitle,
        record_title, exam_date, exam_type, periodic_turn, tags,
        notes, summary, form_data, created_at, updated_at, db_updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11::jsonb,
        $12, $13::jsonb, $14::jsonb, $15, $16, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        person_code = EXCLUDED.person_code,
        person_name = EXCLUDED.person_name,
        national_id = EXCLUDED.national_id,
        dept = EXCLUDED.dept,
        jobtitle = EXCLUDED.jobtitle,
        record_title = EXCLUDED.record_title,
        exam_date = EXCLUDED.exam_date,
        exam_type = EXCLUDED.exam_type,
        periodic_turn = EXCLUDED.periodic_turn,
        tags = EXCLUDED.tags,
        notes = EXCLUDED.notes,
        summary = EXCLUDED.summary,
        form_data = EXCLUDED.form_data,
        updated_at = EXCLUDED.updated_at,
        db_updated_at = NOW()
      RETURNING *`,
      [
        normalized.id,
        normalized.personCode,
        normalized.personName,
        normalized.nationalId,
        normalized.dept,
        normalized.jobtitle,
        normalized.recordTitle,
        normalized.examDate,
        normalized.examType,
        normalized.periodicTurn || '',
        JSON.stringify(normalized.tags || []),
        normalized.notes || '',
        JSON.stringify(normalized.summary),
        JSON.stringify(normalized.data),
        normalized.createdAt,
        normalized.updatedAt,
      ]
    );
    return mapFormRowToArchiveRecord(rows[0]);
  }

  const idx = localCache.forms.findIndex(r => r.id === normalized.id);
  if (idx >= 0) {
    localCache.forms[idx] = normalized;
  } else {
    localCache.forms.unshift(normalized);
  }
  await persistLocalCache();
  return normalized;
}

export async function bulkSyncForms(
  records: PersonnelArchiveRecord[],
  mode: 'merge' | 'replace' = 'merge'
): Promise<PersonnelArchiveRecord[]> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      if (mode === 'replace') {
        await client.query('DELETE FROM occupational_forms');
      }
      for (const rec of records) {
        const normalized = { ...rec, summary: extractRecordSummary(rec.data) };
        await client.query(
          `INSERT INTO occupational_forms (
            id, person_code, person_name, national_id, dept, jobtitle,
            record_title, exam_date, exam_type, periodic_turn, tags,
            notes, summary, form_data, created_at, updated_at, db_updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11::jsonb,
            $12, $13::jsonb, $14::jsonb, $15, $16, NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            person_code = EXCLUDED.person_code,
            person_name = EXCLUDED.person_name,
            national_id = EXCLUDED.national_id,
            dept = EXCLUDED.dept,
            jobtitle = EXCLUDED.jobtitle,
            record_title = EXCLUDED.record_title,
            exam_date = EXCLUDED.exam_date,
            exam_type = EXCLUDED.exam_type,
            periodic_turn = EXCLUDED.periodic_turn,
            tags = EXCLUDED.tags,
            notes = EXCLUDED.notes,
            summary = EXCLUDED.summary,
            form_data = EXCLUDED.form_data,
            updated_at = EXCLUDED.updated_at,
            db_updated_at = NOW()`,
          [
            normalized.id,
            normalized.personCode,
            normalized.personName,
            normalized.nationalId,
            normalized.dept,
            normalized.jobtitle,
            normalized.recordTitle,
            normalized.examDate,
            normalized.examType,
            normalized.periodicTurn || '',
            JSON.stringify(normalized.tags || []),
            normalized.notes || '',
            JSON.stringify(normalized.summary),
            JSON.stringify(normalized.data),
            normalized.createdAt,
            normalized.updatedAt,
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return listForms();
  }

  if (mode === 'replace') {
    localCache.forms = records.map(rec => ({
      ...rec,
      summary: extractRecordSummary(rec.data),
    }));
  } else {
    const map = new Map<string, PersonnelArchiveRecord>();
    localCache.forms.forEach(r => map.set(r.id, r));
    records.forEach(r =>
      map.set(r.id, { ...r, summary: extractRecordSummary(r.data) })
    );
    localCache.forms = Array.from(map.values());
  }
  await persistLocalCache();
  return listForms();
}

export async function deleteFormById(id: string): Promise<boolean> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    const res = await pgPool.query('DELETE FROM occupational_forms WHERE id = $1', [id]);
    return (res.rowCount || 0) > 0;
  }

  const prevLen = localCache.forms.length;
  localCache.forms = localCache.forms.filter(r => r.id !== id);
  await persistLocalCache();
  return localCache.forms.length < prevLen;
}

export async function getAllWorkspaceState(): Promise<Record<string, unknown>> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    const { rows } = await pgPool.query<{ state_key: string; state_value: unknown }>(
      "SELECT state_key, state_value FROM app_workspace_state WHERE app_name = 'eform'"
    );
    const out: Record<string, unknown> = {};
    for (const r of rows) {
      out[r.state_key] = r.state_value;
    }
    return out;
  }

  return { ...localCache.workspaceState };
}

export async function setWorkspaceState(key: string, value: unknown): Promise<void> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    await pgPool.query(
      `INSERT INTO app_workspace_state (app_name, state_key, state_value, updated_at)
       VALUES ('eform', $1, $2::jsonb, NOW())
       ON CONFLICT (app_name, state_key) DO UPDATE SET
         state_value = EXCLUDED.state_value,
         updated_at = NOW()`,
      [key, JSON.stringify(value ?? null)]
    );
    return;
  }

  localCache.workspaceState[key] = value;
  await persistLocalCache();
}

export async function deleteWorkspaceState(key: string): Promise<void> {
  await initDatabase();

  if (usingPostgres && pgPool) {
    await pgPool.query(
      "DELETE FROM app_workspace_state WHERE app_name = 'eform' AND state_key = $1",
      [key]
    );
    return;
  }

  delete localCache.workspaceState[key];
  await persistLocalCache();
}
