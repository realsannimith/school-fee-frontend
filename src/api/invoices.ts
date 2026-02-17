import apiClient from './client';
import type { GeneratedInvoice, InvoiceCreatePayload, InvoiceNotifyResult, InvoiceUpdatePayload } from '../types/dashboard';

export async function fetchInvoices(): Promise<GeneratedInvoice[]> {
  const response = await apiClient.get<GeneratedInvoice[]>('/invoices');
  return response.data;
}

export async function fetchInvoice(invoiceNo: string): Promise<GeneratedInvoice> {
  const response = await apiClient.get<GeneratedInvoice>(`/invoices/${encodeURIComponent(invoiceNo)}`);
  return response.data;
}

export async function createInvoice(payload: InvoiceCreatePayload): Promise<GeneratedInvoice> {
  const response = await apiClient.post<GeneratedInvoice>('/invoices', payload);
  return response.data;
}

export async function updateInvoice(invoiceNo: string, payload: InvoiceUpdatePayload): Promise<GeneratedInvoice> {
  const response = await apiClient.put<GeneratedInvoice>(`/invoices/${encodeURIComponent(invoiceNo)}`, payload);
  return response.data;
}

export async function deleteInvoice(invoiceNo: string): Promise<void> {
  await apiClient.delete(`/invoices/${encodeURIComponent(invoiceNo)}`);
}

export async function notifyInvoiceParents(invoiceNo: string): Promise<InvoiceNotifyResult> {
  const response = await apiClient.post<InvoiceNotifyResult>(`/invoices/${encodeURIComponent(invoiceNo)}/notify-parents`);
  return response.data;
}
