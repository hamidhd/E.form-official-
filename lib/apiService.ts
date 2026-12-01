import type { Person } from './personnelData';
import type { PersonnelArchiveRecord } from './archiveStore';
import type { FormDataState } from '../components/FormA4';

/**
 * محاسبه مسیر پایه API با پشتیبانی از BASE_PATH در Vite (مثلاً /eform یا /)
 */
function resolveApiBase(): string {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  const normalized = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  return `${normalized}/api`;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${resolveApiBase()}${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error || `خطای سرور (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export interface WorkspaceStatePayload {
  activeFormDraft?: FormDataState | null;
  activeRecordId?: string | null;
  savedFormsMap?: Record<string, FormDataState>;
  autoSyncAudiometry?: boolean;
}

export const apiService = {
  // === Personnel API (/api/personnel) - Shared Table with sycho ===
  async getPersonnel(query?: string, dept?: string): Promise<Person[]> {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (dept && dept !== 'all') params.set('dept', dept);
    const qs = params.toString();
    const res = await requestJson<{ personnel: Person[] }>(
      `/personnel${qs ? `?${qs}` : ''}`
    );
    return res.personnel || [];
  },

  async savePersonnel(person: Person): Promise<Person> {
    const res = await requestJson<{ person: Person }>('/personnel', {
      method: 'POST',
      body: JSON.stringify({ ...person, sourceApp: 'eform' }),
    });
    return res.person;
  },

  async deletePersonnel(code: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/personnel/${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
  },

  // === Occupational Forms Archive API (/api/forms) ===
  async getForms(personCode?: string): Promise<PersonnelArchiveRecord[]> {
    const qs = personCode ? `?personCode=${encodeURIComponent(personCode)}` : '';
    const res = await requestJson<{ forms: PersonnelArchiveRecord[] }>(`/forms${qs}`);
    return res.forms || [];
  },

  async saveForm(record: PersonnelArchiveRecord): Promise<PersonnelArchiveRecord> {
    const res = await requestJson<{ form: PersonnelArchiveRecord }>('/forms', {
      method: 'POST',
      body: JSON.stringify(record),
    });
    return res.form;
  },

  async syncFormsBatch(
    records: PersonnelArchiveRecord[],
    mode: 'merge' | 'replace' = 'merge'
  ): Promise<PersonnelArchiveRecord[]> {
    const res = await requestJson<{ forms: PersonnelArchiveRecord[] }>('/forms/bulk', {
      method: 'POST',
      body: JSON.stringify({ records, mode }),
    });
    return res.forms || [];
  },

  async deleteForm(id: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/forms/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  // === Workspace State API (/api/state) - Replaces localStorage drafts/prefs ===
  async getWorkspaceState(): Promise<WorkspaceStatePayload> {
    const res = await requestJson<{ state: WorkspaceStatePayload }>('/state');
    return res.state || {};
  },

  async saveWorkspaceState<K extends keyof WorkspaceStatePayload>(
    key: K,
    value: WorkspaceStatePayload[K]
  ): Promise<void> {
    await requestJson<{ ok: boolean }>(`/state/${encodeURIComponent(String(key))}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    });
  },

  async deleteWorkspaceState(key: keyof WorkspaceStatePayload): Promise<void> {
    await requestJson<{ ok: boolean }>(`/state/${encodeURIComponent(String(key))}`, {
      method: 'DELETE',
    });
  },
};
