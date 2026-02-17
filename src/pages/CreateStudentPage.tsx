import { useState } from 'react';
import ImageCropperDialog from '../components/ImageCropperDialog';
import type { StudentFormKey, StudentFormState } from '../types/dashboard';

type CreateStudentPageProps = {
  editingStudentId: string | null;
  studentForm: StudentFormState;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onFieldChange: (key: StudentFormKey, value: string) => void;
};

const DEFAULT_STUDENT_PLACEHOLDER = 'https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka';

function CreateStudentPage({
  editingStudentId,
  studentForm,
  onSubmit,
  onFieldChange,
}: CreateStudentPageProps) {
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
  const previewImage = cropSource || studentForm.profileImage || DEFAULT_STUDENT_PLACEHOLDER;

  const handleFileSelection = (file: File | null) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      setCropSource(result);
      requestAnimationFrame(() => setIsCropDialogOpen(true));
    };
    reader.readAsDataURL(file);
  };

  return (
    <section>
      <article className="dashboard-panel">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl">{editingStudentId ? 'Edit Student' : 'Create Student'}</h3>
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            {editingStudentId ? `Editing ${editingStudentId}` : 'Create mode'}
          </span>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2 rounded-xl border border-dashed border-[var(--stroke)] bg-[var(--surface-muted)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Student Profile Image</p>
            <div className="mt-3 flex flex-wrap items-start gap-4">
              <div className="h-[320px] w-[320px] overflow-hidden rounded-xl border border-[var(--stroke)] bg-white">
                <img src={previewImage} alt="Student profile preview" className="h-full w-full object-cover" />
              </div>
              <label className="inline-flex cursor-pointer items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-105">
                Choose Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    handleFileSelection(event.target.files?.[0] ?? null);
                    event.currentTarget.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <label className="form-field">
            <span>Student ID</span>
            <input
              value={studentForm.id}
              onChange={(event) => onFieldChange('id', event.target.value)}
              placeholder="STU-3021"
              required
            />
          </label>
          <label className="form-field">
            <span>Student Name</span>
            <input
              value={studentForm.name}
              onChange={(event) => onFieldChange('name', event.target.value)}
              placeholder="Student full name"
              required
            />
          </label>
          <label className="form-field">
            <span>Grade</span>
            <input
              value={studentForm.grade}
              onChange={(event) => onFieldChange('grade', event.target.value)}
              placeholder="Grade 6"
              required
            />
          </label>
          <label className="form-field">
            <span>Father Name</span>
            <input
              value={studentForm.fatherName}
              onChange={(event) => onFieldChange('fatherName', event.target.value)}
              placeholder="Father full name"
              required
            />
          </label>
          <label className="form-field">
            <span>Father Email</span>
            <input
              type="email"
              value={studentForm.fatherEmail}
              onChange={(event) => onFieldChange('fatherEmail', event.target.value)}
              placeholder="father@example.com"
              required
            />
          </label>
          <label className="form-field">
            <span>Father Phone</span>
            <input
              value={studentForm.fatherPhone}
              onChange={(event) => onFieldChange('fatherPhone', event.target.value)}
              placeholder="5551234567"
              required
            />
          </label>
          <label className="form-field">
            <span>Mother Name</span>
            <input
              value={studentForm.motherName}
              onChange={(event) => onFieldChange('motherName', event.target.value)}
              placeholder="Mother full name"
              required
            />
          </label>
          <label className="form-field">
            <span>Mother Email</span>
            <input
              type="email"
              value={studentForm.motherEmail}
              onChange={(event) => onFieldChange('motherEmail', event.target.value)}
              placeholder="mother@example.com"
              required
            />
          </label>
          <label className="form-field">
            <span>Mother Phone</span>
            <input
              value={studentForm.motherPhone}
              onChange={(event) => onFieldChange('motherPhone', event.target.value)}
              placeholder="5557654321"
              required
            />
          </label>
          <div className="md:col-span-2 flex flex-wrap gap-3">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-105"
            >
              {editingStudentId ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </article>

      <ImageCropperDialog
        open={isCropDialogOpen}
        source={cropSource}
        onClose={() => {
          setIsCropDialogOpen(false);
          setCropSource(null);
        }}
        onApply={(dataUrl) => {
          onFieldChange('profileImage', dataUrl);
          setIsCropDialogOpen(false);
          setCropSource(null);
        }}
      />
    </section>
  );
}

export default CreateStudentPage;
