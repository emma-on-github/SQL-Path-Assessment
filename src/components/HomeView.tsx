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
    <div className="space-y-12">
      {/* Editorial Hero & Curriculum Index */}
      <section className="space-y-8">
        <div className="bg-white border border-stone-200 rounded-lg p-7 sm:p-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-stone-200">
            <div className="space-y-3 max-w-3xl">
              <div className="text-[13px] font-semibold tracking-wide text-blue-900">
                Self-Study SQL Curriculum &amp; Practice Studio
              </div>
              <h1
                className="font-serif font-semibold text-stone-900 tracking-tight leading-[1.12] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)' }}
              >
                Master SQL from first query to analytical reports.
              </h1>
              <p className="text-base sm:text-[17px] text-stone-600 leading-relaxed max-w-2xl">
                Select a course level or jump directly to any lesson below. Every query executes
                locally inside your browser against a pre-seeded bookshop database with zero
                backend storage.
              </p>
            </div>

            {totalCompleted > 0 && (
              <div className="px-5 py-3.5 rounded-lg bg-[#F5F2EB] border border-stone-200 text-right tabular-nums shrink-0">
                <div className="text-[13px] font-medium text-stone-500">Session Progress</div>
                <div className="font-serif text-2xl font-semibold text-stone-900 mt-0.5">
                  {totalCompleted} / {totalLessons} Lessons
                </div>
              </div>
            )}
          </div>

          {/* 3-Tier Editorial Module Catalogue */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {COURSE_MODULES.map((mod) => {
              const modLessons = LESSONS.filter((l) => l.moduleId === mod.id);
              const modCompleted = modLessons.filter((l) =>
                completedLessonIds.includes(l.id)
              ).length;
              const isComplete = modCompleted === modLessons.length && modLessons.length > 0;

              return (
                <article
                  key={mod.id}
                  className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-6 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="font-semibold text-blue-900">
                          {mod.level} · {mod.subtitle}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-stone-500">
                          {isComplete && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                          {modCompleted}/{modLessons.length}
                        </span>
                      </div>

                      <h2 className="font-serif text-xl font-semibold text-stone-900 leading-snug">
                        {mod.title}
                      </h2>

                      <p className="text-[15px] text-stone-600 leading-relaxed">
                        {mod.description}
                      </p>
                    </div>

                    {/* All 6 Lessons Listed Under This Module */}
                    <div className="pt-4 border-t border-stone-200 space-y-2">
                      <div className="text-[13px] font-semibold text-stone-500">
                        Lessons in this module
                      </div>
                      <ul className="divide-y divide-stone-200/60">
                        {modLessons.map((lesson) => {
                          const done = completedLessonIds.includes(lesson.id);
                          return (
                            <li key={lesson.id}>
                              <button
                                type="button"
                                onClick={() => onSelectCourseModule(mod.id, lesson.id)}
                                className="w-full text-left py-2 px-2 -mx-2 rounded-md hover:bg-white flex items-center gap-3 transition-colors duration-150 cursor-pointer group focus-visible:outline-2 focus-visible:outline-blue-900"
                              >
                                {done ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-stone-300 group-hover:text-blue-900 shrink-0" />
                                )}
                                <span className="text-[13px] font-mono text-stone-400 tabular-nums shrink-0">
                                  {String(lesson.number).padStart(2, '0')}
                                </span>
                                <span className="text-[15px] text-stone-800 group-hover:text-blue-900 font-medium truncate">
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
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-stone-900 hover:bg-blue-900 transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span>Start {mod.level} Course</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Secondary Studio Actions: Practice Exam & Reference */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-stone-600">
              <Award className="w-4 h-4 text-blue-900 shrink-0" />
              <span>On-Device Practice Assessment</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Ready to test your SQL skills?
            </h2>
            <p className="text-[15px] text-stone-600 leading-relaxed">
              Complete Beginner, Intermediate, Advanced, or Full Tiered challenges without hints
              and download a PDF completion record generated locally on your device.
            </p>
            <p className="text-sm text-stone-500 leading-relaxed pt-1">
              Note: Certificates issued are informal educational completion records for personal
              self-study and are not a recognised qualification or credential.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onNavigateToExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-blue-900 hover:bg-blue-950 transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>Go to Practice Exam</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-stone-600">
              <FileCode2 className="w-4 h-4 text-blue-900 shrink-0" />
              <span>Quick Syntax Reference</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Tiered SQL Cheat Sheet
            </h2>
            <p className="text-[15px] text-stone-600 leading-relaxed">
              Browse copy-ready SQL patterns across Beginner, Intermediate, and Advanced modules
              alongside the 8-step logical SQL clause execution order.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onNavigateToCheatSheet}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-stone-800 bg-[#F5F2EB] hover:bg-stone-200 border border-stone-300/80 transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>Open Cheat Sheet</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              Zero-Storage UK GDPR
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
