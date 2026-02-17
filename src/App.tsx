import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { useAlertDialog } from './contexts/AlertDialogContext';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import AppSidebar from './components/AppSidebar';
import type { SidebarItem, SidebarTab } from './components/AppSidebar';
import PageHeader, { type PageHeaderStat } from './components/PageHeader';
import OverviewPage from './pages/OverviewPage';
import StudentsPage from './pages/StudentsPage';
import CreateStudentPage from './pages/CreateStudentPage';
import StudentDetailPage from './pages/StudentDetailPage';
import InvoicesPage from './pages/InvoicesPage';
import CreateInvoicePage from './pages/CreateInvoicePage';
import InvoiceDetailPage from './pages/InvoiceDetailPage';
import ReportsPage from './pages/ReportsPage';
import { createInvoice, deleteInvoice, fetchInvoices, notifyInvoiceParents, updateInvoice } from './api/invoices';
import {
  createParentLink,
  createSharedParentLink,
  createStudent,
  fetchParentLinks,
  fetchSharedParentLink,
  fetchStudents,
  notifyPendingInvoiceEmail,
  updateStudent,
  updateStudentLifecycle,
} from './api/students';
import type {
  DashboardSummary,
  GeneratedInvoice,
  InvoiceCreatePayload,
  InvoiceNotifyResult,
  InvoiceUpdatePayload,
  ParentTelegramLink,
  SharedParentLink,
  Student,
  StudentFormKey,
  StudentFormState,
  StudentLifecycleStatus,
  StudentPayload,
} from './types/dashboard';

const sidebarItems: SidebarItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'students', label: 'Students' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'reports', label: 'Reports' },
];

const tabRouteMap: Record<SidebarTab, string> = {
  overview: '/',
  students: '/students',
  'create-student': '/students/create',
  invoices: '/invoices',
  reports: '/reports',
};

const DEFAULT_STUDENT_PLACEHOLDER = 'https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka';

const emptyStudentForm: StudentFormState = {
  id: '',
  name: '',
  grade: '',
  fatherName: '',
  fatherEmail: '',
  fatherPhone: '',
  motherName: '',
  motherEmail: '',
  motherPhone: '',
  profileImage: '',
};

function getActiveTab(pathname: string): SidebarTab {
  if (pathname.startsWith('/students/create')) return 'create-student';
  if (pathname.startsWith('/students')) return 'students';
  if (pathname.startsWith('/invoices')) return 'invoices';
  if (pathname.startsWith('/reports')) return 'reports';
  return 'overview';
}

function currency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function datePlusDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function getAvatar(_name: string): string {
  return DEFAULT_STUDENT_PLACEHOLDER;
}

function toSharedParentLinkFromLegacy(studentId: string, links: ParentTelegramLink[]): SharedParentLink {
  const preferred = links.find((link) => link.telegramDeepLink) ?? links[0];
  const latestByChatId = new Map<string, ParentTelegramLink>();
  for (const link of links) {
    if (!link.linkedChatId) continue;
    const current = latestByChatId.get(link.linkedChatId);
    const currentLinkedAt = current?.linkedAt ? new Date(current.linkedAt).getTime() : 0;
    const nextLinkedAt = link.linkedAt ? new Date(link.linkedAt).getTime() : 0;
    if (!current || nextLinkedAt >= currentLinkedAt) {
      latestByChatId.set(link.linkedChatId, link);
    }
  }
  const linkedChats = Array.from(latestByChatId.values())
    .sort((a, b) => {
      const aTime = a.linkedAt ? new Date(a.linkedAt).getTime() : 0;
      const bTime = b.linkedAt ? new Date(b.linkedAt).getTime() : 0;
      return bTime - aTime;
    })
    .map((link) => ({
      linkedChatId: link.linkedChatId as string,
      linkedAt: link.linkedAt ?? new Date().toISOString(),
      telegramUsername: null,
    }));

  return {
    studentId,
    isLinked: links.some((link) => link.isLinked) || linkedChats.length > 0,
    linkedCount: linkedChats.length,
    telegramStartPayload: preferred?.telegramStartPayload ?? null,
    telegramDeepLink: preferred?.telegramDeepLink ?? null,
    linkedChats,
  };
}

function Dashboard() {
  const { user, logout } = useAuth();
  const { showAlert, showConfirm } = useAlertDialog();
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = useMemo(() => getActiveTab(location.pathname), [location.pathname]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [lifecycleFilter, setLifecycleFilter] = useState<StudentLifecycleStatus | 'All'>('Active');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState(0);
  const [invoiceDueDate, setInvoiceDueDate] = useState(datePlusDays(7));
  const [generatedInvoices, setGeneratedInvoices] = useState<GeneratedInvoice[]>([]);
  const [sharedParentLinkByStudentId, setSharedParentLinkByStudentId] = useState<Record<string, SharedParentLink>>({});
  const [parentLinkLoadingStudentId, setParentLinkLoadingStudentId] = useState<string | null>(null);
  const [isNotifyingParents, setIsNotifyingParents] = useState(false);
  const [notifyingInvoiceNo, setNotifyingInvoiceNo] = useState<string | null>(null);
  const [deletingInvoiceNo, setDeletingInvoiceNo] = useState<string | null>(null);
  const [linkActionLoadingKey, setLinkActionLoadingKey] = useState<string | null>(null);
  const [linkActionCopiedKey, setLinkActionCopiedKey] = useState<string | null>(null);
  const [emailActionLoadingKey, setEmailActionLoadingKey] = useState<string | null>(null);
  const [emailActionSentKey, setEmailActionSentKey] = useState<string | null>(null);
  const [notifyResultByInvoiceNo, setNotifyResultByInvoiceNo] = useState<Record<string, InvoiceNotifyResult>>({});
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studentForm, setStudentForm] = useState<StudentFormState>(emptyStudentForm);
  const linkCopiedTimerRef = useRef<number | null>(null);
  const emailSentTimerRef = useRef<number | null>(null);

  const loadSharedParentLink = async (studentId: string): Promise<SharedParentLink> => {
    try {
      return await fetchSharedParentLink(studentId);
    } catch (error: any) {
      if (error?.response?.status !== 404) throw error;
      const legacyLinks = await fetchParentLinks(studentId);
      return toSharedParentLinkFromLegacy(studentId, legacyLinks);
    }
  };

  const createOrRefreshSharedParentLink = async (studentId: string): Promise<SharedParentLink> => {
    try {
      return await createSharedParentLink(studentId);
    } catch (error: any) {
      if (error?.response?.status !== 404) throw error;
      await createParentLink(studentId, 'father');
      const legacyLinks = await fetchParentLinks(studentId);
      return toSharedParentLinkFromLegacy(studentId, legacyLinks);
    }
  };

  const loadDashboardData = async () => {
    setIsDashboardLoading(true);
    try {
      const [studentsData, invoicesData] = await Promise.all([fetchStudents(), fetchInvoices()]);
      const studentsWithFallback = studentsData.map((student) => ({
        ...student,
        profileImage: student.profileImage?.trim() ? student.profileImage : DEFAULT_STUDENT_PLACEHOLDER,
      }));
      const studentImageById = studentsWithFallback.reduce<Record<string, string>>((acc, student) => {
        acc[student.id] = student.profileImage;
        return acc;
      }, {});
      const invoicesWithStudentImages = invoicesData.map((invoice) => ({
        ...invoice,
        studentProfileImage:
          invoice.studentProfileImage?.trim() || studentImageById[invoice.studentId] || DEFAULT_STUDENT_PLACEHOLDER,
      }));
      setStudents(studentsWithFallback);
      setGeneratedInvoices(invoicesWithStudentImages);
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Dashboard Load Failed',
        message: error?.response?.data?.detail || 'Failed to load dashboard data.',
      });
    } finally {
      setIsDashboardLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboardData();
  }, []);

  useEffect(() => {
    return () => {
      if (linkCopiedTimerRef.current) {
        window.clearTimeout(linkCopiedTimerRef.current);
      }
      if (emailSentTimerRef.current) {
        window.clearTimeout(emailSentTimerRef.current);
      }
    };
  }, []);

  const activeStudents = useMemo(
    () => students.filter((student) => student.lifecycleStatus === 'Active'),
    [students],
  );

  const visibleStudents = useMemo(
    () =>
      lifecycleFilter === 'All'
        ? students
        : students.filter((student) => student.lifecycleStatus === lifecycleFilter),
    [lifecycleFilter, students],
  );

  useEffect(() => {
    if (!activeStudents.length) {
      setSelectedStudentId('');
      setInvoiceAmount(0);
      return;
    }

    const selected = activeStudents.find((student) => student.id === selectedStudentId) ?? activeStudents[0];
    setSelectedStudentId(selected.id);
    setInvoiceAmount(selected.balanceDue > 0 ? selected.balanceDue : selected.termFee);
  }, [activeStudents, selectedStudentId]);

  const summary = useMemo<DashboardSummary>(() => {
    const totalDue = activeStudents.reduce((acc, student) => acc + student.balanceDue, 0);
    const overdueCount = activeStudents.filter((student) => student.status === 'Overdue').length;
    const paidCount = activeStudents.filter((student) => student.status === 'Paid').length;
    const monthlyCollection = activeStudents.reduce((acc, student) => acc + student.paidAmount, 0);
    const totalInvoices = generatedInvoices.length;
    const totalInvoicedAmount = generatedInvoices.reduce((acc, invoice) => acc + invoice.amount, 0);

    return {
      totalStudents: activeStudents.length,
      totalInvoices,
      totalInvoicedAmount,
      overdueCount,
      paidCount,
      monthlyCollection,
      totalDue,
      collectionRate: activeStudents.length ? Math.round((paidCount / activeStudents.length) * 100) : 0,
    };
  }, [activeStudents, generatedInvoices]);

  const selectedStudent = useMemo(
    () => activeStudents.find((student) => student.id === selectedStudentId) ?? activeStudents[0],
    [activeStudents, selectedStudentId],
  );

  const pendingInvoiceByStudentId = useMemo(
    () =>
      generatedInvoices.reduce<Record<string, GeneratedInvoice>>((acc, invoice) => {
        if (invoice.status === 'Pending' && !acc[invoice.studentId]) {
          acc[invoice.studentId] = invoice;
        }
        return acc;
      }, {}),
    [generatedInvoices],
  );

  const selectedStudentPendingInvoice = selectedStudent
    ? pendingInvoiceByStudentId[selectedStudent.id]
    : undefined;
  const hasPendingInvoiceForSelectedStudent = Boolean(selectedStudentPendingInvoice);
  const canSubmitInvoice = Boolean(
    selectedStudent &&
      selectedStudent.lifecycleStatus === 'Active' &&
      !hasPendingInvoiceForSelectedStudent,
  );
  const invoiceSubmitBlockedReason = !selectedStudent
    ? ''
    : selectedStudent.lifecycleStatus !== 'Active'
      ? `Cannot generate invoice while student is ${selectedStudent.lifecycleStatus.toLowerCase()}.`
      : selectedStudentPendingInvoice
        ? `Cannot generate invoice: this student already has pending invoice ${selectedStudentPendingInvoice.invoiceNo}.`
        : '';

  const studentOptions = useMemo(
    () =>
      activeStudents.map((student) => ({
        value: student.id,
        label: student.name,
        subtitle: student.id,
        avatarUrl: student.profileImage,
      })),
    [activeStudents],
  );

  const pendingInvoicesCount = useMemo(
    () => generatedInvoices.filter((invoice) => invoice.status === 'Pending').length,
    [generatedInvoices],
  );

  const detailedStudentId = useMemo(() => {
    if (!location.pathname.startsWith('/students/') || location.pathname.startsWith('/students/create')) return null;
    const parts = location.pathname.split('/');
    return parts[2] ? decodeURIComponent(parts[2]) : null;
  }, [location.pathname]);

  const detailedStudent = useMemo(
    () => (detailedStudentId ? students.find((student) => student.id === detailedStudentId) : undefined),
    [detailedStudentId, students],
  );

  const detailedStudentSharedParentLink = useMemo(
    () => (detailedStudent ? sharedParentLinkByStudentId[detailedStudent.id] : undefined),
    [detailedStudent, sharedParentLinkByStudentId],
  );

  const invoicesForDetailedStudent = useMemo(
    () => (detailedStudent ? generatedInvoices.filter((invoice) => invoice.studentId === detailedStudent.id) : []),
    [detailedStudent, generatedInvoices],
  );

  const editingInvoiceNo = useMemo(() => {
    if (!location.pathname.startsWith('/invoices/edit/')) return null;
    const parts = location.pathname.split('/');
    return parts[3] ? decodeURIComponent(parts[3]) : null;
  }, [location.pathname]);

  const editingInvoice = useMemo(
    () => (editingInvoiceNo ? generatedInvoices.find((invoice) => invoice.invoiceNo === editingInvoiceNo) : undefined),
    [editingInvoiceNo, generatedInvoices],
  );

  const detailedInvoiceNo = useMemo(() => {
    if (
      !location.pathname.startsWith('/invoices/') ||
      location.pathname.startsWith('/invoices/create') ||
      location.pathname.startsWith('/invoices/edit/')
    ) {
      return null;
    }
    const parts = location.pathname.split('/');
    return parts[2] ? decodeURIComponent(parts[2]) : null;
  }, [location.pathname]);

  const detailedInvoice = useMemo(
    () => (detailedInvoiceNo ? generatedInvoices.find((invoice) => invoice.invoiceNo === detailedInvoiceNo) : undefined),
    [detailedInvoiceNo, generatedInvoices],
  );

  const pageHeaderConfig = useMemo(() => {
    if (activeTab === 'students') {
      return {
        eyebrow: 'Students',
        title: 'Student Directory',
        stats: [
          { label: 'Showing', value: visibleStudents.length },
          { label: 'Active', value: activeStudents.length },
          { label: 'Overdue', value: summary.overdueCount },
        ] satisfies PageHeaderStat[],
      };
    }

    if (activeTab === 'create-student') {
      return {
        eyebrow: editingStudentId ? 'Students' : 'Onboarding',
        title: editingStudentId ? 'Edit Student' : 'Add New Student',
        stats: [{ label: 'Active Students', value: activeStudents.length }] satisfies PageHeaderStat[],
      };
    }

    if (location.pathname.startsWith('/students/') && !location.pathname.startsWith('/students/create')) {
      return {
        eyebrow: 'Students',
        title: detailedStudent ? detailedStudent.name : 'Student Details',
        stats: detailedStudent
          ? [
              { label: 'Status', value: detailedStudent.status },
              { label: 'Lifecycle', value: detailedStudent.lifecycleStatus },
              { label: 'Balance Due', value: currency(detailedStudent.balanceDue) },
            ]
          : [],
      };
    }

    if (location.pathname.startsWith('/invoices/edit/')) {
      return {
        eyebrow: 'Invoices',
        title: 'Edit Invoice',
        stats: [{ label: 'Pending', value: pendingInvoicesCount }] satisfies PageHeaderStat[],
      };
    }

    if (location.pathname.startsWith('/invoices/create')) {
      return {
        eyebrow: 'Invoices',
        title: 'Create New Invoice',
        stats: [{ label: 'Pending', value: pendingInvoicesCount }] satisfies PageHeaderStat[],
      };
    }

    if (location.pathname.startsWith('/invoices/') && !location.pathname.startsWith('/invoices/create')) {
      return {
        eyebrow: 'Invoices',
        title: detailedInvoice ? `Invoice ${detailedInvoice.invoiceNo}` : 'Invoice Details',
        stats: detailedInvoice
          ? [
              { label: 'Amount', value: currency(detailedInvoice.amount) },
              { label: 'Status', value: detailedInvoice.status },
              { label: 'Due Date', value: detailedInvoice.dueDate },
            ]
          : [],
      };
    }

    if (activeTab === 'invoices') {
      return {
        eyebrow: 'Invoices',
        title: 'Invoices',
        stats: [
          { label: 'Total', value: generatedInvoices.length },
          { label: 'Pending', value: pendingInvoicesCount },
          { label: 'Invoiced', value: currency(summary.totalInvoicedAmount) },
        ] satisfies PageHeaderStat[],
      };
    }

    if (activeTab === 'reports') {
      return {
        eyebrow: 'Reports',
        title: 'Collection Reports',
        stats: [
          { label: 'Invoices', value: generatedInvoices.length },
          { label: 'Pending', value: pendingInvoicesCount },
          { label: 'Collection Rate', value: `${summary.collectionRate}%` },
        ] satisfies PageHeaderStat[],
      };
    }

    return {
      eyebrow: 'Overview',
      title: 'Fee Dashboard',
      stats: [
        { label: 'Active Students', value: summary.totalStudents },
        { label: 'Total Due', value: currency(summary.totalDue) },
        { label: 'Monthly Collection', value: currency(summary.monthlyCollection) },
      ] satisfies PageHeaderStat[],
    };
  }, [
    activeStudents.length,
    activeTab,
    detailedInvoice,
    detailedStudent,
    editingStudentId,
    generatedInvoices.length,
    location.pathname,
    pendingInvoicesCount,
    summary.collectionRate,
    summary.monthlyCollection,
    summary.overdueCount,
    summary.totalDue,
    summary.totalInvoicedAmount,
    summary.totalStudents,
    visibleStudents.length,
  ]);

  const studentForDetailedInvoice = useMemo(
    () => (detailedInvoice ? students.find((student) => student.id === detailedInvoice.studentId) : undefined),
    [detailedInvoice, students],
  );

  const studentForEditingInvoice = useMemo(
    () => (editingInvoice ? students.find((student) => student.id === editingInvoice.studentId) : undefined),
    [editingInvoice, students],
  );

  const invoiceFormStudentOptions = useMemo(() => {
    if (!editingInvoice || !studentForEditingInvoice) return studentOptions;
    const exists = studentOptions.some((option) => option.value === studentForEditingInvoice.id);
    if (exists) return studentOptions;
    return [
      {
        value: studentForEditingInvoice.id,
        label: studentForEditingInvoice.name,
        subtitle: studentForEditingInvoice.id,
        avatarUrl: studentForEditingInvoice.profileImage,
      },
      ...studentOptions,
    ];
  }, [editingInvoice, studentForEditingInvoice, studentOptions]);

  useEffect(() => {
    if (!editingInvoice) return;
    setSelectedStudentId(editingInvoice.studentId);
    setInvoiceAmount(editingInvoice.amount);
    setInvoiceDueDate(editingInvoice.dueDate);
  }, [editingInvoice]);

  useEffect(() => {
    if (!detailedStudentId) return;

    let cancelled = false;
    const loadParentLink = async () => {
      try {
        const sharedLink = await loadSharedParentLink(detailedStudentId);
        if (cancelled) return;
        setSharedParentLinkByStudentId((prev) => ({ ...prev, [detailedStudentId]: sharedLink }));
      } catch (error: any) {
        if (cancelled) return;
        await showAlert({
          variant: 'error',
          title: 'Parent Link Load Failed',
          message: error?.response?.data?.detail || 'Failed to load Telegram parent links.',
        });
      }
    };

    void loadParentLink();
    return () => {
      cancelled = true;
    };
  }, [detailedStudentId]);

  const resetStudentForm = () => {
    setEditingStudentId(null);
    setStudentForm(emptyStudentForm);
  };

  const goToCreateStudent = () => {
    resetStudentForm();
    navigate(tabRouteMap['create-student']);
    setSidebarOpen(false);
  };

  const openInvoiceWorkflow = (student: Student) => {
    if (student.lifecycleStatus !== 'Active') {
      void showAlert({
        variant: 'error',
        title: 'Invoice Creation Blocked',
        message: `Cannot create invoice while student is ${student.lifecycleStatus.toLowerCase()}.`,
      });
      return;
    }
    const pendingInvoice = pendingInvoiceByStudentId[student.id];
    if (pendingInvoice) {
      void showAlert({
        variant: 'error',
        title: 'Invoice Creation Blocked',
        message: `Cannot create invoice: this student already has pending invoice ${pendingInvoice.invoiceNo}.`,
      });
      return;
    }

    setSelectedStudentId(student.id);
    setInvoiceAmount(student.balanceDue > 0 ? student.balanceDue : student.termFee);
    setInvoiceDueDate(datePlusDays(7));
    navigate('/invoices/create');
    setSidebarOpen(false);
  };

  const handleGenerateParentLink = async () => {
    if (!detailedStudent) return;

    setParentLinkLoadingStudentId(detailedStudent.id);
    try {
      const sharedLink = await createOrRefreshSharedParentLink(detailedStudent.id);
      setSharedParentLinkByStudentId((prev) => ({ ...prev, [detailedStudent.id]: sharedLink }));
      await showAlert({
        variant: 'success',
        title: 'Link Generated',
        message: 'Telegram link generated.',
      });
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Link Generation Failed',
        message: error?.response?.data?.detail || 'Failed to generate Telegram parent link.',
      });
    } finally {
      setParentLinkLoadingStudentId(null);
    }
  };

  const handleCopyParentLink = async () => {
    if (!detailedStudent) return;

    const sharedLink = sharedParentLinkByStudentId[detailedStudent.id];
    if (!sharedLink?.telegramDeepLink) {
      await showAlert({
        variant: 'error',
        title: 'Missing Link',
        message: 'Generate parent link first before copying.',
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(sharedLink.telegramDeepLink);
      await showAlert({
        variant: 'success',
        title: 'Copied',
        message: 'Telegram link copied.',
      });
    } catch {
      await showAlert({
        variant: 'error',
        title: 'Copy Failed',
        message: 'Failed to copy link to clipboard.',
      });
    }
  };

  const handleNotifyParents = async (invoiceNo: string) => {
    setIsNotifyingParents(true);
    setNotifyingInvoiceNo(invoiceNo);
    try {
      const result = await notifyInvoiceParents(invoiceNo);
      setNotifyResultByInvoiceNo((prev) => ({ ...prev, [invoiceNo]: result }));
      await showAlert({
        variant: 'success',
        title: 'Invoice Notification Sent',
        message: `Invoice ${invoiceNo}: sent ${result.sentChats}/${result.attemptedChats}${result.failedChats ? `, failed ${result.failedChats}` : ''}.`,
      });
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Notification Failed',
        message: error?.response?.data?.detail || 'Failed to send invoice to parents.',
      });
    } finally {
      setIsNotifyingParents(false);
      setNotifyingInvoiceNo(null);
    }
  };

  const handleGenerateAndCopyParentLink = async (student: Student) => {
    const actionKey = student.id;
    const markCopied = () => {
      if (linkCopiedTimerRef.current) {
        window.clearTimeout(linkCopiedTimerRef.current);
      }
      setLinkActionCopiedKey(actionKey);
      linkCopiedTimerRef.current = window.setTimeout(() => {
        setLinkActionCopiedKey(null);
      }, 1800);
    };

    setLinkActionLoadingKey(actionKey);
    try {
      const existingLink = sharedParentLinkByStudentId[student.id]?.telegramDeepLink;

      if (existingLink) {
        try {
          await navigator.clipboard.writeText(existingLink);
        } catch {
          window.prompt('Copy Telegram link:', existingLink);
        }
        markCopied();
        return;
      }

      const response = await createOrRefreshSharedParentLink(student.id);
      const telegramDeepLink = response.telegramDeepLink;
      if (!telegramDeepLink) {
        await showAlert({
          variant: 'error',
          title: 'Empty Link',
          message: 'Generated link is empty. Please try again.',
        });
        return;
      }
      try {
        await navigator.clipboard.writeText(telegramDeepLink);
      } catch {
        window.prompt('Copy Telegram link:', telegramDeepLink);
      }
      setSharedParentLinkByStudentId((prev) => ({ ...prev, [student.id]: response }));
      markCopied();
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Generate and Copy Failed',
        message: error?.response?.data?.detail || 'Failed to generate and copy Telegram parent link.',
      });
    } finally {
      setLinkActionLoadingKey(null);
    }
  };

  const handleSendPendingInvoiceEmail = async (student: Student) => {
    const actionKey = student.id;
    const markSent = () => {
      if (emailSentTimerRef.current) {
        window.clearTimeout(emailSentTimerRef.current);
      }
      setEmailActionSentKey(actionKey);
      emailSentTimerRef.current = window.setTimeout(() => {
        setEmailActionSentKey(null);
      }, 1800);
    };

    setEmailActionLoadingKey(actionKey);
    try {
      const result = await notifyPendingInvoiceEmail(student.id);
      await showAlert({
        variant: 'success',
        title: 'Email Notification Sent',
        message: `Invoice ${result.invoiceNo} email: sent ${result.sentEmails}/${result.attemptedEmails}${result.failedEmails ? `, failed ${result.failedEmails}` : ''}.`,
      });
      markSent();
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Email Notification Failed',
        message: error?.response?.data?.detail || 'Failed to send pending invoice email to parents.',
      });
    } finally {
      setEmailActionLoadingKey(null);
    }
  };

  const handleGenerateInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStudent) return;

    if (selectedStudent.lifecycleStatus !== 'Active') {
      await showAlert({
        variant: 'error',
        title: 'Invoice Creation Blocked',
        message: `Cannot create invoice while student is ${selectedStudent.lifecycleStatus.toLowerCase()}.`,
      });
      return;
    }
    if (selectedStudentPendingInvoice) {
      await showAlert({
        variant: 'error',
        title: 'Invoice Creation Blocked',
        message: `Cannot create invoice: this student already has pending invoice ${selectedStudentPendingInvoice.invoiceNo}.`,
      });
      return;
    }

    setIsSubmitting(true);

    const payload: InvoiceCreatePayload = {
      studentId: selectedStudent.id,
      amount: Number(invoiceAmount),
      dueDate: invoiceDueDate,
    };

    try {
      await createInvoice(payload);
      await loadDashboardData();
      setInvoiceDueDate(datePlusDays(14));
      navigate('/invoices');
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Create Invoice Failed',
        message: error?.response?.data?.detail || 'Failed to create invoice.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingInvoice) return;

    setIsSubmitting(true);

    const payload: InvoiceUpdatePayload = {
      amount: Number(invoiceAmount),
      dueDate: invoiceDueDate,
    };

    try {
      await updateInvoice(editingInvoice.invoiceNo, payload);
      await loadDashboardData();
      navigate('/invoices');
      await showAlert({
        variant: 'success',
        title: 'Invoice Updated',
        message: `Invoice ${editingInvoice.invoiceNo} updated successfully.`,
      });
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Update Invoice Failed',
        message: error?.response?.data?.detail || 'Failed to update invoice.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteInvoice = async (invoiceNo: string) => {
    setDeletingInvoiceNo(invoiceNo);
    try {
      await deleteInvoice(invoiceNo);
      setNotifyResultByInvoiceNo((prev) => {
        const { [invoiceNo]: _, ...rest } = prev;
        return rest;
      });
      await loadDashboardData();
      if (location.pathname.startsWith('/invoices/')) {
        navigate('/invoices');
      }
      await showAlert({
        variant: 'success',
        title: 'Invoice Deleted',
        message: `Invoice ${invoiceNo} deleted successfully.`,
      });
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Delete Invoice Failed',
        message: error?.response?.data?.detail || 'Failed to delete invoice.',
      });
    } finally {
      setDeletingInvoiceNo(null);
    }
  };

  const handleStudentFormChange = (key: StudentFormKey, value: string) => {
    setStudentForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleStudentSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !studentForm.id ||
      !studentForm.name ||
      !studentForm.grade ||
      !studentForm.fatherName ||
      !studentForm.fatherEmail ||
      !studentForm.fatherPhone ||
      !studentForm.motherName ||
      !studentForm.motherEmail ||
      !studentForm.motherPhone
    ) {
      await showAlert({
        variant: 'error',
        title: 'Validation Error',
        message: 'Please fill in required student fields.',
      });
      return;
    }

    if (!studentForm.id.trim()) {
      await showAlert({
        variant: 'error',
        title: 'Validation Error',
        message: 'Please provide a valid student ID.',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(studentForm.fatherEmail) || !emailRegex.test(studentForm.motherEmail)) {
      await showAlert({
        variant: 'error',
        title: 'Validation Error',
        message: 'Please provide valid parent emails.',
      });
      return;
    }

    const editingStudent = editingStudentId ? students.find((student) => student.id === editingStudentId) : undefined;
    const termFee = editingStudent?.termFee ?? 0;
    const paidAmount = editingStudent?.paidAmount ?? 0;
    const lifecycleStatus = editingStudent?.lifecycleStatus ?? 'Active';

    const payload: StudentPayload = {
      id: studentForm.id.trim(),
      name: studentForm.name,
      grade: studentForm.grade,
      fatherName: studentForm.fatherName,
      fatherEmail: studentForm.fatherEmail,
      fatherPhone: studentForm.fatherPhone.trim(),
      motherName: studentForm.motherName,
      motherEmail: studentForm.motherEmail,
      motherPhone: studentForm.motherPhone.trim(),
      profileImage: studentForm.profileImage || getAvatar(studentForm.name),
      termFee,
      paidAmount,
      lifecycleStatus,
    };

    setIsSubmitting(true);
    try {
      if (editingStudentId) {
        await updateStudent(editingStudentId, payload);
      } else {
        await createStudent(payload);
      }

      await loadDashboardData();
      resetStudentForm();
      navigate('/students');
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Save Student Failed',
        message: error?.response?.data?.detail || 'Failed to save student.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudentId(student.id);
    setStudentForm({
      id: student.id,
      name: student.name,
      grade: student.grade,
      fatherName: student.fatherName,
      fatherEmail: student.fatherEmail,
      fatherPhone: student.fatherPhone,
      motherName: student.motherName,
      motherEmail: student.motherEmail,
      motherPhone: student.motherPhone,
      profileImage: student.profileImage,
    });
    navigate(tabRouteMap['create-student']);
    setSidebarOpen(false);
  };

  const handleUpdateLifecycle = async (studentId: string, nextStatus: StudentLifecycleStatus) => {
    setIsSubmitting(true);
    try {
      await updateStudentLifecycle(studentId, nextStatus);
      await loadDashboardData();
      if (editingStudentId === studentId && nextStatus !== 'Active') {
        resetStudentForm();
      }
    } catch (error: any) {
      await showAlert({
        variant: 'error',
        title: 'Lifecycle Update Failed',
        message: error?.response?.data?.detail || 'Failed to update student lifecycle.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLifecycleChangeRequest = async (student: Student, nextStatus: StudentLifecycleStatus) => {
    const confirmed = await showConfirm({
      variant: 'warning',
      title: 'Update Student Lifecycle',
      message: `Change ${student.name} to ${nextStatus} status?`,
      confirmText: 'Confirm',
      cancelText: 'Cancel',
    });
    if (!confirmed) return;
    await handleUpdateLifecycle(student.id, nextStatus);
  };

  const handleInvoiceDeleteRequest = async (invoice: GeneratedInvoice) => {
    const confirmed = await showConfirm({
      variant: 'warning',
      title: 'Delete Invoice',
      message: `Delete invoice ${invoice.invoiceNo}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });
    if (!confirmed) return;
    await handleDeleteInvoice(invoice.invoiceNo);
  };

  const handleNotifyParentsRequest = async (invoiceNo: string) => {
    const confirmed = await showConfirm({
      variant: 'info',
      title: 'Send Invoice to Parents',
      message: `Send invoice ${invoiceNo} to linked parent Telegram chats now?`,
      confirmText: 'Send',
      cancelText: 'Cancel',
    });
    if (!confirmed) return;
    await handleNotifyParents(invoiceNo);
  };

  const handleLogoutClick = async () => {
    const confirmed = await showConfirm({
      variant: 'warning',
      title: 'Confirm Logout',
      message: 'You are about to end the current admin session.',
      confirmText: 'Logout',
      cancelText: 'Cancel',
    });
    if (!confirmed) return;
    logout();
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      <div className="min-h-screen">
        {sidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 z-20 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
        )}

        <AppSidebar
          sidebarOpen={sidebarOpen}
          activeTab={activeTab}
          items={sidebarItems}
          currentUserLabel={user?.full_name || user?.email}
          onTabChange={(tab) => navigate(tabRouteMap[tab])}
          onCloseMobile={() => setSidebarOpen(false)}
          onLogoutClick={() => {
            void handleLogoutClick();
          }}
        />

        <main className="min-w-0 px-4 py-6 sm:px-8 lg:ml-[280px] lg:px-10">
          <div className="mb-6 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {activeTab === 'create-student' && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(tabRouteMap.students);
                    setSidebarOpen(false);
                  }}
                  className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] transition hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Navigate back
                </button>
              )}
              {detailedStudent && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(tabRouteMap.students);
                    setSidebarOpen(false);
                  }}
                  className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] transition hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Navigate back
                </button>
              )}
              {(location.pathname.startsWith('/invoices/create') || location.pathname.startsWith('/invoices/edit/')) && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(tabRouteMap.invoices);
                    setSidebarOpen(false);
                  }}
                  className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] transition hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Navigate back
                </button>
              )}
              {detailedInvoice && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(tabRouteMap.invoices);
                    setSidebarOpen(false);
                  }}
                  className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] transition hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Navigate back
                </button>
              )}
            </div>
            <PageHeader
              eyebrow={pageHeaderConfig.eyebrow}
              title={pageHeaderConfig.title}
              stats={pageHeaderConfig.stats}
              actions={
                <>
                  {activeTab === 'students' && (
                    <button type="button" onClick={goToCreateStudent} className="page-action-button page-action-button--primary">
                      Add New Student
                    </button>
                  )}
                  {activeTab === 'invoices' &&
                    !location.pathname.startsWith('/invoices/create') &&
                    !location.pathname.startsWith('/invoices/edit/') && (
                    <button
                      type="button"
                      onClick={() => {
                        navigate('/invoices/create');
                        setSidebarOpen(false);
                      }}
                      className="page-action-button page-action-button--primary"
                    >
                      Add New Invoice
                    </button>
                  )}
                  {activeTab !== 'reports' && (
                    <button type="button" className="page-action-button lg:hidden" onClick={() => setSidebarOpen(true)}>
                      Menu
                    </button>
                  )}
                </>
              }
            />
          </div>

          {(isDashboardLoading || isSubmitting) && (
            <div className="mb-4 rounded-md border border-[var(--stroke)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)]">
              Loading latest data...
            </div>
          )}

          {activeTab === 'overview' && <OverviewPage summary={summary} currency={currency} />}

          {activeTab === 'students' && (
            <>
              {detailedStudent ? (
                <StudentDetailPage
                  student={detailedStudent}
                  invoices={invoicesForDetailedStudent}
                  sharedParentLink={detailedStudentSharedParentLink}
                  isParentLinkLoading={parentLinkLoadingStudentId === detailedStudent.id}
                  currency={currency}
                  getAvatar={getAvatar}
                  onCreateInvoice={openInvoiceWorkflow}
                  onGenerateParentLink={() => {
                    void handleGenerateParentLink();
                  }}
                  onCopyParentLink={() => {
                    void handleCopyParentLink();
                  }}
                  onViewInvoice={(invoice) => {
                    navigate(`/invoices/${encodeURIComponent(invoice.invoiceNo)}`);
                    setSidebarOpen(false);
                  }}
                />
              ) : (
                <StudentsPage
                  students={visibleStudents}
                  lifecycleFilter={lifecycleFilter}
                  linkActionLoadingKey={linkActionLoadingKey}
                  linkActionCopiedKey={linkActionCopiedKey}
                  emailActionLoadingKey={emailActionLoadingKey}
                  emailActionSentKey={emailActionSentKey}
                  getAvatar={getAvatar}
                  onLifecycleFilterChange={setLifecycleFilter}
                  onViewStudent={(student) => {
                    navigate(`/students/${encodeURIComponent(student.id)}`);
                    setSidebarOpen(false);
                  }}
                  onEditStudent={handleEditStudent}
                  onSetLifecycle={(student, nextStatus) => {
                    void handleLifecycleChangeRequest(student, nextStatus);
                  }}
                  onGenerateInvoice={openInvoiceWorkflow}
                  onGenerateAndCopyParentLink={(student) => {
                    void handleGenerateAndCopyParentLink(student);
                  }}
                  onSendPendingInvoiceEmail={(student) => {
                    void handleSendPendingInvoiceEmail(student);
                  }}
                />
              )}
            </>
          )}

          {activeTab === 'create-student' && (
            <CreateStudentPage
              editingStudentId={editingStudentId}
              studentForm={studentForm}
              onSubmit={handleStudentSubmit}
              onFieldChange={handleStudentFormChange}
            />
          )}

          {activeTab === 'invoices' && (
            <>
              {location.pathname.startsWith('/invoices/create') || location.pathname.startsWith('/invoices/edit/') ? (
                <CreateInvoicePage
                  studentsCount={activeStudents.length}
                  selectedStudentId={editingInvoice ? editingInvoice.studentId : selectedStudentId}
                  selectedStudent={editingInvoice ? studentForEditingInvoice : selectedStudent}
                  canSubmit={editingInvoice ? true : canSubmitInvoice}
                  submitBlockedReason={editingInvoice ? '' : invoiceSubmitBlockedReason}
                  formTitle={editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
                  formDescription={
                    editingInvoice
                      ? 'Update invoice amount and due date.'
                      : 'Select student, set details, and generate invoice.'
                  }
                  submitLabel={editingInvoice ? 'Update Invoice' : 'Generate Invoice'}
                  studentSelectDisabled={Boolean(editingInvoice)}
                  studentOptions={invoiceFormStudentOptions}
                  invoiceAmount={invoiceAmount}
                  invoiceDueDate={invoiceDueDate}
                  currency={currency}
                  getAvatar={getAvatar}
                  onSubmit={editingInvoice ? handleUpdateInvoice : handleGenerateInvoice}
                  onStudentChange={(nextStudentId) => {
                    if (editingInvoice) return;
                    const student = activeStudents.find((entry) => entry.id === nextStudentId);
                    if (!student) return;
                    setSelectedStudentId(student.id);
                    setInvoiceAmount(student.balanceDue > 0 ? student.balanceDue : student.termFee);
                  }}
                  onInvoiceAmountChange={setInvoiceAmount}
                  onInvoiceDueDateChange={setInvoiceDueDate}
                />
              ) : detailedInvoice ? (
                <InvoiceDetailPage
                  invoice={detailedInvoice}
                  student={studentForDetailedInvoice}
                  currency={currency}
                  getAvatar={getAvatar}
                  isNotifyingParents={isNotifyingParents}
                  notifyResult={notifyResultByInvoiceNo[detailedInvoice.invoiceNo] ?? null}
                  onNotifyParents={(invoiceNo) => {
                    void handleNotifyParentsRequest(invoiceNo);
                  }}
                />
              ) : (
                <InvoicesPage
                  invoices={generatedInvoices}
                  currency={currency}
                  notifyingInvoiceNo={notifyingInvoiceNo}
                  deletingInvoiceNo={deletingInvoiceNo}
                  notifyResults={notifyResultByInvoiceNo}
                  onViewInvoice={(invoice) => {
                    navigate(`/invoices/${encodeURIComponent(invoice.invoiceNo)}`);
                    setSidebarOpen(false);
                  }}
                  onEditInvoice={(invoice) => {
                    navigate(`/invoices/edit/${encodeURIComponent(invoice.invoiceNo)}`);
                    setSidebarOpen(false);
                  }}
                  onDeleteInvoice={(invoice) => {
                    void handleInvoiceDeleteRequest(invoice);
                  }}
                  onNotifyParents={(invoice) => {
                    void handleNotifyParentsRequest(invoice.invoiceNo);
                  }}
                />
              )}
            </>
          )}

          {activeTab === 'reports' && <ReportsPage invoices={generatedInvoices} currency={currency} />}
        </main>
      </div>
    </div>
  );
}

function App() {
  const protectedDashboardElement = (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={protectedDashboardElement} />
        <Route path="/students" element={protectedDashboardElement} />
        <Route path="/students/create" element={protectedDashboardElement} />
        <Route path="/students/:studentId" element={protectedDashboardElement} />
        <Route path="/invoices" element={protectedDashboardElement} />
        <Route path="/invoices/create" element={protectedDashboardElement} />
        <Route path="/invoices/edit/:invoiceNo" element={protectedDashboardElement} />
        <Route path="/invoices/:invoiceNo" element={protectedDashboardElement} />
        <Route path="/reports" element={protectedDashboardElement} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
