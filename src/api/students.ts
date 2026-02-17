import apiClient from './client';
import type {
  ParentRole,
  SharedParentLink,
  ParentTelegramLink,
  ParentTelegramLinkCreateResponse,
  Student,
  InvoiceEmailNotifyResult,
  StudentLifecycleStatus,
  StudentPayload,
} from '../types/dashboard';

type StudentLifecycleFilter = StudentLifecycleStatus | 'All';

export async function fetchStudents(lifecycleStatus?: StudentLifecycleFilter): Promise<Student[]> {
  const response = await apiClient.get<Student[]>('/students', {
    params: lifecycleStatus ? { lifecycleStatus } : undefined,
  });
  return response.data;
}

export async function fetchStudent(studentId: string): Promise<Student> {
  const response = await apiClient.get<Student>(`/students/${encodeURIComponent(studentId)}`);
  return response.data;
}

export async function createStudent(payload: StudentPayload): Promise<Student> {
  const response = await apiClient.post<Student>('/students', payload);
  return response.data;
}

export async function updateStudent(studentId: string, payload: StudentPayload): Promise<Student> {
  const response = await apiClient.put<Student>(`/students/${encodeURIComponent(studentId)}`, payload);
  return response.data;
}

export async function updateStudentLifecycle(studentId: string, lifecycleStatus: StudentLifecycleStatus): Promise<Student> {
  const response = await apiClient.patch<Student>(`/students/${encodeURIComponent(studentId)}/lifecycle`, { lifecycleStatus });
  return response.data;
}

export async function deleteStudent(studentId: string): Promise<void> {
  await apiClient.delete(`/students/${encodeURIComponent(studentId)}`);
}

export async function fetchParentLinks(studentId: string): Promise<ParentTelegramLink[]> {
  const response = await apiClient.get<ParentTelegramLink[]>(`/students/${encodeURIComponent(studentId)}/parent-links`);
  return response.data;
}

export async function createParentLink(studentId: string, role: ParentRole): Promise<ParentTelegramLinkCreateResponse> {
  const response = await apiClient.post<ParentTelegramLinkCreateResponse>(
    `/students/${encodeURIComponent(studentId)}/parent-links/${role}`
  );
  return response.data;
}

export async function fetchSharedParentLink(studentId: string): Promise<SharedParentLink> {
  const response = await apiClient.get<SharedParentLink>(`/students/${encodeURIComponent(studentId)}/parent-link`);
  return response.data;
}

export async function createSharedParentLink(studentId: string): Promise<SharedParentLink> {
  const response = await apiClient.post<SharedParentLink>(`/students/${encodeURIComponent(studentId)}/parent-link`);
  return response.data;
}

export async function notifyPendingInvoiceEmail(studentId: string): Promise<InvoiceEmailNotifyResult> {
  const response = await apiClient.post<InvoiceEmailNotifyResult>(
    `/students/${encodeURIComponent(studentId)}/notify-pending-invoice-email`
  );
  return response.data;
}
