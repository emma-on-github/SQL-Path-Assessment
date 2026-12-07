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
      {/* LEFT SIDEBAR: Module Header + Lessons + Schema & Sample Data + Compact Switch Level */}
      <aside className="md:col-span-5 lg:col-span-4 space-y-6">
        {/* Module Header & Lessons */}
        <section className="bg-white border border-stone-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-900 hover:text-blue-950 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Levels</span>
            </button>
            <span className="font-mono tabular-nums text-stone-500">
              {totalCompletedCount} / {LESSONS.length} total
            </span>
          </div>

          <div className="text-left space-y-2">
            <h1 className="font-serif text-xl font-semibold text-stone-900 tracking-tight leading-snug">
              {activeModule.title}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">{activeModule.description}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-stone-700">Level Progress</span>
              <span className="font-mono tabular-nums text-stone-700">
                {moduleCompletedCount} of {moduleLessons.length} ({moduleProgressPct}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-900 transition-all duration-200"
                style={{ width: `${moduleProgressPct}%` }}
              />
            </div>
          </div>

          <nav aria-label="Module lessons" className="pt-4 border-t border-stone-200 space-y-2.5">
            <div className="text-[13px] font-semibold text-stone-500">Lessons</div>
            <ul className="space-y-1.5">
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
                      className={`w-full text-left px-3 py-2.5 rounded-md border flex items-center gap-3 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'bg-[#F5F2EB] border-stone-400'
                          : 'bg-white border-stone-200/80 hover:bg-[#FBF9F5]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded flex items-center justify-center text-xs font-semibold font-mono tabular-nums shrink-0 ${
                          isDone
                            ? 'bg-emerald-700 text-white'
                            : isActive
                            ? 'bg-blue-900 text-white'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[15px] truncate ${
                            isActive
                              ? 'text-stone-900 font-semibold'
                              : 'text-stone-800 font-medium'
                          }`}
                        >
                          {lesson.title}
                        </div>
                        <div
                          className={`text-[13px] ${
                            isDone
                              ? 'text-emerald-800 font-medium'
                              : isActive
                              ? 'text-blue-900 font-medium'
                              : 'text-stone-500'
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

        {/* Schema & Sample Data */}
        <SchemaViewer activeTables={activeLesson.activeTables} engineReady={engineReady} />

        {/* Compact Switch Level Control */}
        <section className="bg-white border border-stone-200 rounded-lg p-5 space-y-3">
          <div className="text-[13px] font-semibold text-stone-500">
            Switch Level ({overallProgressPct}% overall)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {COURSE_MODULES.map((mod) => {
              const isSelected = mod.id === activeModuleId;
              const shortLabel = mod.level === 'Intermediate' ? 'Intermed.' : mod.level;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  className={`px-3 py-2 rounded-md text-[13px] font-semibold border transition-colors duration-150 cursor-pointer whitespace-nowrap truncate ${
                    isSelected
                      ? 'bg-blue-900 border-blue-900 text-white'
                      : 'bg-[#FBF9F5] border-stone-200 text-stone-700 hover:bg-[#F5F2EB]'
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

      {/* RIGHT STUDIO WORKSPACE: Concept Card + Hands-On Exercise */}
      <div className="md:col-span-7 lg:col-span-8 space-y-6">
        <article className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-stone-200">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-blue-900">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  Lesson {activeLessonIndexInModule + 1} of {moduleLessons.length}
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight text-balance">
                {activeLesson.title}
              </h2>
            </div>

            {completedLessonIds.includes(activeLesson.id) && (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>

          <p className="text-base text-stone-700 leading-relaxed max-w-3xl">
            {activeLesson.explanation}
          </p>

          <div className="space-y-2">
            <div className="text-[13px] font-semibold text-stone-600">Syntax Example</div>
            <pre className="p-4 rounded-md bg-stone-900 text-stone-100 text-sm font-mono overflow-x-auto leading-relaxed">
              <code>{activeLesson.syntaxExample}</code>
            </pre>
          </div>

          <div className="p-4 sm:p-5 rounded-md bg-[#F5F2EB] border border-stone-200 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-blue-900 shrink-0 mt-1" />
            <div className="text-[15px] text-stone-700 leading-relaxed">
              <span className="font-semibold text-stone-900 block mb-0.5">Practical Tip</span>
              {activeLesson.practicalTip}
            </div>
          </div>
        </article>

        <section className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <h3 className="font-serif text-xl font-semibold text-stone-900">Hands-On Exercise</h3>
            <p className="text-base text-stone-700 leading-relaxed max-w-3xl">
              {activeLesson.prompt}
            </p>
          </div>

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

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="text-[15px] text-stone-500">
            {completedLessonIds.includes(activeLesson.id)
              ? 'Exercise complete. Proceed whenever you are ready.'
              : 'Run your query to verify it matches the Expected Output.'}
          </div>
          <button
            type="button"
            onClick={handleGoToNextLesson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-stone-900 hover:bg-blue-900 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            {nextLesson
              ? `Next: Lesson ${nextLesson.number} — ${nextLesson.title}`
              : 'Proceed to Practice Exam'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
