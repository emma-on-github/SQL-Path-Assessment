import { useEffect, useState } from 'react';
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CheatSheetView } from './components/CheatSheetView';
import { CourseView } from './components/CourseView';
import { ExamView } from './components/ExamView';
import { HomeView } from './components/HomeView';
import { PrivacyView } from './components/PrivacyView';
import { COURSE_MODULES, LESSONS } from './data/lessons';
import { initSqlEngine } from './lib/sqlEngine';
import { AppView } from './types/sql';

type EngineStatus = 'loading' | 'ready' | 'error';

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'course', label: 'Self-Study Course' },
  { id: 'exam', label: 'Certification Exam' },
  { id: 'cheat-sheet', label: 'Cheat Sheet' },
  { id: 'privacy', label: 'Privacy' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeModuleId, setActiveModuleId] = useState<number>(1);
  const [activeLessonId, setActiveLessonId] = useState<string>('m1-l1');
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [learnerName, setLearnerName] = useState<string>('');
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('loading');
  const [engineError, setEngineError] = useState<string | null>(null);

  // Initialize SQLite WebAssembly engine on mount
  useEffect(() => {
    let cancelled = false;
    initSqlEngine()
      .then(() => {
        if (!cancelled) {
          setEngineStatus('ready');
          setEngineError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setEngineStatus('error');
          setEngineError(
            err instanceof Error ? err.message : 'Unable to load SQLite WebAssembly.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Dynamically update document <title> to match active view and module
  useEffect(() => {
    if (activeView === 'home') {
      document.title = 'SQL Path Assessment — Free Self-Study SQL Course & Certification';
    } else if (activeView === 'course') {
      const mod = COURSE_MODULES.find((m) => m.id === activeModuleId);
      document.title = mod
        ? `SQL Path Assessment — Self-Study Course · ${mod.title}`
        : 'SQL Path Assessment — Self-Study Course';
    } else if (activeView === 'exam') {
      document.title = 'SQL Path Assessment — Certification Exam';
    } else if (activeView === 'cheat-sheet') {
      document.title = 'SQL Path Assessment — Cheat Sheet';
    } else {
      document.title = 'SQL Path Assessment — Privacy';
    }
  }, [activeView, activeModuleId]);

  const handleMarkLessonComplete = (lessonId: string) => {
    setCompletedLessonIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  };

  const handleSelectModule = (moduleId: number, lessonId?: string) => {
    setActiveModuleId(moduleId);
    if (lessonId) {
      setActiveLessonId(lessonId);
    } else {
      const firstLesson = LESSONS.find((l) => l.moduleId === moduleId);
      if (firstLesson) {
        setActiveLessonId(firstLesson.id);
      }
    }
    setActiveView('course');
  };

  const statusPillText =
    engineStatus === 'ready'
      ? 'SQLite WebAssembly ready'
      : engineStatus === 'loading'
      ? 'Loading SQLite WebAssembly…'
      : 'SQLite WebAssembly offline';

  const statusPillClasses =
    engineStatus === 'ready'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : engineStatus === 'loading'
      ? 'bg-slate-100 border-slate-200 text-slate-700'
      : 'bg-rose-50 border-rose-200 text-rose-800';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar (3-zone layout, hidden when printing certificate) */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Enlarged Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer leading-none"
          >
            SQL Path Assessment
          </button>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-6 overflow-x-auto text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('exam')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Certification Exam</span>
            </button>
          </div>
        </div>
      </header>

      {/* Grey Canvas Status Strip between Header and Content */}
      <div className="no-print max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium whitespace-nowrap ${statusPillClasses}`}
          >
            {engineStatus === 'ready' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
            <span>{statusPillText}</span>
          </span>
        </div>

        {engineStatus === 'error' && (
          <div className="mt-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm">
            <span className="font-semibold mr-1.5">WebAssembly Engine Unavailable:</span>
            {engineError ?? 'Could not download sql-wasm.js from CDN. Check network access.'}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8">
        {activeView === 'home' && (
          <HomeView
            completedLessonIds={completedLessonIds}
            onSelectCourseModule={handleSelectModule}
            onNavigateToExam={() => setActiveView('exam')}
            onNavigateToCheatSheet={() => setActiveView('cheat-sheet')}
          />
        )}

        {activeView === 'course' && (
          <CourseView
            engineReady={engineStatus === 'ready'}
            activeModuleId={activeModuleId}
            activeLessonId={activeLessonId}
            onSelectModule={(modId) => handleSelectModule(modId)}
            onSelectLesson={setActiveLessonId}
            completedLessonIds={completedLessonIds}
            onMarkLessonComplete={handleMarkLessonComplete}
            onNavigateToExam={() => setActiveView('exam')}
            onBackToHome={() => setActiveView('home')}
          />
        )}

        {activeView === 'exam' && (
          <ExamView
            engineReady={engineStatus === 'ready'}
            learnerName={learnerName}
            onLearnerNameChange={setLearnerName}
            onGoToCourseModule={(modId) => handleSelectModule(modId)}
          />
        )}

        {activeView === 'cheat-sheet' && <CheatSheetView />}

        {activeView === 'privacy' && <PrivacyView />}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4 text-sm text-slate-600">
          <div className="flex items-start gap-2.5 leading-relaxed text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
            <p>
              <span className="font-semibold text-slate-800">
                Zero-Storage UK GDPR Privacy Notice:
              </span>{' '}
              SQL runs locally in your browser via SQLite WebAssembly. Lesson progress, exam
              answers, and optional learner names stay strictly in temporary page memory and are
              never saved to cookies, local storage, or any backend server.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-500">
            <span>SQL Path Assessment · Created by Emma Hicks</span>
            <span>Client-Side Execution · Zero Backend User Storage</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
