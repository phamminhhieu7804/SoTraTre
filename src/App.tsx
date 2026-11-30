/** Root workspace application combining controls, daily attendance grid, and live A4 preview. */

import { X } from 'lucide-react';
import { useState } from 'react';
import { A4PreviewPane } from './components/A4Preview/A4PreviewPane';
import { ClassDatePanel } from './components/ConfigPanel/ClassDatePanel';
import { AttendanceTable } from './components/StudentTable/AttendanceTable';
import { ExcelImportModal } from './components/StudentTable/ExcelImportModal';
import { TopBar } from './components/TopBar/TopBar';
import { useRegisterWorkspace } from './hooks/useRegisterWorkspace';
import type { DocxExportOptions } from './types';

export function App() {
  const ws = useRegisterWorkspace();
  const [excelModalOpen, setExcelModalOpen] = useState(false);

  if (ws.isLoading || !ws.activeClass) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
        Đang tải dữ liệu sổ trả trẻ từ bộ nhớ trình duyệt...
      </div>
    );
  }

  const exportOptions: DocxExportOptions = {
    includeCoverPage: false,
    multiDayEnabled: false,
    multiDayCount: ws.formMode === 'weekly' ? 5 : 1,
    fillPlaceholderOnEmpty: ws.activeClass.fillPlaceholderOnEmpty,
    formMode: ws.formMode,
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <TopBar
        classes={ws.classes}
        activeClassId={ws.activeClass.id}
        isOnline={ws.isOnline}
        isExporting={ws.isExporting}
        onSelectClass={ws.selectClass}
        onCreateClass={ws.createNewClass}
        onSave={ws.saveCurrentState}
        onExport={() => ws.handleExportDocx(exportOptions)}
      />

      {ws.notice && (
        <div className="mx-auto mt-3 max-w-[1600px] px-4 print:hidden">
          <div
            role="status"
            className={`flex items-center justify-between rounded-md border px-3.5 py-2 text-xs font-medium ${
              ws.notice.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : ws.notice.type === 'info'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            <span>{ws.notice.text}</span>
            <button
              type="button"
              onClick={ws.dismissNotice}
              aria-label="Đóng thông báo"
              className="rounded p-0.5 hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 p-4 lg:grid-cols-12 print:block print:p-0">
        <div className="space-y-4 lg:col-span-7 print:hidden">
          <ClassDatePanel
            activeClass={ws.activeClass}
            canDeleteClass={ws.classes.length > 1}
            dateSelection={ws.dateSelection}
            onUpdateClass={ws.updateActiveClass}
            onSaveConfig={ws.saveCurrentState}
            onDeleteClass={() => ws.removeClass(ws.activeClass!.id)}
            onChangeDate={ws.setDateSelection}
            onApplyToday={ws.applyTodayDate}
            onApplyBlankDate={ws.applyBlankDate}
          />

          <AttendanceTable
            students={ws.activeClass.students}
            entries={ws.entries}
            normalizeTitleCase={ws.activeClass.normalizeTitleCase}
            fillPlaceholderOnEmpty={ws.activeClass.fillPlaceholderOnEmpty}
            onOpenExcelModal={() => setExcelModalOpen(true)}
            onAddStudent={ws.addEmptyStudent}
            onRemoveStudent={ws.removeStudent}
            onUpdateStudent={ws.updateStudent}
            onUpdateEntry={ws.updateEntry}
            onFillNow={ws.fillNowForField}
          />
        </div>

        <div className="lg:col-span-5 print:w-full">
          <A4PreviewPane
            activeClass={ws.activeClass}
            formMode={ws.formMode}
            dateSelection={ws.dateSelection}
            entries={ws.entries}
            weeklyDays={ws.weeklyDays}
            metrics={ws.metrics}
            fillPlaceholderOnEmpty={ws.activeClass.fillPlaceholderOnEmpty}
            onChangeFormMode={ws.setFormMode}
          />
        </div>
      </main>

      <ExcelImportModal
        isOpen={excelModalOpen}
        normalizeTitleCase={ws.activeClass.normalizeTitleCase}
        onClose={() => setExcelModalOpen(false)}
        onApplyStudents={ws.replaceStudents}
      />
    </div>
  );
}

export default App;
