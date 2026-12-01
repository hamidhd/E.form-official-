import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response, NextFunction } from 'express';
import {
  initDatabase,
  isPostgresConnected,
  listPersonnel,
  upsertPersonnel,
  deletePersonnelByCode,
  listForms,
  getFormById,
  upsertForm,
  bulkSyncForms,
  deleteFormById,
  getAllWorkspaceState,
  setWorkspaceState,
  deleteWorkspaceState,
} from './server/db';
import type { Person } from './lib/personnelData';
import type { PersonnelArchiveRecord } from './lib/archiveStore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function normalizeBasePath(raw?: string): string {
  const trimmed = (raw || '/').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading.slice(0, -1) : withLeading;
}

const BASE_PATH = normalizeBasePath(process.env.BASE_PATH || process.env.VITE_BASE_PATH || '/');
const ALLOWED_STATE_KEYS = new Set([
  'activeFormDraft',
  'activeRecordId',
  'savedFormsMap',
  'autoSyncAudiometry',
]);

function getParam(val: string | string[] | undefined): string {
  return (Array.isArray(val) ? val[0] : val || '').trim();
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '20mb' }));

  const apiRouter = express.Router();

  // Healthcheck
  apiRouter.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'eform',
      basePath: BASE_PATH || '/',
      database: isPostgresConnected() ? 'postgresql' : 'local-central-store',
    });
  });

  // === Shared Personnel Routes (/api/personnel) ===
  apiRouter.get(
    '/personnel',
    asyncHandler(async (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const dept = typeof req.query.dept === 'string' ? req.query.dept : undefined;
      const personnel = await listPersonnel(q, dept);
      res.json({ personnel });
    })
  );

  apiRouter.post(
    '/personnel',
    asyncHandler(async (req, res) => {
      const body = req.body as Partial<Person> & { sourceApp?: 'eform' | 'sycho' };
      const code = typeof body?.code === 'string' ? body.code.trim() : '';
      const fname = typeof body?.fname === 'string' ? body.fname.trim() : '';
      const lname = typeof body?.lname === 'string' ? body.lname.trim() : '';

      if (!code || (!fname && !lname)) {
        res.status(400).json({ error: 'کد پرسنلی و نام شاغل الزامی است.' });
        return;
      }

      const person: Person = {
        code,
        fname: fname || 'پرسنل',
        lname: lname || '',
        natid: typeof body.natid === 'string' ? body.natid.trim() : '',
        bdate: typeof body.bdate === 'string' ? body.bdate.trim() : '',
        gender: typeof body.gender === 'string' ? body.gender.trim() : 'مذکر',
        children: typeof body.children === 'string' ? body.children.trim() : '0',
        marital: typeof body.marital === 'string' ? body.marital.trim() : 'متأهل',
        jobtitle: typeof body.jobtitle === 'string' ? body.jobtitle.trim() : '',
        dept: typeof body.dept === 'string' ? body.dept.trim() : '',
        startDate: typeof body.startDate === 'string' ? body.startDate.trim() : '',
        fatherName: typeof body.fatherName === 'string' ? body.fatherName.trim() : '',
        military: typeof body.military === 'string' ? body.military.trim() : '',
        militaryExemptionReason:
          typeof body.militaryExemptionReason === 'string'
            ? body.militaryExemptionReason.trim()
            : '',
        address: typeof body.address === 'string' ? body.address.trim() : '',
        isCustom: body.isCustom ?? true,
      };

      const sourceApp = body.sourceApp === 'sycho' ? 'sycho' : 'eform';
      const saved = await upsertPersonnel(person, sourceApp);
      res.status(201).json({ person: saved });
    })
  );

  apiRouter.put(
    '/personnel/:code',
    asyncHandler(async (req, res) => {
      const code = getParam(req.params.code);
      const body = req.body as Partial<Person> & { sourceApp?: 'eform' | 'sycho' };
      if (!code) {
        res.status(400).json({ error: 'کد پرسنلی نامعتبر است.' });
        return;
      }
      const person: Person = {
        code,
        fname: typeof body.fname === 'string' ? body.fname.trim() : 'پرسنل',
        lname: typeof body.lname === 'string' ? body.lname.trim() : '',
        natid: typeof body.natid === 'string' ? body.natid.trim() : '',
        bdate: typeof body.bdate === 'string' ? body.bdate.trim() : '',
        gender: typeof body.gender === 'string' ? body.gender.trim() : 'مذکر',
        children: typeof body.children === 'string' ? body.children.trim() : '0',
        marital: typeof body.marital === 'string' ? body.marital.trim() : 'متأهل',
        jobtitle: typeof body.jobtitle === 'string' ? body.jobtitle.trim() : '',
        dept: typeof body.dept === 'string' ? body.dept.trim() : '',
        startDate: typeof body.startDate === 'string' ? body.startDate.trim() : '',
        fatherName: typeof body.fatherName === 'string' ? body.fatherName.trim() : '',
        address: typeof body.address === 'string' ? body.address.trim() : '',
        isCustom: body.isCustom ?? true,
      };
      const saved = await upsertPersonnel(person, body.sourceApp === 'sycho' ? 'sycho' : 'eform');
      res.json({ person: saved });
    })
  );

  apiRouter.delete(
    '/personnel/:code',
    asyncHandler(async (req, res) => {
      const code = getParam(req.params.code);
      if (!code) {
        res.status(400).json({ error: 'کد پرسنلی الزامی است.' });
        return;
      }
      const deleted = await deletePersonnelByCode(code);
      res.json({ deleted });
    })
  );

  // === Occupational Forms Archive Routes (/api/forms) ===
  apiRouter.get(
    '/forms',
    asyncHandler(async (req, res) => {
      const personCode =
        typeof req.query.personCode === 'string' ? req.query.personCode.trim() : undefined;
      const forms = await listForms(personCode);
      res.json({ forms });
    })
  );

  apiRouter.get(
    '/forms/:id',
    asyncHandler(async (req, res) => {
      const form = await getFormById(getParam(req.params.id));
      if (!form) {
        res.status(404).json({ error: 'پرونده مورد نظر یافت نشد.' });
        return;
      }
      res.json({ form });
    })
  );

  apiRouter.post(
    '/forms',
    asyncHandler(async (req, res) => {
      const record = req.body as PersonnelArchiveRecord;
      if (!record || typeof record !== 'object' || !record.id || !record.data) {
        res.status(400).json({ error: 'اطلاعات پرونده معاینه شغلی نامعتبر است.' });
        return;
      }
      const saved = await upsertForm(record);
      res.status(201).json({ form: saved });
    })
  );

  apiRouter.put(
    '/forms/:id',
    asyncHandler(async (req, res) => {
      const record = req.body as PersonnelArchiveRecord;
      if (!record || typeof record !== 'object' || !record.data) {
        res.status(400).json({ error: 'بدنه درخواست نامعتبر است.' });
        return;
      }
      const saved = await upsertForm({ ...record, id: getParam(req.params.id) });
      res.json({ form: saved });
    })
  );

  apiRouter.post(
    '/forms/bulk',
    asyncHandler(async (req, res) => {
      const { records, mode } = req.body as {
        records?: PersonnelArchiveRecord[];
        mode?: 'merge' | 'replace';
      };
      if (!Array.isArray(records)) {
        res.status(400).json({ error: 'فهرست رکوردها نامعتبر است.' });
        return;
      }
      const syncMode = mode === 'replace' ? 'replace' : 'merge';
      const updated = await bulkSyncForms(records, syncMode);
      res.json({ forms: updated });
    })
  );

  apiRouter.delete(
    '/forms/:id',
    asyncHandler(async (req, res) => {
      const deleted = await deleteFormById(getParam(req.params.id));
      res.json({ deleted });
    })
  );

  // === Workspace State Routes (/api/state) ===
  apiRouter.get(
    '/state',
    asyncHandler(async (_req, res) => {
      const state = await getAllWorkspaceState();
      res.json({ state });
    })
  );

  apiRouter.put(
    '/state/:key',
    asyncHandler(async (req, res) => {
      const key = getParam(req.params.key);
      if (!ALLOWED_STATE_KEYS.has(key)) {
        res.status(400).json({ error: 'کلید وضعیت نامعتبر است.' });
        return;
      }
      await setWorkspaceState(key, req.body?.value);
      res.json({ ok: true });
    })
  );

  apiRouter.delete(
    '/state/:key',
    asyncHandler(async (req, res) => {
      const key = getParam(req.params.key);
      if (!ALLOWED_STATE_KEYS.has(key)) {
        res.status(400).json({ error: 'کلید وضعیت نامعتبر است.' });
        return;
      }
      await deleteWorkspaceState(key);
      res.json({ ok: true });
    })
  );

  // Mount API under BASE_PATH/api
  app.use(`${BASE_PATH}/api`, apiRouter);

  // API error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[server] Request error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'خطای داخلی سرور رخ داد.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    if (BASE_PATH) {
      app.get('/', (_req, res) => {
        res.redirect(302, `${BASE_PATH}/`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const mountPath = BASE_PATH || '/';

    if (BASE_PATH) {
      app.get('/', (_req, res) => {
        res.redirect(302, `${BASE_PATH}/`);
      });
    }

    app.use(mountPath, express.static(distDir));
    app.use(mountPath, (req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[E.Form] Server running on http://0.0.0.0:${PORT}${BASE_PATH || '/'} (${IS_PROD ? 'production' : 'development'})`
    );
  });
}

startServer().catch(err => {
  console.error('[E.Form] Fatal startup error:', err);
  process.exit(1);
});
