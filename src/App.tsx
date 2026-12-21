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
  { id: 'course', label: 'Course' },
  { id: 'exam', label: 'Exam' },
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
      document.title = 'SQL Path Assessment — Free Self-Study SQL Course & Assessment';
    } else if (activeView === 'course') {
      const mod = COURSE_MODULES.find((m) => m.id === activeModuleId);
      document.title = mod
        ? `SQL Path Assessment — Self-Study Course · ${mod.title}`
        : 'SQL Path Assessment — Self-Study Course';
    } else if (activeView === 'exam') {
      document.title = 'SQL Path Assessment — Practice Exam';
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

  const statusText =
    engineStatus === 'ready'
      ? 'SQLite WebAssembly ready'
      : engineStatus === 'loading'
      ? 'Initialising SQLite WebAssembly…'
      : 'SQLite WebAssembly unavailable';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-stone-900">
      {/* Top Bar: Clean 3-zone Editorial Studio navigation */}
      <header className="no-print sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur border-b border-stone-200/90">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Editorial Serif Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900 rounded"
          >
            SQL Path Assessment
          </button>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-6 sm:gap-7 overflow-x-auto text-[15px] font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900 ${
                    isActive
                      ? 'border-blue-900 text-stone-900 font-semibold'
                      : 'border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('exam')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold text-white bg-blue-900 hover:bg-blue-950 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Start Exam</span>
            </button>
          </div>
        </div>
      </header>

      {/* Unboxed Editorial Studio Status Line */}
      <div className="no-print max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-stone-500">
          <div className="flex flex-wrap items-center gap-2">
            {engineStatus === 'ready' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span className={engineStatus === 'error' ? 'text-rose-700 font-medium' : 'text-stone-700 font-medium'}>
              {statusText}
            </span>
            <span aria-hidden="true">·</span>
            <span>Client-side studio</span>
            <span aria-hidden="true">·</span>
            <span>Informal educational assessment</span>
          </div>
        </div>

        {engineStatus === 'error' && (
          <div className="mt-3 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-sm">
            <span className="font-semibold mr-1.5">WebAssembly Engine Unavailable:</span>
            {engineError ?? 'Could not download sql-wasm.js from CDN. Check network access.'}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 pb-14">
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

      {/* Editorial Studio Footer */}
      <footer className="no-print border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 space-y-5 text-[15px] text-stone-600">
          <div className="flex items-start gap-3 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
            <div className="space-y-1.5">
              <p>
                <span className="font-semibold text-stone-900">
                  Zero-Storage UK GDPR Privacy Notice:
                </span>{' '}
                SQL runs locally in your browser via SQLite WebAssembly. Lesson progress, exam
                answers, and optional learner names stay strictly in temporary page memory and are
                never saved to cookies, local storage, or any backend server.
              </p>
              <p className="text-sm text-stone-500">
                <span className="font-semibold text-stone-700">Educational Notice:</span>{' '}
                Certificates issued by SQL Path Assessment are informal educational completion
                records for self-study practice and are not a recognised qualification or credential.
              </p>
            </div>
          </div>
          <div className="pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-2 text-sm text-stone-500">
            <div className="flex flex-col items-center sm:items-start gap-0.5">
              <span>SQL Path Assessment · Created by Emma Hicks</span>
              <span>Built with Google AI Studio</span>
            </div>
            <span>Client-Side Execution · Zero Backend User Storage</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
