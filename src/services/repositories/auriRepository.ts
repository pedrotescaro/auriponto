// =============================================================================
// Auriponto — Repositório Unificado (Supabase quando configurado + Persistência Local Criptografada)
// Garante:
// - Bloqueio server-like de pontos `pending_review` em atendimentos
// - Snapshot imutável de protocolos e pontos em cada sessão
// - Versionamento preservado em anamneses e protocolos
// - Registro de auditoria imutável (append-only)
// - Isolamento RBAC para dados clínicos reais
// =============================================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEMO_ANAMNESES,
  DEMO_APPOINTMENTS,
  DEMO_AUDIT_LOGS,
  DEMO_CLINIC_ID,
  DEMO_CONSENTS,
  DEMO_EVOLUTIONS,
  DEMO_NOTIFICATIONS,
  DEMO_PATIENTS,
  DEMO_PROFILES,
  DEMO_SESSIONS,
} from '@/data/demoClinicalSeed';
import {
  AURICULAR_POINTS,
  AURICULAR_REGIONS,
  INITIAL_PROTOCOLS,
  PROTOCOL_CATEGORIES,
  REFERENCE_SYSTEMS,
  SCIENTIFIC_REFERENCES,
  WFAS_REFERENCES,
  SVG_VERSION,
} from '@/data/educationalSeed';
import { CONDITION_LIST_REFERENCE } from '@/data/conditionProtocols';
import { canAccessRealPatients, canReviewClinicalContent, canTryInSession, isDemoActor } from '@/services/permissions/rbac';
import { getEncryptedJson, setEncryptedJson } from '@/services/security/encryptedStorage';
import { SelectedSessionPoint } from '@/store/sessionDraftStore';
import { useSyncStore } from '@/store/syncStore';
import {
  Anamnesis,
  Appointment,
  AppointmentStatus,
  AppNotification,
  Attachment,
  AuditLog,
  AuricularPoint,
  ClinicalAssessment,
  ConsentType,
  Favorite,
  Laterality,
  LgpdRequest,
  LgpdRequestType,
  Patient,
  PatientConsent,
  PatientEvolution,
  PatientStatus,
  Protocol,
  ProtocolPoint,
  ProtocolSnapshot,
  ProtocolVersion,
  ReferenceSystemCode,
  ReviewStatus,
  ScientificReference,
  Session,
  SessionPointSnapshot,
  UserRole,
} from '@/types/domain';

export const EDU_CACHE_KEY = 'auri_edu_cache_v1';
const CLINICAL_STORE_KEY = 'auri_clinical_store_v1';

interface LocalDatabase {
  points: AuricularPoint[];
  protocols: Protocol[];
  protocolVersions: ProtocolVersion[];
  references: ScientificReference[];
  patients: Patient[];
  consents: PatientConsent[];
  anamneses: Anamnesis[];
  appointments: Appointment[];
  sessions: Session[];
  evolutions: PatientEvolution[];
  attachments: Attachment[];
  favorites: Favorite[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  lgpdRequests: LgpdRequest[];
}

function buildInitialDb(): LocalDatabase {
  const protocolVersions: ProtocolVersion[] = INITIAL_PROTOCOLS.map((p) => ({
    id: `pv-${p.id}-1`,
    protocol_id: p.id,
    version_number: 1,
    snapshot: buildProtocolSnapshot(p, AURICULAR_POINTS),
    change_summary: p.review_status === 'verified' ? 'Versão inicial catalogada e revisada.' : 'Importado da lista. Aguarda revisão clínica.',
    created_by: p.created_by ?? null,
    reviewed_by: p.reviewed_by_name ?? null,
    reviewed_at: p.reviewed_at ?? null,
    created_at: p.created_at,
  }));

  return {
    points: JSON.parse(JSON.stringify(AURICULAR_POINTS)),
    protocols: JSON.parse(JSON.stringify(INITIAL_PROTOCOLS)),
    protocolVersions,
    references: JSON.parse(JSON.stringify(SCIENTIFIC_REFERENCES)),
    patients: JSON.parse(JSON.stringify(DEMO_PATIENTS)),
    consents: JSON.parse(JSON.stringify(DEMO_CONSENTS)),
    anamneses: JSON.parse(JSON.stringify(DEMO_ANAMNESES)),
    appointments: JSON.parse(JSON.stringify(DEMO_APPOINTMENTS)),
    sessions: JSON.parse(JSON.stringify(DEMO_SESSIONS)),
    evolutions: JSON.parse(JSON.stringify(DEMO_EVOLUTIONS)),
    attachments: [],
    favorites: [
      {
        id: 'fav-init-1',
        user_id: '80000000-0000-0000-0000-000000000001',
        target_type: 'protocol',
        target_id: '60000000-0000-0000-0000-000000000001',
        created_at: '2026-11-01T10:00:00Z',
      },
      {
        id: 'fav-init-2',
        user_id: '80000000-0000-0000-0000-000000000001',
        target_type: 'protocol',
        target_id: '60000000-0000-0000-0000-000000000002',
        created_at: '2026-11-01T10:05:00Z',
      },
      {
        id: 'fav-init-3',
        user_id: '80000000-0000-0000-0000-000000000001',
        target_type: 'point',
        target_id: '50000000-0000-0000-0000-000000000001',
        created_at: '2026-11-01T10:10:00Z',
      },
    ],
    notifications: JSON.parse(JSON.stringify(DEMO_NOTIFICATIONS)),
    auditLogs: JSON.parse(JSON.stringify(DEMO_AUDIT_LOGS)),
    lgpdRequests: [],
  };
}

export function buildProtocolSnapshot(protocol: Protocol, allPoints: AuricularPoint[]): ProtocolSnapshot {
  return {
    protocol_id: protocol.id,
    protocol_name: protocol.name,
    version_number: protocol.current_version,
    reference_system_code: protocol.reference_system_code,
    therapeutic_objective: protocol.therapeutic_objective,
    materials: [...protocol.materials],
    application_guidelines: protocol.application_guidelines,
    precautions: protocol.precautions,
    contraindications: protocol.contraindications,
    captured_at: new Date().toISOString(),
    free_terms: protocol.free_terms,
    captured_points: protocol.points.map((pp) => {
      const pt = allPoints.find((item) => item.id === pp.point_id);
      return {
        point_id: pp.point_id,
        code: pt?.code ?? 'N/A',
        name_pt: pt?.name_pt ?? 'Ponto removido',
        region_code: pt?.region_code ?? 'CO',
        ...(pp.source_terms ? { source_terms: pp.source_terms } : {}),
        laterality: pp.laterality,
        material_suggestion: pp.material_suggestion,
      };
    }),
  };
}

let dbInstance: LocalDatabase | null = null;
const GB_REFERENCE_ID = '40000000-0000-0000-0000-000000000002';
const CONDITION_PREFIX = '61000000-';
let loadPromise: Promise<LocalDatabase> | null = null;

async function ensureDb(): Promise<LocalDatabase> {
  if (dbInstance) return dbInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const base = buildInitialDb();
    try {
      const cachedEdu = await AsyncStorage.getItem(EDU_CACHE_KEY);
      if (cachedEdu) {
        const parsed = JSON.parse(cachedEdu);
        if (Array.isArray(parsed.points)) {
          // Atualiza apenas o catálogo. As sessões e versões de protocolos são históricas.
          const saved = new Map<string, AuricularPoint>(parsed.points.map((item: AuricularPoint) => [item.id, item]));
          base.points = base.points.map((point) => {
            const old = saved.get(point.id);
            if (!old) return point;
            if (old.coordinates?.some((c) => c.svg_version === SVG_VERSION)) {
              return { ...old, reference_ids: [...new Set([...old.reference_ids, ...point.reference_ids])] };
            }
            // Aprovação antiga valia para a posição antiga. Mudou o mapa, vale a revisão do catálogo.
            if (old.review_status === 'verified' || old.review_status === point.review_status) return point;
            return { ...point, review_status: old.review_status, clinical_notes_pending: old.clinical_notes_pending ?? point.clinical_notes_pending };
          });
        }
        if (Array.isArray(parsed.protocols) && parsed.protocols.length > 0) {
          // Protocolo editado ou revisado fica como está. Os importados intactos seguem o catálogo.
          const untouched = (p: Protocol) =>
            p.id.startsWith(CONDITION_PREFIX) && p.current_version === 1 && p.review_status === 'pending_review' && !p.deleted_at;
          const kept: Protocol[] = parsed.protocols.filter((p: Protocol) => !untouched(p));
          const keptIds = new Set(kept.map((p) => p.id));
          base.protocols = kept.concat(base.protocols.filter((p) => !keptIds.has(p.id)));
        }
        if (Array.isArray(parsed.protocolVersions)) {
          const savedIds = new Set(parsed.protocolVersions.map((v: ProtocolVersion) => v.id));
          base.protocolVersions = parsed.protocolVersions.concat(base.protocolVersions.filter((v) => !savedIds.has(v.id)));
        }
        if (Array.isArray(parsed.references)) {
          const catalogOnly = [...WFAS_REFERENCES, CONDITION_LIST_REFERENCE];
          const extraIds = new Set(catalogOnly.map(ref => ref.id));
          base.references = parsed.references.filter((ref: ScientificReference) => !extraIds.has(ref.id)).map((ref: ScientificReference) =>
            ref.id === GB_REFERENCE_ID ? base.references.find(item => item.id === ref.id) ?? ref : ref
          ).concat(catalogOnly);
        }
      }
      const encryptedClinical = await getEncryptedJson<Partial<LocalDatabase>>(CLINICAL_STORE_KEY);
      if (encryptedClinical) {
        if (Array.isArray(encryptedClinical.patients)) base.patients = encryptedClinical.patients;
        if (Array.isArray(encryptedClinical.consents)) base.consents = encryptedClinical.consents;
        if (Array.isArray(encryptedClinical.anamneses)) base.anamneses = encryptedClinical.anamneses;
        if (Array.isArray(encryptedClinical.appointments)) base.appointments = encryptedClinical.appointments;
        if (Array.isArray(encryptedClinical.sessions)) base.sessions = encryptedClinical.sessions;
        if (Array.isArray(encryptedClinical.evolutions)) base.evolutions = encryptedClinical.evolutions;
        if (Array.isArray(encryptedClinical.attachments)) base.attachments = encryptedClinical.attachments;
        if (Array.isArray(encryptedClinical.favorites)) base.favorites = encryptedClinical.favorites;
        if (Array.isArray(encryptedClinical.notifications)) base.notifications = encryptedClinical.notifications;
        if (Array.isArray(encryptedClinical.auditLogs)) base.auditLogs = encryptedClinical.auditLogs;
        if (Array.isArray(encryptedClinical.lgpdRequests)) base.lgpdRequests = encryptedClinical.lgpdRequests;
      }
    } catch {
      // Usa estado inicial em memória
    }
    dbInstance = base;
    return base;
  })();

  return loadPromise;
}

async function persistDb(db: LocalDatabase): Promise<void> {
  try {
    await AsyncStorage.setItem(
      EDU_CACHE_KEY,
      JSON.stringify({
        points: db.points,
        protocols: db.protocols,
        protocolVersions: db.protocolVersions,
        references: db.references,
        cachedAt: new Date().toISOString(),
      })
    );
    await setEncryptedJson(CLINICAL_STORE_KEY, {
      patients: db.patients,
      consents: db.consents,
      anamneses: db.anamneses,
      appointments: db.appointments,
      sessions: db.sessions,
      evolutions: db.evolutions,
      attachments: db.attachments,
      favorites: db.favorites,
      notifications: db.notifications,
      auditLogs: db.auditLogs,
      lgpdRequests: db.lgpdRequests,
    });
  } catch {
    // Em ambientes sem storage (ex.: teste unitário isolado) mantém em memória
  }
}

function appendAudit(
  db: LocalDatabase,
  actorId: string,
  actorRole: UserRole,
  action: string,
  entityType: string,
  entityId?: string | null,
  metadata: Record<string, unknown> = {}
) {
  db.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor_id: actorId,
    actor_role: actorRole,
    clinic_id: DEMO_CLINIC_ID,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    metadata,
    created_at: new Date().toISOString(),
  });
}

function maybeQueueSync(
  entity_type: 'patient' | 'anamnesis' | 'session' | 'appointment' | 'protocol' | 'consent' | 'favorite',
  entity_id: string,
  operation: 'create' | 'update' | 'delete',
  payload: unknown
) {
  const { isOnline, enqueue } = useSyncStore.getState();
  if (!isOnline) {
    enqueue({ entity_type, entity_id, operation, payload });
  }
}

/** Utilitário para testes resetarem o banco em memória */
/** Esquece o que está em memória, para o próximo acesso ler o que ficou salvo. */
export function __reloadRepositoryForTests() {
  dbInstance = null;
  loadPromise = null;
}

export function __resetRepositoryForTests() {
  dbInstance = buildInitialDb();
  loadPromise = Promise.resolve(dbInstance);
}

// =============================================================================
// API do Repositório
// =============================================================================
export const auriRepository = {
  // Referências educacionais estáticas
  getReferenceSystems: () => REFERENCE_SYSTEMS,
  getRegions: () => AURICULAR_REGIONS,
  getProtocolCategories: () => PROTOCOL_CATEGORIES,

  // Pontos auriculares
  async getPoints(systemCode?: ReferenceSystemCode): Promise<AuricularPoint[]> {
    const db = await ensureDb();
    if (!systemCode) return [...db.points];
    return db.points.filter((p) => p.reference_system_code === systemCode);
  },

  async getPointById(id: string): Promise<AuricularPoint | null> {
    const db = await ensureDb();
    return db.points.find((p) => p.id === id) ?? null;
  },

  async reviewPoint(
    pointId: string,
    status: ReviewStatus,
    actorId: string,
    actorRole: UserRole,
    notes?: string
  ): Promise<AuricularPoint> {
    if (!canReviewClinicalContent(actorRole)) {
      throw new Error('Apenas revisores clínicos podem validar ou rejeitar pontos auriculares.');
    }
    const db = await ensureDb();
    const idx = db.points.findIndex((p) => p.id === pointId);
    if (idx === -1) throw new Error('Ponto não encontrado.');
    const updated: AuricularPoint = {
      ...db.points[idx],
      review_status: status,
      reviewed_by: actorId,
      reviewed_at: new Date().toISOString(),
      clinical_notes_pending: status === 'verified' ? null : notes ?? db.points[idx].clinical_notes_pending,
      coordinates: db.points[idx].coordinates.map((c) => ({ ...c, is_verified: status === 'verified' })),
      version: db.points[idx].version + 1,
    };
    db.points[idx] = updated;
    appendAudit(db, actorId, actorRole, 'POINT_REVIEWED', 'auricular_points', pointId, { status });
    await persistDb(db);
    return updated;
  },

  // Referências científicas
  async getReferences(): Promise<ScientificReference[]> {
    const db = await ensureDb();
    return [...db.references];
  },

  // Protocolos e versionamento
  async getProtocols(): Promise<Protocol[]> {
    const db = await ensureDb();
    return db.protocols.filter((p) => !p.deleted_at);
  },

  async getProtocolById(id: string): Promise<Protocol | null> {
    const db = await ensureDb();
    return db.protocols.find((p) => p.id === id && !p.deleted_at) ?? null;
  },

  async getProtocolVersions(protocolId: string): Promise<ProtocolVersion[]> {
    const db = await ensureDb();
    return db.protocolVersions
      .filter((v) => v.protocol_id === protocolId)
      .sort((a, b) => b.version_number - a.version_number);
  },

  async saveProtocol(
    input: {
      id?: string;
      name: string;
      description: string;
      therapeutic_objective: string;
      category_id: string;
      reference_system_code: ReferenceSystemCode;
      materials: string[];
      application_guidelines: string;
      precautions: string;
      contraindications: string;
      points: Omit<ProtocolPoint, 'id' | 'protocol_id'>[];
      change_summary: string;
    } & Pick<Protocol, 'free_terms' | 'medical_alert' | 'source_notes' | 'search_terms'>,
    actorId: string,
    actorRole: UserRole
  ): Promise<Protocol> {
    const db = await ensureDb();
    const now = new Date().toISOString();
    const refSys = REFERENCE_SYSTEMS.find((s) => s.code === input.reference_system_code) ?? REFERENCE_SYSTEMS[0];

    if (input.id) {
      const idx = db.protocols.findIndex((p) => p.id === input.id);
      if (idx === -1) throw new Error('Protocolo não encontrado.');
      const existing = db.protocols[idx];
      const nextVersion = existing.current_version + 1;
      const protocolPoints: ProtocolPoint[] = input.points.map((pp, order) => ({
        ...pp,
        id: `pp-${Date.now()}-${order}`,
        protocol_id: existing.id,
        sort_order: order + 1,
      }));
      const updated: Protocol = {
        ...existing,
        name: input.name,
        description: input.description,
        therapeutic_objective: input.therapeutic_objective,
        category_id: input.category_id,
        reference_system_id: refSys.id,
        reference_system_code: refSys.code,
        materials: input.materials,
        application_guidelines: input.application_guidelines,
        precautions: input.precautions,
        contraindications: input.contraindications,
        points: protocolPoints,
        current_version: nextVersion,
        updated_at: now,
      };
      db.protocols[idx] = updated;
      db.protocolVersions.push({
        id: `pv-${existing.id}-${nextVersion}`,
        protocol_id: existing.id,
        version_number: nextVersion,
        snapshot: buildProtocolSnapshot(updated, db.points),
        change_summary: input.change_summary || `Atualização para versão v${nextVersion}`,
        created_by: actorId,
        created_at: now,
      });
      appendAudit(db, actorId, actorRole, 'PROTOCOL_UPDATED', 'protocols', updated.id, { version: nextVersion });
      maybeQueueSync('protocol', updated.id, 'update', updated);
      await persistDb(db);
      return updated;
    }

    const newId = `proto-${Date.now()}`;
    const protocolPoints: ProtocolPoint[] = input.points.map((pp, order) => ({
      ...pp,
      id: `pp-${Date.now()}-${order}`,
      protocol_id: newId,
      sort_order: order + 1,
    }));
    const created: Protocol = {
      id: newId,
      clinic_id: DEMO_CLINIC_ID,
      created_by: actorId,
      category_id: input.category_id,
      reference_system_id: refSys.id,
      reference_system_code: refSys.code,
      is_system: false,
      is_public_educational: false,
      current_version: 1,
      name: input.name,
      description: input.description,
      therapeutic_objective: input.therapeutic_objective,
      materials: input.materials,
      application_guidelines: input.application_guidelines,
      precautions: input.precautions,
      contraindications: input.contraindications,
      evidence_level: 'traditional_empirical',
      review_status: canReviewClinicalContent(actorRole) ? 'verified' : 'pending_review',
      reviewed_by: canReviewClinicalContent(actorRole) ? actorId : null,
      reviewed_at: canReviewClinicalContent(actorRole) ? now : null,
      points: protocolPoints,
      free_terms: input.free_terms,
      medical_alert: input.medical_alert ?? null,
      source_notes: input.source_notes,
      search_terms: input.search_terms,
      reference_ids: [],
      created_at: now,
      updated_at: now,
    };
    db.protocols.unshift(created);
    db.protocolVersions.push({
      id: `pv-${newId}-1`,
      protocol_id: newId,
      version_number: 1,
      snapshot: buildProtocolSnapshot(created, db.points),
      change_summary: input.change_summary || 'Protocolo personalizado criado.',
      created_by: actorId,
      created_at: now,
    });
    appendAudit(db, actorId, actorRole, 'PROTOCOL_CREATED', 'protocols', newId, { name: created.name });
    maybeQueueSync('protocol', newId, 'create', created);
    await persistDb(db);
    return created;
  },

  async duplicateProtocol(protocolId: string, actorId: string, actorRole: UserRole): Promise<Protocol> {
    const original = await this.getProtocolById(protocolId);
    if (!original) throw new Error('Protocolo original não encontrado.');
    return this.saveProtocol(
      {
        name: `${original.name} (Cópia)`,
        description: original.description,
        therapeutic_objective: original.therapeutic_objective,
        category_id: '30000000-0000-0000-0000-000000000010',
        reference_system_code: original.reference_system_code,
        materials: [...original.materials],
        application_guidelines: original.application_guidelines,
        precautions: original.precautions,
        contraindications: original.contraindications,
        points: original.points.map((p) => ({
          point_id: p.point_id,
          laterality: p.laterality,
          material_suggestion: p.material_suggestion,
          notes: p.notes ?? null,
          sort_order: p.sort_order,
          source_terms: p.source_terms,
        })),
        free_terms: original.free_terms,
        medical_alert: original.medical_alert,
        source_notes: original.source_notes,
        search_terms: original.search_terms,
        change_summary: `Duplicado a partir de "${original.name}" (v${original.current_version}).`,
      },
      actorId,
      actorRole
    );
  },

  async reviewProtocol(protocolId: string, status: ReviewStatus, actorId: string, actorName: string, actorRole: UserRole): Promise<Protocol> {
    if (!canReviewClinicalContent(actorRole)) {
      throw new Error('Apenas revisores clínicos podem validar protocolos.');
    }
    const db = await ensureDb();
    const idx = db.protocols.findIndex((p) => p.id === protocolId);
    if (idx === -1) throw new Error('Protocolo não encontrado.');
    const updated: Protocol = {
      ...db.protocols[idx],
      review_status: status,
      reviewed_by: actorId,
      reviewed_by_name: actorName,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.protocols[idx] = updated;
    appendAudit(db, actorId, actorRole, 'PROTOCOL_REVIEWED', 'protocols', protocolId, { status });
    await persistDb(db);
    return updated;
  },

  // Pacientes (protegidos por RBAC)
  async getPatients(role: UserRole): Promise<Patient[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.patients.filter((p) => !p.deleted_at);
  },

  async getPatientById(id: string, role: UserRole): Promise<Patient | null> {
    if (!canAccessRealPatients(role)) return null;
    const db = await ensureDb();
    return db.patients.find((p) => p.id === id && !p.deleted_at) ?? null;
  },

  async savePatient(
    input: Partial<Patient> & { full_name: string; status: PatientStatus },
    actorId: string,
    actorRole: UserRole
  ): Promise<Patient> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Seu perfil não possui permissão para gerenciar prontuários de pacientes.');
    }
    const db = await ensureDb();
    const now = new Date().toISOString();

    if (input.id) {
      const idx = db.patients.findIndex((p) => p.id === input.id);
      if (idx === -1) throw new Error('Paciente não encontrado.');
      const updated: Patient = { ...db.patients[idx], ...input, updated_at: now };
      db.patients[idx] = updated;
      appendAudit(db, actorId, actorRole, 'PATIENT_UPDATED', 'patients', updated.id);
      maybeQueueSync('patient', updated.id, 'update', updated);
      await persistDb(db);
      return updated;
    }

    const created: Patient = {
      id: `pat-${Date.now()}`,
      clinic_id: DEMO_CLINIC_ID,
      professional_id: actorId,
      full_name: input.full_name,
      birth_date: input.birth_date ?? null,
      phone: input.phone ?? null,
      email: input.email ?? null,
      address: input.address ?? null,
      photo_path: input.photo_path ?? null,
      profession: input.profession ?? null,
      emergency_contact_name: input.emergency_contact_name ?? null,
      emergency_contact_phone: input.emergency_contact_phone ?? null,
      notes: input.notes ?? null,
      status: input.status,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    };
    db.patients.unshift(created);
    appendAudit(db, actorId, actorRole, 'PATIENT_CREATED', 'patients', created.id);
    maybeQueueSync('patient', created.id, 'create', created);
    await persistDb(db);
    return created;
  },

  async setPatientStatus(patientId: string, status: PatientStatus, actorId: string, actorRole: UserRole): Promise<Patient> {
    const existing = await this.getPatientById(patientId, actorRole);
    if (!existing) throw new Error('Paciente não encontrado ou acesso negado.');
    return this.savePatient({ ...existing, status }, actorId, actorRole);
  },

  /** Apaga do aparelho o paciente e tudo o que é dele. Não tem volta. */
  async deletePatient(patientId: string, actorId: string, actorRole: UserRole): Promise<void> {
    const existing = await this.getPatientById(patientId, actorRole);
    if (!existing) throw new Error('Paciente não encontrado ou acesso negado.');
    const db = await ensureDb();
    const others = (item: { patient_id?: string | null }) => item.patient_id !== patientId;
    db.patients = db.patients.filter((p) => p.id !== patientId);
    db.consents = db.consents.filter(others);
    db.anamneses = db.anamneses.filter(others);
    db.appointments = db.appointments.filter(others);
    db.sessions = db.sessions.filter(others);
    db.evolutions = db.evolutions.filter(others);
    db.attachments = db.attachments.filter(others);
    // O registro guarda que houve a exclusão, sem nome nem dado de saúde.
    appendAudit(db, actorId, actorRole, 'PATIENT_DELETED', 'patients', patientId);
    useSyncStore.getState().dropPatient(patientId);
    maybeQueueSync('patient', patientId, 'delete', null);
    await persistDb(db);
  },

  // Consentimentos LGPD
  async getConsentsByPatient(patientId: string, role: UserRole): Promise<PatientConsent[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.consents.filter((c) => c.patient_id === patientId);
  },

  async recordConsent(
    patientId: string,
    consentType: ConsentType,
    granted: boolean,
    actorId: string,
    actorRole: UserRole,
    notes?: string
  ): Promise<PatientConsent> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Permissão negada para registrar consentimentos.');
    }
    const db = await ensureDb();
    const now = new Date().toISOString();
    const consent: PatientConsent = {
      id: `cons-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      patient_id: patientId,
      clinic_id: DEMO_CLINIC_ID,
      consent_type: consentType,
      terms_version: 'v1.0-2026',
      granted,
      granted_at: granted ? now : null,
      revoked_at: granted ? null : now,
      recorded_by: actorId,
      notes: notes ?? null,
      created_at: now,
      updated_at: now,
    };
    db.consents.unshift(consent);
    appendAudit(db, actorId, actorRole, granted ? 'CONSENT_GRANTED' : 'CONSENT_REVOKED', 'patient_consents', consent.id, {
      patientId,
      consentType,
    });
    maybeQueueSync('consent', consent.id, 'create', consent);
    await persistDb(db);
    return consent;
  },

  // Anamnese com versionamento
  async getAnamnesesByPatient(patientId: string, role: UserRole): Promise<Anamnesis[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.anamneses
      .filter((a) => a.patient_id === patientId && !a.deleted_at)
      .sort((a, b) => b.version - a.version);
  },

  async saveAnamnesis(
    input: Omit<Anamnesis, 'id' | 'version' | 'clinic_id' | 'professional_id' | 'created_at' | 'updated_at'>,
    actorId: string,
    actorRole: UserRole
  ): Promise<Anamnesis> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Permissão negada para editar anamnese.');
    }
    const db = await ensureDb();
    const previous = db.anamneses
      .filter((a) => a.patient_id === input.patient_id && !a.deleted_at)
      .sort((a, b) => b.version - a.version)[0];
    const now = new Date().toISOString();
    const created: Anamnesis = {
      ...input,
      id: `anam-${Date.now()}`,
      clinic_id: DEMO_CLINIC_ID,
      professional_id: actorId,
      version: (previous?.version ?? 0) + 1,
      previous_version_id: previous?.id ?? null,
      created_at: now,
      updated_at: now,
    };
    db.anamneses.unshift(created);
    appendAudit(db, actorId, actorRole, input.status === 'draft' ? 'ANAMNESIS_DRAFT_SAVED' : 'ANAMNESIS_COMPLETED', 'anamneses', created.id, {
      patientId: input.patient_id,
      version: created.version,
    });
    maybeQueueSync('anamnesis', created.id, 'create', created);
    await persistDb(db);
    return created;
  },

  // Atendimentos (Sessões com snapshot imutável e bloqueio de pontos pendentes)
  async getSessions(role: UserRole, patientId?: string): Promise<Session[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.sessions
      .filter((s) => !s.deleted_at && (!patientId || s.patient_id === patientId))
      .sort((a, b) => b.session_date.localeCompare(a.session_date));
  },

  async getSessionById(id: string, role: UserRole): Promise<Session | null> {
    if (!canAccessRealPatients(role)) return null;
    const db = await ensureDb();
    return db.sessions.find((s) => s.id === id && !s.deleted_at) ?? null;
  },

  async createSession(
    input: {
      patient_id: string;
      appointment_id?: string | null;
      protocol_id?: string | null;
      current_complaint: string;
      laterality: Laterality;
      selectedPoints: SelectedSessionPoint[];
      initial: { pain_eva: number; stress_score: number; sleep_quality: number; wellbeing_score: number };
      final: { pain_eva: number; stress_score: number; sleep_quality: number; wellbeing_score: number };
      guidance_given: string;
      patient_reported_response: string;
      adverse_events: string;
      professional_notes: string;
      photo_uris?: string[];
      return_days?: number | null;
    },
    actorId: string,
    actorRole: UserRole
  ): Promise<Session> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Permissão negada para registrar atendimentos clínicos.');
    }
    const db = await ensureDb();

    const isLocalDemo = isDemoActor(actorId);

    // Validação crítica: fora da demonstração, rejeita qualquer ponto não verificado
    for (const sp of input.selectedPoints) {
      const pt = db.points.find((p) => p.id === sp.point_id);
      if (!pt || !canTryInSession(pt, isLocalDemo)) {
        throw new Error(
          `O ponto "${pt?.name_pt ?? sp.point_id}" está pendente de revisão clínica e não pode ser utilizado em atendimentos.`
        );
      }
    }

    const now = new Date().toISOString();
    const sessionId = `sess-${Date.now()}`;
    const latestAnamnesis = db.anamneses
      .filter((a) => a.patient_id === input.patient_id && !a.deleted_at)
      .sort((a, b) => b.version - a.version)[0];

    // Snapshot imutável do protocolo
    let protocolSnapshot: ProtocolSnapshot;
    const chosenProtocol = input.protocol_id ? db.protocols.find((p) => p.id === input.protocol_id) : null;
    if (chosenProtocol) {
      protocolSnapshot = buildProtocolSnapshot(chosenProtocol, db.points);
    } else {
      protocolSnapshot = {
        protocol_id: null,
        protocol_name: 'Seleção manual de pontos',
        version_number: 1,
        reference_system_code:
          db.points.find((p) => p.id === input.selectedPoints[0]?.point_id)?.reference_system_code ??
          'chinese_gbt13734',
        therapeutic_objective: 'Registro individualizado sob avaliação profissional.',
        materials: Array.from(new Set(input.selectedPoints.map((s) => s.material_type))),
        application_guidelines: input.guidance_given,
        precautions: 'Conforme avaliação clínica individual.',
        contraindications: 'Conforme anamnese.',
        captured_at: now,
        captured_points: input.selectedPoints.map((sp) => {
          const pt = db.points.find((item) => item.id === sp.point_id)!;
          return {
            point_id: pt.id,
            code: pt.code,
            name_pt: pt.name_pt,
            region_code: pt.region_code,
            laterality: sp.laterality,
            material_suggestion: sp.material_type,
          };
        }),
      };
    }

    // Snapshot imutável das coordenadas de cada ponto utilizado
    const pointSnapshots: SessionPointSnapshot[] = input.selectedPoints.map((sp, i) => {
      const pt = db.points.find((item) => item.id === sp.point_id)!;
      const coord = pt.coordinates.find((c) =>
        c.laterality === sp.laterality && c.perspective === sp.perspective &&
        c.reference_system_id === pt.reference_system_id && c.svg_version === SVG_VERSION
      );
      if (!coord) throw new Error('Não há coordenada para este ponto, lado e vista. Confira a seleção no atlas.');
      const demoApproval = pt.reviewed_by === DEMO_PROFILES.clinical_reviewer.id || pt.reviewed_by === DEMO_PROFILES.admin.id;
      if (!isLocalDemo && (!coord.is_verified || demoApproval)) {
        throw new Error('A projeção deste ponto aguarda validação clínica. Use o atlas somente para estudo.');
      }
      if (pt.reference_system_code !== protocolSnapshot.reference_system_code) {
        throw new Error('Selecione pontos de uma única escola por atendimento.');
      }
      return {
        id: `sp-${sessionId}-${i}`,
        session_id: sessionId,
        point_id: pt.id,
        point_code_snapshot: pt.code,
        point_name_snapshot: pt.name_pt,
        reference_system_snapshot: pt.reference_system_code,
        region_snapshot: pt.region_code,
        laterality: sp.laterality,
        perspective: sp.perspective,
        x_snapshot: coord.x,
        y_snapshot: coord.y,
        svg_version_snapshot: SVG_VERSION,
        material_type: sp.material_type,
        material_custom: sp.material_custom ?? null,
        notes: sp.notes ?? null,
        created_at: now,
      };
    });

    // Agrupa materiais usados
    const matCounts = new Map<string, { type: SelectedSessionPoint['material_type']; count: number }>();
    input.selectedPoints.forEach((p) => {
      const prev = matCounts.get(p.material_type);
      matCounts.set(p.material_type, { type: p.material_type, count: (prev?.count ?? 0) + 1 });
    });

    const returnDate =
      input.return_days && input.return_days > 0
        ? new Date(Date.now() + input.return_days * 86400000).toISOString()
        : null;

    const initialAssessment: ClinicalAssessment = {
      id: `ca-${sessionId}-i`,
      session_id: sessionId,
      patient_id: input.patient_id,
      clinic_id: DEMO_CLINIC_ID,
      phase: 'initial',
      ...input.initial,
      custom_symptoms: [],
      recorded_at: now,
    };
    const finalAssessment: ClinicalAssessment = {
      id: `ca-${sessionId}-f`,
      session_id: sessionId,
      patient_id: input.patient_id,
      clinic_id: DEMO_CLINIC_ID,
      phase: 'final',
      ...input.final,
      custom_symptoms: [],
      recorded_at: now,
    };

    const session: Session = {
      id: sessionId,
      clinic_id: DEMO_CLINIC_ID,
      professional_id: actorId,
      patient_id: input.patient_id,
      appointment_id: input.appointment_id ?? null,
      anamnesis_id: latestAnamnesis?.id ?? null,
      protocol_id: input.protocol_id ?? null,
      protocol_snapshot: protocolSnapshot,
      session_date: now,
      current_complaint: input.current_complaint,
      laterality: input.laterality,
      materials_used: Array.from(matCounts.values()).map((m) => ({
        type: m.type,
        label: m.type,
        quantity: m.count,
      })),
      initial_assessment_summary: `EVA dor ${input.initial.pain_eva}/10 · Estresse ${input.initial.stress_score}/10 · Sono ${input.initial.sleep_quality}/10`,
      final_assessment_summary: `EVA dor ${input.final.pain_eva}/10 · Estresse ${input.final.stress_score}/10 · Bem-estar ${input.final.wellbeing_score}/10`,
      patient_reported_response: input.patient_reported_response,
      adverse_events: input.adverse_events || 'Nenhum evento adverso relatado.',
      guidance_given: input.guidance_given,
      professional_notes: input.professional_notes,
      return_date: returnDate,
      status: 'completed',
      points: pointSnapshots,
      initial_assessment: initialAssessment,
      final_assessment: finalAssessment,
      photo_uris: input.photo_uris ?? [],
      created_at: now,
      updated_at: now,
    };

    db.sessions.unshift(session);

    // Registra evolução longitudinal automática
    db.evolutions.push({
      id: `ev-${sessionId}`,
      patient_id: input.patient_id,
      session_id: sessionId,
      clinic_id: DEMO_CLINIC_ID,
      recorded_at: now,
      pain_eva: input.final.pain_eva,
      sleep_quality: input.final.sleep_quality,
      stress_level: input.final.stress_score,
      wellbeing_score: input.final.wellbeing_score,
      adverse_event_reported: Boolean(input.adverse_events && input.adverse_events.trim() && !/nenhum/i.test(input.adverse_events)),
      adverse_event_details: input.adverse_events || null,
      professional_notes: input.professional_notes || null,
      created_at: now,
    });

    // Atualiza status da consulta vinculada
    if (input.appointment_id) {
      const aIdx = db.appointments.findIndex((a) => a.id === input.appointment_id);
      if (aIdx !== -1) db.appointments[aIdx].status = 'completed';
    }

    // Agenda retorno se solicitado
    if (returnDate) {
      const pat = db.patients.find((p) => p.id === input.patient_id);
      const start = new Date(returnDate);
      start.setHours(15, 0, 0, 0);
      const end = new Date(start.getTime() + 45 * 60000);
      db.appointments.push({
        id: `appt-ret-${sessionId}`,
        clinic_id: DEMO_CLINIC_ID,
        professional_id: actorId,
        patient_id: input.patient_id,
        title: `Retorno — ${pat?.full_name ?? 'Paciente'}`,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        duration_minutes: 45,
        status: 'scheduled',
        is_blocked: false,
        reminder_sent: false,
        notes: 'Retorno agendado ao final do atendimento.',
        created_at: now,
        updated_at: now,
      });
    }

    appendAudit(db, actorId, actorRole, 'SESSION_COMPLETED', 'sessions', sessionId, {
      patientId: input.patient_id,
      pointsCount: pointSnapshots.length,
      protocolName: protocolSnapshot.protocol_name,
    });
    maybeQueueSync('session', sessionId, 'create', session);
    await persistDb(db);
    return session;
  },

  // Evoluções
  async getEvolutionsByPatient(patientId: string, role: UserRole): Promise<PatientEvolution[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.evolutions
      .filter((e) => e.patient_id === patientId)
      .sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
  },

  // Agenda
  async getAppointments(role: UserRole): Promise<Appointment[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.appointments
      .filter((a) => !a.deleted_at)
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  },

  async saveAppointment(
    input: {
      id?: string;
      patient_id?: string | null;
      title: string;
      starts_at: string;
      duration_minutes: number;
      status?: AppointmentStatus;
      is_blocked?: boolean;
      block_reason?: string;
      notes?: string;
    },
    actorId: string,
    actorRole: UserRole
  ): Promise<Appointment> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Permissão negada para gerenciar agenda.');
    }
    const db = await ensureDb();
    const start = new Date(input.starts_at);
    const end = new Date(start.getTime() + input.duration_minutes * 60000);
    const now = new Date().toISOString();

    if (input.id) {
      const idx = db.appointments.findIndex((a) => a.id === input.id);
      if (idx === -1) throw new Error('Agendamento não encontrado.');
      const updated: Appointment = {
        ...db.appointments[idx],
        title: input.title,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        duration_minutes: input.duration_minutes,
        status: input.status ?? db.appointments[idx].status,
        notes: input.notes ?? db.appointments[idx].notes,
        updated_at: now,
      };
      db.appointments[idx] = updated;
      appendAudit(db, actorId, actorRole, 'APPOINTMENT_UPDATED', 'appointments', updated.id, { status: updated.status });
      maybeQueueSync('appointment', updated.id, 'update', updated);
      await persistDb(db);
      return updated;
    }

    const created: Appointment = {
      id: `appt-${Date.now()}`,
      clinic_id: DEMO_CLINIC_ID,
      professional_id: actorId,
      patient_id: input.is_blocked ? null : input.patient_id ?? null,
      title: input.title,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      duration_minutes: input.duration_minutes,
      status: input.status ?? 'scheduled',
      is_blocked: Boolean(input.is_blocked),
      block_reason: input.block_reason ?? null,
      reminder_sent: false,
      notes: input.notes ?? null,
      created_at: now,
      updated_at: now,
    };
    db.appointments.push(created);
    appendAudit(db, actorId, actorRole, input.is_blocked ? 'TIME_BLOCKED' : 'APPOINTMENT_CREATED', 'appointments', created.id);
    maybeQueueSync('appointment', created.id, 'create', created);
    await persistDb(db);
    return created;
  },

  async updateAppointmentStatus(
    id: string,
    status: AppointmentStatus,
    actorId: string,
    actorRole: UserRole,
    reason?: string
  ): Promise<Appointment> {
    if (!canAccessRealPatients(actorRole)) {
      throw new Error('Permissão negada.');
    }
    const db = await ensureDb();
    const idx = db.appointments.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Agendamento não encontrado.');
    db.appointments[idx] = {
      ...db.appointments[idx],
      status,
      cancelled_reason: reason ?? db.appointments[idx].cancelled_reason,
      updated_at: new Date().toISOString(),
    };
    appendAudit(db, actorId, actorRole, 'APPOINTMENT_STATUS_CHANGED', 'appointments', id, { status });
    await persistDb(db);
    return db.appointments[idx];
  },

  // Favoritos
  async getFavorites(userId: string): Promise<Favorite[]> {
    const db = await ensureDb();
    return db.favorites.filter((f) => f.user_id === userId || f.user_id === '80000000-0000-0000-0000-000000000001');
  },

  async toggleFavorite(userId: string, targetType: 'point' | 'protocol', targetId: string): Promise<boolean> {
    const db = await ensureDb();
    const idx = db.favorites.findIndex(
      (f) => f.target_type === targetType && f.target_id === targetId && (f.user_id === userId || f.user_id === '80000000-0000-0000-0000-000000000001')
    );
    let added = false;
    if (idx !== -1) {
      db.favorites.splice(idx, 1);
    } else {
      added = true;
      db.favorites.unshift({
        id: `fav-${Date.now()}`,
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
        created_at: new Date().toISOString(),
      });
    }
    maybeQueueSync('favorite', targetId, added ? 'create' : 'delete', { targetType, targetId });
    await persistDb(db);
    return added;
  },

  // Anexos locais/documentos
  async getAttachmentsByPatient(patientId: string, role: UserRole): Promise<Attachment[]> {
    if (!canAccessRealPatients(role)) return [];
    const db = await ensureDb();
    return db.attachments.filter((a) => a.patient_id === patientId && !a.deleted_at);
  },

  async addAttachment(att: Omit<Attachment, 'id' | 'created_at'>, actorRole: UserRole): Promise<Attachment> {
    if (!canAccessRealPatients(actorRole)) throw new Error('Permissão negada.');
    const db = await ensureDb();
    const created: Attachment = { ...att, id: `att-${Date.now()}`, created_at: new Date().toISOString() };
    db.attachments.unshift(created);
    appendAudit(db, att.uploaded_by, actorRole, 'ATTACHMENT_ADDED', 'attachments', created.id, { category: att.category });
    await persistDb(db);
    return created;
  },

  // Auditoria, Notificações & LGPD
  async getAuditLogs(limit = 50): Promise<AuditLog[]> {
    const db = await ensureDb();
    return db.auditLogs.slice(0, limit);
  },

  async logEvent(actorId: string, actorRole: UserRole, action: string, entityType: string, entityId?: string | null, metadata?: Record<string, unknown>) {
    const db = await ensureDb();
    appendAudit(db, actorId, actorRole, action, entityType, entityId, metadata);
    await persistDb(db);
  },

  async getNotifications(): Promise<AppNotification[]> {
    const db = await ensureDb();
    return [...db.notifications];
  },

  async getLgpdRequests(): Promise<LgpdRequest[]> {
    const db = await ensureDb();
    return [...db.lgpdRequests];
  },

  async createLgpdRequest(
    type: LgpdRequestType,
    description: string,
    actorId: string,
    actorRole: UserRole,
    patientId?: string | null
  ): Promise<LgpdRequest> {
    const db = await ensureDb();
    const req: LgpdRequest = {
      id: `lgpd-${Date.now()}`,
      clinic_id: DEMO_CLINIC_ID,
      requested_by: actorId,
      patient_id: patientId ?? null,
      request_type: type,
      status: 'open',
      description,
      created_at: new Date().toISOString(),
    };
    db.lgpdRequests.unshift(req);
    appendAudit(db, actorId, actorRole, 'LGPD_REQUEST_CREATED', 'lgpd_requests', req.id, { type });
    await persistDb(db);
    return req;
  },

  async exportUserDataJson(actorId: string, actorRole: UserRole): Promise<string> {
    const db = await ensureDb();
    const payload = {
      exported_at: new Date().toISOString(),
      actor_id: actorId,
      actor_role: actorRole,
      notice: 'Exportação LGPD gerada localmente. Contém apenas dados autorizados ao seu perfil.',
      favorites: db.favorites,
      lgpd_requests: db.lgpdRequests,
      patients: canAccessRealPatients(actorRole) ? db.patients : [],
      sessions_count: canAccessRealPatients(actorRole) ? db.sessions.length : 0,
      audit_logs: db.auditLogs.slice(0, 30),
    };
    appendAudit(db, actorId, actorRole, 'DATA_EXPORTED_JSON', 'lgpd', actorId);
    await persistDb(db);
    return JSON.stringify(payload, null, 2);
  },

  async flushSyncQueue(): Promise<number> {
    const { queue, markSynced } = useSyncStore.getState();
    const pending = queue.filter((q) => q.status === 'pending');
    if (pending.length === 0) return 0;
    const db = await ensureDb();
    await persistDb(db);
    markSynced(pending.map((p) => p.id));
    return pending.length;
  },
};
