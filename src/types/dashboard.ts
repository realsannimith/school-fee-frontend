export type StudentStatus = 'Paid' | 'Pending' | 'Overdue';
export type StudentLifecycleStatus = 'Active' | 'Inactive' | 'Terminated';
export type InvoiceStatus = 'Pending';
export type ParentRole = 'father' | 'mother' | 'shared';

export type ParentTelegramLink = {
  studentId: string;
  parentRole: ParentRole;
  isLinked: boolean;
  linkedAt?: string | null;
  linkedChatId?: string | null;
  telegramStartPayload?: string | null;
  telegramDeepLink?: string | null;
};

export type ParentTelegramLinkCreateResponse = {
  studentId: string;
  parentRole: ParentRole;
  telegramStartPayload: string;
  telegramDeepLink: string;
  isLinked: boolean;
  linkedAt?: string | null;
  linkedChatId?: string | null;
};

export type LinkedChatSummary = {
  linkedChatId: string;
  telegramUsername?: string | null;
  linkedAt: string;
};

export type SharedParentLink = {
  studentId: string;
  isLinked: boolean;
  linkedCount: number;
  telegramStartPayload?: string | null;
  telegramDeepLink?: string | null;
  linkedChats: LinkedChatSummary[];
};

export type InvoiceNotifyResult = {
  invoiceNo: string;
  attemptedChats: number;
  sentChats: number;
  failedChats: number;
  failureReasons: string[];
};

export type InvoiceEmailNotifyResult = {
  invoiceNo: string;
  attemptedEmails: number;
  sentEmails: number;
  failedEmails: number;
  recipients: string[];
  failureReasons: string[];
};

export type Student = {
  id: string;
  name: string;
  grade: string;
  fatherName: string;
  fatherEmail: string;
  fatherPhone: string;
  motherName: string;
  motherEmail: string;
  motherPhone: string;
  profileImage: string;
  termFee: number;
  paidAmount: number;
  balanceDue: number;
  status: StudentStatus;
  lifecycleStatus: StudentLifecycleStatus;
  telegramLinks?: ParentTelegramLink[];
  createdAt?: string;
  updatedAt?: string;
};

export type GeneratedInvoice = {
  invoiceNo: string;
  studentId: string;
  studentName: string;
  studentProfileImage?: string;
  amount: number;
  dueDate: string;
  createdAt: string;
  status: InvoiceStatus;
};

export type DashboardSummary = {
  totalStudents: number;
  totalInvoices: number;
  totalInvoicedAmount: number;
  overdueCount: number;
  paidCount: number;
  monthlyCollection: number;
  totalDue: number;
  collectionRate: number;
};

export type StudentFormState = {
  id: string;
  name: string;
  grade: string;
  fatherName: string;
  fatherEmail: string;
  fatherPhone: string;
  motherName: string;
  motherEmail: string;
  motherPhone: string;
  profileImage: string;
};

export type StudentFormKey = keyof StudentFormState;

export type StudentPayload = {
  id: string;
  name: string;
  grade: string;
  fatherName: string;
  fatherEmail: string;
  fatherPhone: string;
  motherName: string;
  motherEmail: string;
  motherPhone: string;
  profileImage: string;
  termFee: number;
  paidAmount: number;
  lifecycleStatus?: StudentLifecycleStatus;
};

export type InvoiceCreatePayload = {
  studentId: string;
  amount: number;
  dueDate: string;
};

export type InvoiceUpdatePayload = {
  amount: number;
  dueDate: string;
};
