import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { EXAM_QUESTIONS, gradeExamEvaluations } from '../data/exam';
import { executeSqlQuery, validateAgainstReference } from '../lib/sqlEngine';
import { ExamQuestionEvaluation, ExamSummary, ExamTrack, QueryResult } from '../types/sql';
import { CertificateCard } from './CertificateCard';
import { SchemaViewer } from './SchemaViewer';
import { SqlSandbox } from './SqlSandbox';

interface ExamViewProps {
  engineReady: boolean;
  learnerName: string;
  onLearnerNameChange: (name: string) => void;
  onGoToCourseModule: (moduleId: number) => void;
}

type ExamPhase = 'start' | 'active' | 'results';

interface ExamOption {
  track: ExamTrack;
  title: string;
  subtitle: string;
  description: string;
  challengeCount: number;
}

const EXAM_OPTIONS: ExamOption[] = [
  {
    track: 'Beginner',
    title: 'Beginner SQL Exam',
    subtitle: '5 Challenges · Pass 3/5 for Beginner SQL Certificate',
    description:
      'Covers SELECT column filtering, WHERE logic (IN & AND), LIKE pattern matching, ORDER BY & LIMIT, and GROUP BY with COUNT & SUM.',
    challengeCount: 5,
  },
  {
    track: 'Intermediate',
    title: 'Intermediate SQL Exam',
    subtitle: '5 Challenges · Pass 3/5 for Intermediate SQL Certificate',
    description:
      'Covers INNER JOIN & GROUP BY, LEFT JOIN with IS NULL, CASE WHEN conditional logic, scalar subqueries, and WITH Common Table Expressions.',
    challengeCount: 5,
  },
  {
    track: 'Advanced',
    title: 'Advanced SQL Exam',
    subtitle: '5 Challenges · Pass 3/5 for Advanced SQL Certificate',
    description:
      'Covers ROW_NUMBER window ranking, partitioned running totals, LAG period comparisons, correlated EXISTS, and multi-CTE analytical reports.',
    challengeCount: 5,
  },
  {
    track: 'full',
    title: 'Full Tiered Certification Exam',
    subtitle: '15 Challenges · All 3 Levels',
    description:
      'Assesses Beginner, Intermediate, and Advanced SQL sequentially and unlocks your highest earned Certificate (up to the Complete SQL Certificate for passing all 3 tiers).',
    challengeCount: 15,
  },
];

export function ExamView({
  engineReady,
  learnerName,
  onLearnerNameChange,
  onGoToCourseModule,
}: ExamViewProps) {
  const [phase, setPhase] = useState<ExamPhase>('start');
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>('Beginner');
  const [activeIndex, setActiveIndex] = useState(0);
  const [queries, setQueries] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, QueryResult>>({});
  const [isRunningQuery, setIsRunningQuery] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [summary, setSummary] = useState<ExamSummary | null>(null);

  const trackQuestions = useMemo(() => {
    if (selectedTrack === 'full') {
      return EXAM_QUESTIONS;
    }
    return EXAM_QUESTIONS.filter((q) => q.band === selectedTrack);
  }, [selectedTrack]);

  const activeQuestion = trackQuestions[activeIndex] ?? trackQuestions[0];
  const currentQuery = queries[activeQuestion.id] ?? activeQuestion.starterQuery;
  const currentResult = results[activeQuestion.id] ?? null;

  const isQuestionModified = (qId: string, starter: string) => {
    const val = queries[qId];
    return val !== undefined && val.trim() !== '' && val.trim() !== starter.trim();
  };

  const answeredCount = trackQuestions.filter((q) =>
    isQuestionModified(q.id, q.starterQuery)
  ).length;

  const handleStartExam = () => {
    setActiveIndex(0);
    setSummary(null);
    setPhase('active');
  };

  const handleRetakeExam = () => {
    setQueries({});
    setResults({});
    setSummary(null);
    setActiveIndex(0);
    setPhase('start');
  };

  const handleRunActiveQuery = async () => {
    if (!engineReady) return;
    setIsRunningQuery(true);
    try {
      const res = await executeSqlQuery(currentQuery);
      setResults((prev) => ({
        ...prev,
        [activeQuestion.id]: res,
      }));
    } finally {
      setIsRunningQuery(false);
    }
  };

  const handleResetActiveQuery = () => {
    setQueries((prev) => ({
      ...prev,
      [activeQuestion.id]: activeQuestion.starterQuery,
    }));
    setResults((prev) => {
      const next = { ...prev };
      delete next[activeQuestion.id];
      return next;
    });
  };

  const handleSubmitExam = async () => {
    if (!engineReady) return;
    setIsGrading(true);
    try {
      const evaluations: ExamQuestionEvaluation[] = [];
      for (let i = 0; i < trackQuestions.length; i += 1) {
        const question = trackQuestions[i];
        const userSql = queries[question.id] ?? question.starterQuery;
        const validation = await validateAgainstReference(userSql, question.solutionQuery);
        evaluations.push({
          questionId: question.id,
          questionNumber: i + 1,
          band: question.band,
          topic: question.topic,
          passed: validation.passed,
          reason: validation.reason,
          userQuery: userSql,
        });
      }
      const graded = gradeExamEvaluations(evaluations, learnerName, selectedTrack);
      setSummary(graded);
      setPhase('results');
    } finally {
      setIsGrading(false);
    }
  };

  // =========================================================================
  // PHASE 1: START SCREEN (SINGLE VERTICAL LIST OF EXAMS, NO Q1-Q5 LABELS)
  // =========================================================================
  if (phase === 'start') {
    const selectedOption =
      EXAM_OPTIONS.find((opt) => opt.track === selectedTrack) ?? EXAM_OPTIONS[0];

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-blue-700">
              Client-Side SQL Assessment · No Hints or Solutions
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              SQL Path Assessment — Certification Exam
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Choose an exam below to test your practical SQL skills directly against the Chapter
              &amp; Verse Books SQLite database in your browser.
            </p>
          </div>

          {/* Single Vertical List of Exam Choices */}
          <div className="space-y-3" role="radiogroup" aria-label="Choose certification exam">
            <div className="text-xs font-semibold text-slate-800">Select Your Exam</div>
            {EXAM_OPTIONS.map((option) => {
              const isSelected = option.track === selectedTrack;
              return (
                <button
                  key={option.track}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedTrack(option.track)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-blue-700 bg-blue-700' : 'border-slate-400 bg-white'
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{option.title}</span>
                      <span className="text-xs font-medium text-blue-700">{option.subtitle}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{option.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Learner Name Input */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <label
              htmlFor="exam-learner-name"
              className="block text-sm font-semibold text-slate-900"
            >
              Learner Name (Optional — for your Certificate)
            </label>
            <input
              id="exam-learner-name"
              type="text"
              value={learnerName}
              onChange={(e) => onLearnerNameChange(e.target.value)}
              placeholder="e.g. Alex Morgan"
              className="w-full max-w-md px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Zero-Storage Privacy Notice: Your name, queries, and Certificate are held strictly
                in temporary page memory and are never transmitted or saved to cookies,
                localStorage, or any server. You can also edit your name right before printing or
                downloading your Certificate.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-500">
              Automated grading verifies columns, row order, and cell values deterministically.
            </div>
            <button
              type="button"
              disabled={!engineReady}
              onClick={handleStartExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Start {selectedOption.title}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // PHASE 2: ACTIVE EXAM WORKSPACE (NO Q1-Q5 LABELS)
  // =========================================================================
  if (phase === 'active') {
    const activeBands: Array<{
      label: string;
      items: Array<{ index: number; id: string; starter: string }>;
    }> =
      selectedTrack === 'full'
        ? (['Beginner', 'Intermediate', 'Advanced'] as const).map((band) => ({
            label: `${band} Section`,
            items: trackQuestions
              .map((q, idx) => ({ q, idx }))
              .filter(({ q }) => q.band === band)
              .map(({ q, idx }) => ({ index: idx, id: q.id, starter: q.starterQuery })),
          }))
        : [
            {
              label: `${selectedTrack} Section`,
              items: trackQuestions.map((q, idx) => ({
                index: idx,
                id: q.id,
                starter: q.starterQuery,
              })),
            },
          ];

    return (
      <div className="space-y-6">
        {/* Top Exam Status & Submit Bar */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Certification Exam · No Hints or Expected Output Shown
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Challenge {activeIndex + 1} of {trackQuestions.length} — {activeQuestion.band}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {answeredCount} / {trackQuestions.length} edited
            </span>
            <button
              type="button"
              disabled={!engineReady || isGrading}
              onClick={handleSubmitExam}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              {isGrading
                ? `Grading ${trackQuestions.length} Challenges…`
                : 'Submit Exam for Grading'}
            </button>
          </div>
        </section>

        {/* Main 2-Column Exam Workbench */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <aside className="md:col-span-5 lg:col-span-4 space-y-6">
            {/* Challenge Navigator */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="text-xs font-semibold text-slate-800">Challenge Navigator</div>
              <div className="space-y-3">
                {activeBands.map((section) => (
                  <div key={section.label} className="space-y-1.5">
                    <div className="text-xs text-slate-500 font-medium">{section.label}</div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {section.items.map((item) => {
                        const isCurrent = item.index === activeIndex;
                        const edited = isQuestionModified(item.id, item.starter);
                        const hasRun = Boolean(results[item.id] && !results[item.id].error);

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveIndex(item.index)}
                            className={`py-2 rounded-lg text-xs font-mono font-semibold tabular-nums border transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-900 border-slate-900 text-white'
                                : hasRun || edited
                                ? 'bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {item.index + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <SchemaViewer activeTables={activeQuestion.activeTables} engineReady={engineReady} />
          </aside>

          <div className="md:col-span-7 lg:col-span-8 space-y-5">
            <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="text-xs font-medium text-blue-700">
                Challenge {activeIndex + 1} · {activeQuestion.band} · {activeQuestion.topic}
              </div>
              <p className="text-base font-medium text-slate-900 leading-relaxed">
                {activeQuestion.prompt}
              </p>
              <div className="pt-1 text-xs text-slate-600">
                <span className="font-semibold text-slate-700">Expected columns: </span>
                <span className="font-mono text-slate-800">
                  {activeQuestion.expectedColumns.join(', ')}
                </span>
              </div>
            </article>

            <SqlSandbox
              key={activeQuestion.id}
              query={currentQuery}
              onQueryChange={(val) =>
                setQueries((prev) => ({
                  ...prev,
                  [activeQuestion.id]: val,
                }))
              }
              onRun={handleRunActiveQuery}
              onReset={handleResetActiveQuery}
              isRunning={isRunningQuery}
              engineReady={engineReady}
              userResult={currentResult}
              showExpectedOutput={false}
              runLabel="Test Query Output"
            />

            <div className="flex items-center justify-between gap-4 pt-1">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Challenge
              </button>

              {activeIndex < trackQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => Math.min(trackQuestions.length - 1, prev + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Next Challenge
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!engineReady || isGrading}
                  onClick={handleSubmitExam}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  {isGrading ? 'Grading…' : 'Finish & Grade Exam'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PHASE 3: RESULTS & CERTIFICATE
  // =========================================================================
  if (!summary) {
    return null;
  }

  const allBandSummaries = [
    {
      band: 'Beginner' as const,
      name: 'Beginner Band',
      score: summary.beginnerScore,
      passed: summary.beginnerPassed,
      moduleId: 1,
      moduleLabel: 'Module 1: Beginner SQL Foundations',
      requirement: 'Requires 3/5',
    },
    {
      band: 'Intermediate' as const,
      name: 'Intermediate Band',
      score: summary.intermediateScore,
      passed: summary.intermediatePassed,
      moduleId: 2,
      moduleLabel: 'Module 2: Intermediate SQL Queries',
      requirement: summary.examTrack === 'full' ? 'Requires Beginner + 3/5' : 'Requires 3/5',
    },
    {
      band: 'Advanced' as const,
      name: 'Advanced Band',
      score: summary.advancedScore,
      passed: summary.advancedPassed,
      moduleId: 3,
      moduleLabel: 'Module 3: Advanced SQL Analytics',
      requirement: summary.examTrack === 'full' ? 'Requires Intermediate + 3/5' : 'Requires 3/5',
    },
  ];

  const visibleBandSummaries =
    summary.examTrack === 'full'
      ? allBandSummaries
      : allBandSummaries.filter((b) => b.band === summary.examTrack);

  const recommendedModules = visibleBandSummaries.filter((b) => !b.passed);

  return (
    <div className="space-y-8">
      {/* Results Summary Header (hidden when printing certificate) */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            {summary.awardedLevel ? (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Award className="w-4 h-4" />
                <span>
                  {summary.examTrack === 'full' && summary.advancedPassed
                    ? 'Assessment Passed · Complete SQL Certificate Unlocked (All 3 Tiers)'
                    : `Assessment Passed · ${summary.awardedLevel} SQL Certificate Unlocked`}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800">
                <AlertCircle className="w-4 h-4" />
                <span>Keep Practising · Pass Threshold Not Yet Reached</span>
              </div>
            )}
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {summary.awardedLevel
                ? summary.examTrack === 'full' && summary.advancedPassed
                  ? 'Congratulations — You Earned the Complete SQL Certificate'
                  : `Congratulations — You Earned the ${summary.awardedLevel} SQL Certificate`
                : 'Exam Results & Study Recommendations'}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {summary.awardedLevel
                ? 'Your Certificate has been generated on-device below. You can update your name, print it, or download a PDF copy before closing this tab.'
                : 'You did not reach the 3/5 threshold for this exam. Review the recommended Self-Study module below and retake the exam anytime.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetakeExam}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Choose Another Exam / Retake
          </button>
        </div>

        {/* Band Score Breakdown */}
        <div
          className={`grid gap-4 ${
            visibleBandSummaries.length === 1 ? 'grid-cols-1 max-w-md' : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {visibleBandSummaries.map((band) => (
            <div
              key={band.name}
              className={`p-4 rounded-xl border space-y-2 ${
                band.passed
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">{band.name}</span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    band.passed ? 'text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  {band.passed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Passed
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-slate-500" />
                      Not Passed
                    </>
                  )}
                </span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {band.score} / 5
              </div>
              <div className="text-xs text-slate-500">{band.requirement}</div>
            </div>
          ))}
        </div>

        {/* Supportive Study Recommendation if any band was missed */}
        {recommendedModules.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="text-sm font-semibold text-amber-950">
              Recommended Self-Study Review
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              Review the interactive Self-Study modules below and practise the exercises before
              retaking your exam:
            </p>
            <div className="flex flex-wrap gap-2">
              {recommendedModules.map((mod) => (
                <button
                  key={mod.moduleId}
                  type="button"
                  onClick={() => onGoToCourseModule(mod.moduleId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  Review {mod.moduleLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Unlocked On-Device Certificate */}
      {summary.awardedLevel && (
        <CertificateCard
          summary={summary}
          recipientName={learnerName}
          onRecipientNameChange={onLearnerNameChange}
        />
      )}

      {/* Challenge-by-Challenge Verification Breakdown (hidden when printing certificate) */}
      <section className="no-print bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Challenge-by-Challenge Verification
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {summary.evaluations.filter((e) => e.passed).length} / {summary.evaluations.length}{' '}
            passed
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {summary.evaluations.map((ev) => (
            <div
              key={ev.questionId}
              className="px-5 py-3.5 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="text-xs text-slate-500 font-mono">
                  Challenge {ev.questionNumber} · {ev.band} · {ev.topic}
                </div>
                <div className="text-xs sm:text-sm text-slate-700">{ev.reason}</div>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                  ev.passed ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {ev.passed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Passed
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    Incorrect
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
