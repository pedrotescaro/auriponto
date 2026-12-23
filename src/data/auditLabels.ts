const LABELS: Record<string, string> = {
  SESSION_COMPLETED: 'Atendimento registrado', TIME_BLOCKED: 'Horário bloqueado',
  PROTOCOL_VERIFIED: 'Protocolo aprovado', PROTOCOL_UPDATED: 'Protocolo alterado', PROTOCOL_REVIEWED: 'Protocolo revisado', PROTOCOL_CREATED: 'Protocolo criado',
  POINT_REVIEWED: 'Ponto revisado', PDF_GENERATED: 'PDF emitido', PDF_EXPORTED: 'PDF emitido',
  PATIENT_UPDATED: 'Cadastro alterado', PATIENT_CREATED: 'Paciente cadastrado', PATIENT_DELETED: 'Paciente excluído',
  LGPD_REQUEST_CREATED: 'Pedido de titular registrado', DATA_EXPORTED_JSON: 'Dados exportados',
  CONSENT_REVOKED: 'Consentimento revogado', CONSENT_GRANTED: 'Consentimento registrado', ATTACHMENT_ADDED: 'Anexo incluído',
  APPOINTMENT_UPDATED: 'Horário alterado', APPOINTMENT_STATUS_CHANGED: 'Horário atualizado', APPOINTMENT_CREATED: 'Horário marcado',
  ANAMNESIS_DRAFT_SAVED: 'Rascunho de anamnese salvo', ANAMNESIS_COMPLETED: 'Anamnese concluída',
};

/** Nome do registro de auditoria para quem lê. O código original continua guardado. */
export const auditLabel = (action: string) => LABELS[action] ?? action.replace(/_/g, ' ').toLowerCase();
