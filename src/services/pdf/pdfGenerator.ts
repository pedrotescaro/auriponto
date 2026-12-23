// =============================================================================
// Auriponto — Geração Profissional de Relatórios e Documentos PDF (expo-print + expo-sharing)
// =============================================================================

import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { getEvidenceLabel, getMaterialLabel, getReferenceSystemName } from '@/data/educationalSeed';
import { placePoint, shortPlace } from '@/data/protocolSearch';
import { MARK } from '@/components/brand/mark';
import { Anamnesis, AuricularPoint, Patient, PatientConsent, PatientEvolution, Profile, Protocol, Session } from '@/types/domain';
import { earFigures } from './earDrawing';
import { escapeHtml } from './escapeHtml';
import { printHtml } from './printHtml';

export type PdfDocumentType =
  | 'patient_sheet'
  | 'anamnesis'
  | 'session_report'
  | 'session_history'
  | 'evolution_report'
  | 'auricular_map'
  | 'protocol_sheet'
  | 'consent_term'
  | 'consolidated_report';

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const PREGNANCY: Record<string, string> = { not_applicable: 'Não se aplica', no: 'Não', yes: 'Sim', suspected: 'Suspeita', unknown: 'Não informado' };
const STATUS: Record<string, string> = { active: 'Ativo', monitoring: 'Em acompanhamento', discharged: 'Alta', archived: 'Arquivado' };
const CONSENT: Record<string, string> = {
  clinical_care: 'Atendimento', sensitive_data_lgpd: 'Dados de saúde (LGPD)', clinical_photography: 'Fotografia', report_sharing: 'Envio de relatórios',
};

function wrapHtmlDocument(title: string, bodyHtml: string, professional: Profile | null): string {
  const issuedAt = new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} · Auriponto</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #14241D; background: #FFFFFF; margin: 0; font-size: 12px; line-height: 1.5; }
    @media screen { body { padding: 40px 44px; } }
    @media screen and (max-width: 560px) { body { padding: 20px; } }
    .header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-bottom: 14px; margin-bottom: 20px; border-bottom: 1px solid #CDD7CF; }
    .brand { display: flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 700; color: #17352B; letter-spacing: -0.4px; }
    .brand svg { background: #17352B; border-radius: 10px; }
    .doc-meta { text-align: right; font-size: 10.5px; color: #44564E; }
    .doc-meta strong { color: #14241D; font-size: 12px; }
    h1 { font-size: 22px; line-height: 1.25; letter-spacing: -0.3px; color: #17352B; margin: 0 0 14px 0; }
    h2 { font-size: 14px; color: #17352B; margin: 22px 0 8px 0; break-after: avoid; }
    p { margin: 0 0 6px 0; }
    table { width: 100%; border-collapse: collapse; margin: 4px 0 8px; }
    tr { break-inside: avoid; }
    th, td { border-bottom: 1px solid #E7ECE7; padding: 8px 10px 8px 0; text-align: left; vertical-align: top; font-size: 11.5px; }
    th { color: #44564E; font-weight: 600; }
    .code { display: inline-block; min-width: 46px; padding: 2px 7px; border-radius: 7px; background: #B5F04A; color: #14281F; font-weight: 800; font-size: 11px; text-align: center; white-space: nowrap; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 28px; }
    .cell { padding: 8px 0; border-bottom: 1px solid #E7ECE7; }
    .label { font-size: 10.5px; color: #5C6C64; }
    .value { font-size: 12.5px; color: #14241D; }
    .ears { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 24px; padding: 18px 12px 12px; border-radius: 16px; background: #F5F7F4; }
    figure { margin: 0; text-align: center; break-inside: avoid; }
    figure svg { max-width: 100%; }
    figcaption { margin-top: 6px; font-size: 11px; color: #44564E; }
    .footer { margin-top: 28px; border-top: 1px solid #CDD7CF; padding-top: 10px; font-size: 10px; color: #5C6C64; }
    @media print { h2 { margin-top: 16px; } .footer { margin-top: 16px; } figure svg { height: 292px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <svg width="36" height="36" viewBox="-14 -14 128 128" xmlns="http://www.w3.org/2000/svg"><path d="${MARK.helix}" fill="#FFFFFF"/><path d="${MARK.antihelix}" fill="#FFFFFF"/><circle cx="${MARK.dot.x}" cy="${MARK.dot.y}" r="${MARK.dot.r}" fill="#B5F04A"/></svg>
      Auriponto
    </div>
    <div class="doc-meta">
      <div><strong>${escapeHtml(professional?.full_name ?? 'Profissional')}</strong></div>
      ${professional?.professional_registry ? `<div>${escapeHtml(professional.professional_registry)}</div>` : ''}
      <div>Emitido em ${escapeHtml(issuedAt)}</div>
    </div>
  </div>
  <h1>${escapeHtml(title)}</h1>
  ${bodyHtml}
  <div class="footer">
    Documento de apoio ao acompanhamento profissional. Não substitui avaliação médica e não garante resultado. Contém dados protegidos pela LGPD (Lei 13.709/2018).
  </div>
</body>
</html>`;
}

/** Nome usado pela fonte do protocolo, com o nome do atlas ao lado quando é outro. */
function sourceName(session: Session | null | undefined, pointId: string, atlasName: string) {
  const terms = session?.protocol_snapshot?.captured_points.find((p) => p.point_id === pointId)?.source_terms ?? [];
  const row = placePoint({ id: pointId, code: '', name_pt: atlasName, location_description: '' }, terms);
  return row.atlasName ? `${row.title} (${row.atlasName})` : row.title;
}

export function buildPdfHtml(
  docType: PdfDocumentType,
  data: {
    professional: Profile | null;
    patient?: Patient | null;
    anamnesis?: Anamnesis | null;
    session?: Session | null;
    sessions?: Session[];
    evolutions?: PatientEvolution[];
    consents?: PatientConsent[];
    protocol?: Protocol | null;
    /** Atlas, para escrever o nome e o lugar de cada ponto do protocolo. */
    points?: AuricularPoint[];
  }
): string {
  const { professional, patient, anamnesis, session, sessions = [], evolutions = [], consents = [], protocol, points = [] } = data;
  const rows = (protocol?.points ?? []).flatMap((pp) => {
    const point = points.find((p) => p.id === pp.point_id);
    return point ? [placePoint(point, pp.source_terms)] : [];
  });

  switch (docType) {
    case 'patient_sheet':
      return wrapHtmlDocument(
        'Ficha cadastral do paciente',
        `<h2>Dados pessoais</h2>
        <div class="grid">
          <div class="cell"><div class="label">Nome completo</div><div class="value">${escapeHtml(patient?.full_name)}</div></div>
          <div class="cell"><div class="label">Data de nascimento</div><div class="value">${formatDate(patient?.birth_date)}</div></div>
          <div class="cell"><div class="label">Telefone</div><div class="value">${escapeHtml(patient?.phone ?? '—')}</div></div>
          <div class="cell"><div class="label">E-mail</div><div class="value">${escapeHtml(patient?.email ?? '—')}</div></div>
          <div class="cell"><div class="label">Profissão</div><div class="value">${escapeHtml(patient?.profession ?? '—')}</div></div>
          <div class="cell"><div class="label">Contato de emergência</div><div class="value">${escapeHtml(patient?.emergency_contact_name ?? '—')} ${escapeHtml(patient?.emergency_contact_phone ?? '')}</div></div>
        </div>
        <h2>Observações</h2><p>${escapeHtml(patient?.notes ?? 'Sem observações.')}</p>`,
        professional
      );

    case 'anamnesis':
      return wrapHtmlDocument(
        `Anamnese: ${patient?.full_name ?? 'Paciente'}`,
        `<h2>Queixa principal e histórico</h2>
        <table>
          <tr><th>Queixa Principal</th><td>${escapeHtml(anamnesis?.chief_complaint ?? 'Não registrado')}</td></tr>
          <tr><th>Histórico Clínico</th><td>${escapeHtml(anamnesis?.clinical_history ?? '—')}</td></tr>
          <tr><th>Alergias</th><td>${escapeHtml(anamnesis?.allergies ?? '—')}</td></tr>
          <tr><th>Medicamentos em Uso</th><td>${escapeHtml(anamnesis?.medications ?? '—')}</td></tr>
          <tr><th>Gestação</th><td>${escapeHtml(PREGNANCY[anamnesis?.pregnancy_status ?? 'unknown'])}</td></tr>
          <tr><th>Qualidade do Sono / Estresse / Dor</th><td>Sono: ${anamnesis?.sleep_quality ?? '—'}/10 · Estresse: ${anamnesis?.stress_level ?? '—'}/10 · Dor: ${anamnesis?.pain_intensity ?? '—'}/10</td></tr>
          <tr><th>Objetivos</th><td>${escapeHtml(anamnesis?.treatment_goals ?? '—')}</td></tr>
        </table>`,
        professional
      );

    case 'session_report':
    case 'auricular_map': {
      const targetSession = session ?? sessions[0];
      const used = targetSession?.points ?? [];
      const place = (id: string) => points.find((p) => p.id === id)?.location_description;
      return wrapHtmlDocument(
        docType === 'auricular_map' ? 'Mapa dos pontos usados' : 'Relatório de atendimento',
        `<h2>Identificação</h2>
        <p><strong>Paciente:</strong> ${escapeHtml(patient?.full_name ?? '—')} &nbsp;|&nbsp; <strong>Data:</strong> ${formatDate(targetSession?.session_date)} &nbsp;|&nbsp; <strong>Protocolo:</strong> ${escapeHtml(targetSession?.protocol_snapshot?.protocol_name ?? 'Manual')}</p>
        <h2>Mapa da orelha</h2><div class="ears">${earFigures(used)}</div>
        <h2>Pontos usados</h2>
        <table><tr><th>Código</th><th>Ponto</th><th>Onde fica</th><th>Orelha</th><th>Material</th></tr>
        ${used.map((p) => `<tr><td><span class="code">${escapeHtml(p.point_code_snapshot)}</span></td><td><strong>${escapeHtml(sourceName(targetSession, p.point_id, p.point_name_snapshot))}</strong></td><td>${escapeHtml(shortPlace(place(p.point_id) ?? '—'))}</td><td>${p.laterality === 'right' ? 'Direita' : 'Esquerda'}</td><td>${escapeHtml(p.material_custom ?? getMaterialLabel(p.material_type))}</td></tr>`).join('')}
        ${(targetSession?.protocol_snapshot?.free_terms ?? []).map((t) => `<tr><td>—</td><td><strong>${escapeHtml(t.label)}</strong></td><td colspan="3">${escapeHtml(t.note)}</td></tr>`).join('')}
        </table>
        <h2>Avaliação e orientações</h2>
        <p><strong>Inicial:</strong> ${escapeHtml(targetSession?.initial_assessment_summary)}</p>
        <p><strong>Final:</strong> ${escapeHtml(targetSession?.final_assessment_summary)}</p>
        <p><strong>Orientações:</strong> ${escapeHtml(targetSession?.guidance_given)}</p>`,
        professional
      );
    }

    case 'session_history':
      return wrapHtmlDocument(
        `Histórico de atendimentos: ${patient?.full_name ?? ''}`,
        `<table><tr><th>Data</th><th>Queixa</th><th>Protocolo</th><th>Pontos</th><th>EVA Final</th></tr>
        ${sessions.map((s) => `<tr><td>${formatDate(s.session_date)}</td><td>${escapeHtml(s.current_complaint)}</td><td>${escapeHtml(s.protocol_snapshot.protocol_name)}</td><td>${s.points.map((p) => p.point_code_snapshot).join(', ')}</td><td>${s.final_assessment?.pain_eva ?? '—'}/10</td></tr>`).join('')}
        </table>`,
        professional
      );

    case 'evolution_report':
      return wrapHtmlDocument(
        `Evolução: ${patient?.full_name ?? ''}`,
        `<p>Representação descritiva dos valores registrados, sem inferência automática de causalidade ou eficácia clínica.</p>
        <table><tr><th>Data</th><th>Dor (EVA)</th><th>Sono</th><th>Estresse</th><th>Bem-estar</th><th>Evento Adverso</th></tr>
        ${evolutions.map((e) => `<tr><td>${formatDate(e.recorded_at)}</td><td>${e.pain_eva}/10</td><td>${e.sleep_quality}/10</td><td>${e.stress_level}/10</td><td>${e.wellbeing_score}/10</td><td>${e.adverse_event_reported ? 'Sim' : 'Não'}</td></tr>`).join('')}
        </table>`,
        professional
      );

    case 'protocol_sheet':
      return wrapHtmlDocument(
        `Protocolo: ${protocol?.name ?? ''}`,
        `<p><strong>Sistema:</strong> ${getReferenceSystemName(protocol?.reference_system_code ?? '')} &nbsp;|&nbsp; <strong>Versão:</strong> v${protocol?.current_version ?? 1} &nbsp;|&nbsp; <strong>Evidência:</strong> ${getEvidenceLabel(protocol?.evidence_level ?? '')}</p>
        <h2>Objetivo</h2><p>${escapeHtml(protocol?.therapeutic_objective)}</p>
        <h2>Pontos</h2>
        <table><tr><th>Ponto</th><th>Código</th><th>Onde fica</th></tr>
        ${rows.map((r) => `<tr><td><strong>${escapeHtml(r.title)}</strong></td><td><span class="code">${escapeHtml(r.code)}</span></td><td>${escapeHtml(r.place)}</td></tr>`).join('')}
        ${(protocol?.free_terms ?? []).map((t) => `<tr><td>${escapeHtml(t.label)}</td><td>—</td><td>${escapeHtml(t.note)}</td></tr>`).join('')}
        </table>
        ${protocol?.medical_alert ? `<p><strong>Antes de aplicar:</strong> ${escapeHtml(protocol.medical_alert)}</p>` : ''}
        ${protocol && protocol.review_status !== 'verified' ? '<p>Protocolo em revisão clínica.</p>' : ''}
        <h2>Materiais sugeridos</h2><p>${escapeHtml(protocol?.materials?.join(', '))}</p>
        <h2>Orientações e segurança</h2>
        <p><strong>Orientações:</strong> ${escapeHtml(protocol?.application_guidelines)}</p>
        <p><strong>Precauções:</strong> ${escapeHtml(protocol?.precautions)}</p>
        <p><strong>Contraindicações:</strong> ${escapeHtml(protocol?.contraindications)}</p>`,
        professional
      );

    case 'consent_term':
      return wrapHtmlDocument(
        'Termo de consentimento',
        `<p>Declaro que fui devidamente orientado(a) sobre a natureza complementar da auriculoterapia, seus materiais, possíveis desconfortos locais transitórios e cuidados de higiene.</p>
        <p>Autorizo o tratamento dos meus dados pessoais e sensíveis de saúde estritamente para fins de acompanhamento profissional, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
        <h2>Consentimentos registrados</h2>
        <table><tr><th>Tipo</th><th>Versão</th><th>Status</th><th>Data</th></tr>
        ${consents.map((c) => `<tr><td>${escapeHtml(CONSENT[c.consent_type] ?? c.consent_type)}</td><td>${escapeHtml(c.terms_version)}</td><td>${c.granted ? 'Concedido' : 'Revogado'}</td><td>${formatDate(c.granted_at ?? c.revoked_at)}</td></tr>`).join('')}
        </table>
        <div style="margin-top:42px;display:flex;justify-content:space-between;">
          <div style="width:45%;border-top:1px solid #17352B;padding-top:6px;text-align:center;">Assinatura do Paciente: ${escapeHtml(patient?.full_name ?? '__________________')}</div>
          <div style="width:45%;border-top:1px solid #17352B;padding-top:6px;text-align:center;">Profissional: ${escapeHtml(professional?.full_name ?? '__________________')}</div>
        </div>`,
        professional
      );

    case 'consolidated_report':
    default:
      return wrapHtmlDocument(
        `Relatório de acompanhamento: ${patient?.full_name ?? ''}`,
        `<h2>Paciente</h2><p><strong>Nome:</strong> ${escapeHtml(patient?.full_name)} · <strong>Status:</strong> ${escapeHtml(STATUS[patient?.status ?? ''] ?? '—')} · <strong>Total de sessões:</strong> ${sessions.length}</p>
        <h2>Anamnese mais recente</h2><p>${escapeHtml(anamnesis?.chief_complaint ?? 'Não registrada.')}</p>
        <h2>Evolução registrada</h2>
        <table><tr><th>Data</th><th>Dor (EVA)</th><th>Sono</th><th>Estresse</th><th>Bem-estar</th></tr>
        ${evolutions.map((e) => `<tr><td>${formatDate(e.recorded_at)}</td><td>${e.pain_eva}/10</td><td>${e.sleep_quality}/10</td><td>${e.stress_level}/10</td><td>${e.wellbeing_score}/10</td></tr>`).join('')}
        </table>`,
        professional
      );
  }
}

/** A4 a 72 pontos por polegada. O padrão da biblioteca é Carta, que empurrava o rodapé para outra página. */
const A4 = { width: 595, height: 842 };

export async function generateAndSharePdf(html: string): Promise<{ ok: boolean; uri?: string; message: string }> {
  try {
    if (Platform.OS === 'web') {
      await printHtml(html);
      return { ok: true, message: 'Na janela de impressão, escolha “Salvar como PDF” para guardar o arquivo.' };
    }
    const { base64 } = await Print.printToFileAsync({ html, base64: true, width: A4.width, height: A4.height });
    if (!base64) throw new Error('PDF vazio');
    // A pasta da impressão fica fora do alcance do compartilhamento no Expo Go.
    // O nome é sempre o mesmo: cada documento substitui o anterior no cache.
    const file = new File(Paths.cache, 'auriponto.pdf');
    file.create({ overwrite: true });
    await file.write(base64, { encoding: 'base64' });
    const { uri } = file;
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Compartilhar documento' });
    }
    return { ok: true, uri, message: 'PDF pronto.' };
  } catch (err) {
    console.warn('PDF', err);
    return { ok: false, message: 'Não deu para gerar o PDF. Tente de novo.' };
  }
}
