import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lightbulb } from 'lucide-react';
import { COURSE_MODULES, LESSONS } from '../data/lessons';
import { executeSqlQuery, validateAgainstReference } from '../lib/sqlEngine';
import { QueryResult, ValidationResult } from '../types/sql';
import { SchemaViewer } from './SchemaViewer';
import { SqlSandbox } from './SqlSandbox';

interface CourseViewProps {
  engineReady: boolean;
  activeModuleId: number;
  activeLessonId: string;
  onSelectModule: (moduleId: number) => void;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  onMarkLessonComplete: (lessonId: string) => void;
  onNavigateToExam: () => void;
  onBackToHome: () => void;
}

export function CourseView({
  engineReady,
  activeModuleId,
  activeLessonId,
  onSelectModule,
  onSelectLesson,
  completedLessonIds,
  onMarkLessonComplete,
  onNavigateToExam,
  onBackToHome,
}: CourseViewProps) {
  const moduleLessons = useMemo(
    () => LESSONS.filter((lesson) => lesson.moduleId === activeModuleId),
    [activeModuleId]
  );

  const [queriesByLesson, setQueriesByLesson] = useState<Record<string, string>>({});
  const [resultsByLesson, setResultsByLesson] = useState<Record<string, QueryResult>>({});
  const [validationsByLesson, setValidationsByLesson] = useState<Record<string, ValidationResult>>(
    {}
  );
  const [expectedResult, setExpectedResult] = useState<QueryResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const activeModule =
    COURSE_MODULES.find((m) => m.id === activeModuleId) ?? COURSE_MODULES[0];
  const activeLesson =
    moduleLessons.find((l) => l.id === activeLessonId) ?? moduleLessons[0] ?? LESSONS[0];

  const activeLessonIndexInModule = Math.max(
    0,
    moduleLessons.findIndex((l) => l.id === activeLesson.id)
  );

  // Ensure activeLessonId belongs to activeModuleId
  useEffect(() => {
    if (moduleLessons.length > 0 && !moduleLessons.some((l) => l.id === activeLessonId)) {
      onSelectLesson(moduleLessons[0].id);
    }
  }, [moduleLessons, activeLessonId, onSelectLesson]);

  // Compute expected output for the active lesson deterministically
  useEffect(() => {
    let cancelled = false;
    if (!engineReady || !activeLesson) {
      return;
    }
    setExpectedResult(null);
    executeSqlQuery(activeLesson.solutionQuery).then((res) => {
      if (!cancelled) {
        setExpectedResult(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [engineReady, activeLesson]);

  const currentQuery = queriesByLesson[activeLesson.id] ?? activeLesson.starterQuery;
  const currentResult = resultsByLesson[activeLesson.id] ?? null;
  const currentValidation = validationsByLesson[activeLesson.id] ?? null;

  const moduleCompletedCount = moduleLessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;
  const moduleProgressPct = Math.round((moduleCompletedCount / moduleLessons.length) * 100);
  const totalCompletedCount = completedLessonIds.length;
  const overallProgressPct = Math.round((totalCompletedCount / LESSONS.length) * 100);

  const handleQueryChange = (val: string) => {
    setQueriesByLesson((prev) => ({
      ...prev,
      [activeLesson.id]: val,
    }));
  };

  const handleResetQuery = () => {
    setQueriesByLesson((prev) => ({
      ...prev,
      [activeLesson.id]: activeLesson.starterQuery,
    }));
    setResultsByLesson((prev) => {
      const next = { ...prev };
      delete next[activeLesson.id];
      return next;
    });
    setValidationsByLesson((prev) => {
      const next = { ...prev };
      delete next[activeLesson.id];
      return next;
    });
  };

  const handleRunQuery = async () => {
    if (!engineReady) return;
    setIsRunning(true);
    try {
      const validation = await validateAgainstReference(
        currentQuery,
        activeLesson.solutionQuery
      );
      setResultsByLesson((prev) => ({
        ...prev,
        [activeLesson.id]: validation.userResult,
      }));
      setValidationsByLesson((prev) => ({
        ...prev,
        [activeLesson.id]: validation,
      }));
      if (validation.passed) {
        onMarkLessonComplete(activeLesson.id);
      }
    } finally {
      setIsRunning(false);
    }
  };

  const currentLessonIndex = LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < LESSONS.length - 1
      ? LESSONS[currentLessonIndex + 1]
      : null;

  const handleGoToNextLesson = () => {
    if (!nextLesson) {
      onNavigateToExam();
      return;
    }
    if (nextLesson.moduleId !== activeModuleId) {
      onSelectModule(nextLesson.moduleId);
    }
    onSelectLesson(nextLesson.id);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* LEFT HAND SIDE: Left-Aligned Module Header + Lessons + Schema & Sample Data + Smaller Switch Level Buttons */}
      <aside className="md:col-span-5 lg:col-span-4 space-y-5">
        {/* Module Header & Lessons Card */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          {/* Top Bar: All Levels + Total Count */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Levels</span>
            </button>
            <span className="font-mono tabular-nums text-slate-500">
              {totalCompletedCount} / {LESSONS.length} total
            </span>
          </div>

          {/* Left-Aligned Active Module Header */}
          <div className="text-left space-y-2">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-snug">
              {activeModule.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {activeModule.description}
            </p>
          </div>

          {/* Level Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Level Progress</span>
              <span className="font-mono tabular-nums text-slate-700">
                {moduleCompletedCount} of {moduleLessons.length} ({moduleProgressPct}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${moduleProgressPct}%` }}
              />
            </div>
          </div>

          {/* Module Lessons List */}
          <nav aria-label="Module lessons" className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-semibold text-slate-500">Lessons</div>
            <ul className="space-y-2">
              {moduleLessons.map((lesson, idx) => {
                const isActive = lesson.id === activeLesson.id;
                const isDone = completedLessonIds.includes(lesson.id);
                const statusLabel = isDone
                  ? 'Completed'
                  : isActive
                  ? 'In progress'
                  : 'Not started';

                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50/70 border-blue-500'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold font-mono tabular-nums shrink-0 ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-medium truncate ${
                            isActive ? 'text-slate-900 font-semibold' : 'text-slate-800'
                          }`}
                        >
                          {lesson.title}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isDone
                              ? 'text-emerald-700 font-medium'
                              : isActive
                              ? 'text-blue-700 font-medium'
                              : 'text-slate-500'
                          }`}
                        >
                          {statusLabel}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </section>

        {/* Schema & Sample Data Box */}
        <SchemaViewer activeTables={activeLesson.activeTables} engineReady={engineReady} />

        {/* Smaller Module Switcher Buttons Under Schema & Sample Data */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
          <div className="text-xs font-semibold text-slate-500">
            Switch Level ({overallProgressPct}% overall)
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {COURSE_MODULES.map((mod) => {
              const isSelected = mod.id === activeModuleId;
              const shortLabel =
                mod.level === 'Intermediate' ? 'Intermed.' : mod.level;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap truncate ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                  title={mod.title}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </section>
      </aside>

      {/* RIGHT HAND SIDE: Lesson Concept Card + Practice Task & query.sql Sandbox */}
      <div className="md:col-span-7 lg:col-span-8 space-y-6">
        {/* Short Concept Card */}
        <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 mb-1.5">
                <BookOpen className="w-4 h-4" />
                <span>
                  Lesson {activeLessonIndexInModule + 1} of {moduleLessons.length}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {activeLesson.title}
              </h2>
            </div>

            {completedLessonIds.includes(activeLesson.id) && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>

          <p className="text-base text-slate-700 leading-relaxed">{activeLesson.explanation}</p>

          {/* Formatted SQL Syntax Example */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-1.5">Syntax Example</div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-sm font-mono overflow-x-auto leading-relaxed">
              <code>{activeLesson.syntaxExample}</code>
            </pre>
          </div>

          {/* Practical Tip */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
            <div className="text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900 block mb-0.5">Practical Tip</span>
              {activeLesson.practicalTip}
            </div>
          </div>
        </article>

        {/* Practice Task Card */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900">Hands-On Exercise</h3>
            <p className="text-base text-slate-700 leading-relaxed">{activeLesson.prompt}</p>
          </div>

          {/* Interactive SQL Sandbox */}
          <SqlSandbox
            key={activeLesson.id}
            query={currentQuery}
            onQueryChange={handleQueryChange}
            onRun={handleRunQuery}
            onReset={handleResetQuery}
            isRunning={isRunning}
            engineReady={engineReady}
            userResult={currentResult}
            expectedResult={expectedResult}
            validation={currentValidation}
            hint={activeLesson.hint}
            showExpectedOutput={true}
          />
        </section>

        {/* Next Step Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="text-sm text-slate-500">
            {completedLessonIds.includes(activeLesson.id)
              ? 'Exercise complete. Proceed whenever you are ready.'
              : 'Run your query to verify it matches the Expected Output.'}
          </div>
          <button
            type="button"
            onClick={handleGoToNextLesson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {nextLesson
              ? `Next: Lesson ${nextLesson.number} — ${nextLesson.title}`
              : 'Proceed to Certification Exam'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
