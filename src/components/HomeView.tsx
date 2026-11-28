import { ArrowRight, Award, CheckCircle2, Circle, FileCode2, ShieldCheck } from 'lucide-react';
import { COURSE_MODULES, LESSONS } from '../data/lessons';

interface HomeViewProps {
  completedLessonIds: string[];
  onSelectCourseModule: (moduleId: number, lessonId?: string) => void;
  onNavigateToExam: () => void;
  onNavigateToCheatSheet: () => void;
}

export function HomeView({
  completedLessonIds,
  onSelectCourseModule,
  onNavigateToExam,
  onNavigateToCheatSheet,
}: HomeViewProps) {
  const totalLessons = LESSONS.length;
  const totalCompleted = completedLessonIds.length;

  return (
    <div className="space-y-8">
      {/* Hero Banner & Module Selector */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-sm font-semibold tracking-wide text-blue-700">
              SELF-STUDY SQL TRAINING &amp; CERTIFICATION
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              Choose Your SQL Course Level
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Select a course module or jump straight to any lesson below. Every query executes
              locally in your browser against a pre-seeded bookshop database with zero backend
              storage.
            </p>
          </div>

          {totalCompleted > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-right tabular-nums shrink-0">
              <div className="text-xs font-medium text-slate-500">Session Progress</div>
              <div className="text-xl font-bold text-slate-900 mt-0.5">
                {totalCompleted} / {totalLessons} Lessons
              </div>
            </div>
          )}
        </div>

        {/* Course Level Cards with Full Lesson Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2">
          {COURSE_MODULES.map((mod) => {
            const modLessons = LESSONS.filter((l) => l.moduleId === mod.id);
            const modCompleted = modLessons.filter((l) =>
              completedLessonIds.includes(l.id)
            ).length;
            const isComplete = modCompleted === modLessons.length && modLessons.length > 0;

            return (
              <article
                key={mod.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-blue-700">
                        {mod.level} · {mod.subtitle}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500">
                        {isComplete && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        {modCompleted}/{modLessons.length}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 leading-snug">{mod.title}</h2>

                    <p className="text-sm text-slate-600 leading-relaxed">{mod.description}</p>
                  </div>

                  {/* All 6 Lessons Listed Under This Module */}
                  <div className="pt-3 border-t border-slate-200 space-y-1.5">
                    <div className="text-xs font-semibold text-slate-500">
                      Lessons in this module
                    </div>
                    <ul className="space-y-1">
                      {modLessons.map((lesson) => {
                        const done = completedLessonIds.includes(lesson.id);
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => onSelectCourseModule(mod.id, lesson.id)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 flex items-center gap-2.5 transition-colors cursor-pointer group"
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300 group-hover:text-blue-600 shrink-0" />
                              )}
                              <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                                {String(lesson.number).padStart(2, '0')}
                              </span>
                              <span className="text-sm text-slate-800 group-hover:text-blue-800 font-medium truncate">
                                {lesson.title}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCourseModule(mod.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <span>Start {mod.level} Course</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Secondary Actions: Certification Exam & Cheat Sheet */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Award className="w-4 h-4 text-blue-700" />
              <span>On-Device Assessment</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Ready for the Certification Exam?</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Test your skills without hints across Beginner, Intermediate, or Advanced SQL tracks
              and unlock a printable, downloadable Certificate of Completion.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onNavigateToExam}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Go to Certification Exam
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <FileCode2 className="w-4 h-4 text-blue-700" />
              <span>Quick Syntax Reference</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Tiered SQL Cheat Sheet</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Browse copy-ready SQL patterns for Beginner, Intermediate, and Advanced queries plus
              the 8-step SQL clause execution order.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onNavigateToCheatSheet}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              Open Cheat Sheet
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Zero-Storage UK GDPR
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
