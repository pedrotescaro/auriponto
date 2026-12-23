import { useQuery } from '@tanstack/react-query';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { ReferenceSystemCode } from '@/types/domain';

export function usePoints(systemCode?: ReferenceSystemCode) {
  return useQuery({
    queryKey: ['points', systemCode ?? 'all'],
    queryFn: () => auriRepository.getPoints(systemCode),
  });
}

export function usePoint(id?: string) {
  return useQuery({
    queryKey: ['point', id],
    queryFn: () => (id ? auriRepository.getPointById(id) : Promise.resolve(null)),
    enabled: Boolean(id),
  });
}

export function useProtocols() {
  return useQuery({
    queryKey: ['protocols'],
    queryFn: () => auriRepository.getProtocols(),
  });
}

export function useProtocol(id?: string) {
  return useQuery({
    queryKey: ['protocol', id],
    queryFn: () => (id ? auriRepository.getProtocolById(id) : Promise.resolve(null)),
    enabled: Boolean(id),
  });
}

export function useProtocolVersions(protocolId?: string) {
  return useQuery({
    queryKey: ['protocol-versions', protocolId],
    queryFn: () => (protocolId ? auriRepository.getProtocolVersions(protocolId) : Promise.resolve([])),
    enabled: Boolean(protocolId),
  });
}

export function useReferences() {
  return useQuery({
    queryKey: ['references'],
    queryFn: () => auriRepository.getReferences(),
  });
}

export function usePatients() {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['patients', role],
    queryFn: () => auriRepository.getPatients(role),
  });
}

export function usePatient(id?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['patient', id, role],
    queryFn: () => (id ? auriRepository.getPatientById(id, role) : Promise.resolve(null)),
    enabled: Boolean(id),
  });
}

export function useAppointments() {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['appointments', role],
    queryFn: () => auriRepository.getAppointments(role),
  });
}

export function useSessions(patientId?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['sessions', role, patientId ?? 'all'],
    queryFn: () => auriRepository.getSessions(role, patientId),
  });
}

export function useSession(id?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['session', id, role],
    queryFn: () => (id ? auriRepository.getSessionById(id, role) : Promise.resolve(null)),
    enabled: Boolean(id),
  });
}

export function useEvolutions(patientId?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['evolutions', patientId, role],
    queryFn: () => (patientId ? auriRepository.getEvolutionsByPatient(patientId, role) : Promise.resolve([])),
    enabled: Boolean(patientId),
  });
}

export function useAnamneses(patientId?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['anamneses', patientId, role],
    queryFn: () => (patientId ? auriRepository.getAnamnesesByPatient(patientId, role) : Promise.resolve([])),
    enabled: Boolean(patientId),
  });
}

export function useConsents(patientId?: string) {
  const role = useAuthStore((s) => s.profile?.role ?? 'student');
  return useQuery({
    queryKey: ['consents', patientId, role],
    queryFn: () => (patientId ? auriRepository.getConsentsByPatient(patientId, role) : Promise.resolve([])),
    enabled: Boolean(patientId),
  });
}

export function useFavorites() {
  const userId = useAuthStore((s) => s.profile?.id ?? '');
  return useQuery({
    queryKey: ['favorites', userId],
    queryFn: () => auriRepository.getFavorites(userId),
    enabled: Boolean(userId),
  });
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => auriRepository.getAuditLogs(40),
  });
}
