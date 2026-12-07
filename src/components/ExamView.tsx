import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Info,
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
    subtitle: '5 Challenges · Pass 3/5 for Beginner Completion Record',
    description:
      'Covers SELECT column filtering, WHERE logic (IN & AND), LIKE pattern matching, ORDER BY & LIMIT, and GROUP BY with COUNT & SUM.',
    challengeCount: 5,
  },
  {
    track: 'Intermediate',
    title: 'Intermediate SQL Exam',
    subtitle: '5 Challenges · Pass 3/5 for Intermediate Completion Record',
    description:
      'Covers INNER JOIN & GROUP BY, LEFT JOIN with IS NULL, CASE WHEN conditional logic, scalar subqueries, and WITH Common Table Expressions.',
    challengeCount: 5,
  },
  {
    track: 'Advanced',
    title: 'Advanced SQL Exam',
    subtitle: '5 Challenges · Pass 3/5 for Advanced Completion Record',
    description:
      'Covers ROW_NUMBER window ranking, partitioned running totals, LAG period comparisons, correlated EXISTS, and multi-CTE analytical reports.',
    challengeCount: 5,
  },
  {
    track: 'full',
    title: 'Full Tiered Practice Exam',
    subtitle: '15 Challenges · All 3 Levels',
    description:
      'Assesses Beginner, Intermediate, and Advanced SQL sequentially and unlocks your highest informal completion certificate (up to the Complete SQL Certificate for passing all 3 tiers).',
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
  // PHASE 1: START SCREEN (SINGLE VERTICAL LIST OF EXAMS)
  // =========================================================================
  if (phase === 'start') {
    const selectedOption =
      EXAM_OPTIONS.find((opt) => opt.track === selectedTrack) ?? EXAM_OPTIONS[0];

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <section className="bg-white border border-stone-200 rounded-lg p-7 sm:p-10 space-y-7">
          <div className="space-y-2.5 pb-5 border-b border-stone-200">
            <div className="text-[13px] font-semibold text-blue-900">
              Client-Side SQL Practice Assessment · No Hints or Solutions
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
              SQL Path Assessment — Practice Exam
            </h1>
            <p className="text-base text-stone-600 leading-relaxed">
              Choose an exam track below to test your practical SQL skills directly against the
              Chapter &amp; Verse Books SQLite database in your browser.
            </p>
          </div>

          {/* Explicit Informal Completion Record Disclosure */}
          <div className="p-4 rounded-md bg-[#F5F2EB] border border-stone-300/80 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-900 shrink-0 mt-1" />
            <div className="text-sm text-stone-700 leading-relaxed">
              <span className="font-semibold text-stone-900">
                Informal Educational Record Only:
              </span>{' '}
              Any certificate generated upon passing is an informal educational completion record
              for self-study practice and is{' '}
              <span className="font-semibold text-stone-900">
                not a recognised qualification or credential
              </span>
              .
            </div>
          </div>

          {/* Single Vertical List of Exam Choices */}
          <div className="space-y-3" role="radiogroup" aria-label="Choose assessment exam">
            <div className="text-sm font-semibold text-stone-800">Select Your Exam</div>
            {EXAM_OPTIONS.map((option) => {
              const isSelected = option.track === selectedTrack;
              return (
                <button
                  key={option.track}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedTrack(option.track)}
                  className={`w-full text-left p-5 rounded-lg border transition-colors duration-150 cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-[#F5F2EB] border-blue-900 ring-1 ring-blue-900'
                      : 'bg-[#FBF9F5] border-stone-200 hover:bg-[#F5F2EB]/70'
                  }`}
                >
                  <span
                    className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-blue-900 bg-blue-900' : 'border-stone-400 bg-white'
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-base font-semibold text-stone-900">
                        {option.title}
                      </span>
                      <span className="text-[13px] font-medium text-blue-900">
                        {option.subtitle}
                      </span>
                    </div>
                    <p className="text-sm text-stone-600 leading-relaxed">{option.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Learner Name Input */}
          <div className="p-5 rounded-lg bg-[#FBF9F5] border border-stone-200 space-y-3">
            <label
              htmlFor="exam-learner-name"
              className="block text-[15px] font-semibold text-stone-900"
            >
              Learner Name (Optional — for your completion record)
            </label>
            <input
              id="exam-learner-name"
              type="text"
              value={learnerName}
              onChange={(e) => onLearnerNameChange(e.target.value)}
              placeholder="e.g. Alex Morgan"
              className="w-full max-w-md px-3.5 py-2.5 text-[15px] bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
            <div className="flex items-start gap-2 text-sm text-stone-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
              <span>
                Zero-Storage Privacy Notice: Your name, queries, and completion record remain
                strictly in temporary page memory and are never transmitted or saved to cookies,
                localStorage, or any server.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-sm text-stone-500">
              Automated grading verifies columns, row order, and cell values deterministically.
            </div>
            <button
              type="button"
              disabled={!engineReady}
              onClick={handleStartExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-blue-900 hover:bg-blue-950 disabled:opacity-50 transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>Start {selectedOption.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // PHASE 2: ACTIVE EXAM WORKSPACE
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
        <section className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-[13px] font-medium text-stone-500">
              Practice Assessment · No Hints or Expected Output Shown
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900">
              Challenge {activeIndex + 1} of {trackQuestions.length} — {activeQuestion.band}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-mono tabular-nums text-stone-600">
              {answeredCount} / {trackQuestions.length} edited
            </span>
            <button
              type="button"
              disabled={!engineReady || isGrading}
              onClick={handleSubmitExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer whitespace-nowrap"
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
            <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
              <div className="text-sm font-semibold text-stone-900">Challenge Navigator</div>
              <div className="space-y-3.5">
                {activeBands.map((section) => (
                  <div key={section.label} className="space-y-2">
                    <div className="text-[13px] text-stone-500 font-medium">{section.label}</div>
                    <div className="grid grid-cols-5 gap-2">
                      {section.items.map((item) => {
                        const isCurrent = item.index === activeIndex;
                        const edited = isQuestionModified(item.id, item.starter);
                        const hasRun = Boolean(results[item.id] && !results[item.id].error);

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveIndex(item.index)}
                            className={`py-2 rounded-md text-sm font-mono font-semibold tabular-nums border transition-colors duration-150 cursor-pointer ${
                              isCurrent
                                ? 'bg-stone-900 border-stone-900 text-white'
                                : hasRun || edited
                                ? 'bg-[#F5F2EB] border-blue-900/40 text-blue-950 hover:bg-stone-200'
                                : 'bg-[#FBF9F5] border-stone-200 text-stone-700 hover:bg-[#F5F2EB]'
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

          <div className="md:col-span-7 lg:col-span-8 space-y-6">
            <article className="bg-white border border-stone-200 rounded-lg p-6 sm:p-7 space-y-3">
              <div className="text-[13px] font-semibold text-blue-900">
                Challenge {activeIndex + 1} · {activeQuestion.band} · {activeQuestion.topic}
              </div>
              <p className="text-base sm:text-[17px] font-medium text-stone-900 leading-relaxed max-w-3xl">
                {activeQuestion.prompt}
              </p>
              <div className="pt-2 border-t border-stone-100 text-sm text-stone-600">
                <span className="font-semibold text-stone-800">Expected columns: </span>
                <span className="font-mono text-stone-900">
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
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-[#F5F2EB] disabled:opacity-40 transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Challenge</span>
              </button>

              {activeIndex < trackQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => Math.min(trackQuestions.length - 1, prev + 1))
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-stone-900 hover:bg-blue-900 transition-colors duration-150 cursor-pointer"
                >
                  <span>Next Challenge</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!engineReady || isGrading}
                  onClick={handleSubmitExam}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>{isGrading ? 'Grading…' : 'Finish & Grade Exam'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PHASE 3: RESULTS & INFORMAL COMPLETION RECORD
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
      <section className="no-print bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            {summary.awardedLevel ? (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <Award className="w-4 h-4" />
                <span>
                  {summary.examTrack === 'full' && summary.advancedPassed
                    ? 'Assessment Passed · Informal Complete SQL Completion Record Unlocked'
                    : `Assessment Passed · Informal ${summary.awardedLevel} SQL Completion Record Unlocked`}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
                <AlertCircle className="w-4 h-4" />
                <span>Keep Practising · Pass Threshold Not Yet Reached</span>
              </div>
            )}
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight">
              {summary.awardedLevel
                ? summary.examTrack === 'full' && summary.advancedPassed
                  ? 'Congratulations — Complete SQL Completion Certificate'
                  : `Congratulations — ${summary.awardedLevel} SQL Completion Certificate`
                : 'Exam Results & Study Recommendations'}
            </h1>
            <p className="text-[15px] text-stone-600 max-w-2xl leading-relaxed">
              {summary.awardedLevel
                ? 'Your informal educational completion record has been generated on-device below. It is not a recognised qualification or credential. You can update your name, print it, or download a PDF copy before closing this tab.'
                : 'You did not reach the 3/5 threshold for this exam. Review the recommended Self-Study module below and retake the exam anytime.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetakeExam}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-stone-800 bg-[#F5F2EB] hover:bg-stone-200 border border-stone-300/80 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Choose Another Exam / Retake</span>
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
              className={`p-5 rounded-lg border space-y-2 ${
                band.passed
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-[#FBF9F5] border-stone-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-stone-800">{band.name}</span>
                <span
                  className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${
                    band.passed ? 'text-emerald-800' : 'text-stone-600'
                  }`}
                >
                  {band.passed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Passed
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-stone-500" />
                      Not Passed
                    </>
                  )}
                </span>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-stone-900">
                {band.score} / 5
              </div>
              <div className="text-[13px] text-stone-500">{band.requirement}</div>
            </div>
          ))}
        </div>

        {/* Supportive Study Recommendation if any band was missed */}
        {recommendedModules.length > 0 && (
          <div className="p-5 rounded-lg bg-[#F5F2EB] border border-stone-300 space-y-3">
            <div className="text-base font-semibold text-stone-900">
              Recommended Self-Study Review
            </div>
            <p className="text-sm text-stone-700 leading-relaxed">
              Review the interactive Self-Study modules below and practise the exercises before
              retaking your exam:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {recommendedModules.map((mod) => (
                <button
                  key={mod.moduleId}
                  type="button"
                  onClick={() => onGoToCourseModule(mod.moduleId)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold text-stone-900 bg-white border border-stone-300 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <span>Review {mod.moduleLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Unlocked On-Device Informal Completion Record */}
      {summary.awardedLevel && (
        <CertificateCard
          summary={summary}
          recipientName={learnerName}
          onRecipientNameChange={onLearnerNameChange}
        />
      )}

      {/* Challenge-by-Challenge Verification Breakdown (hidden when printing certificate) */}
      <section className="no-print bg-white border border-stone-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-[#F5F2EB] border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-stone-900">
            Challenge-by-Challenge Verification
          </h2>
          <span className="text-sm font-mono tabular-nums text-stone-600">
            {summary.evaluations.filter((e) => e.passed).length} / {summary.evaluations.length}{' '}
            passed
          </span>
        </div>

        <div className="divide-y divide-stone-200/70">
          {summary.evaluations.map((ev) => (
            <div
              key={ev.questionId}
              className="px-6 py-4 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="text-[13px] text-stone-500 font-mono">
                  Challenge {ev.questionNumber} · {ev.band} · {ev.topic}
                </div>
                <div className="text-sm sm:text-[15px] text-stone-800">{ev.reason}</div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-semibold shrink-0 ${
                  ev.passed ? 'text-emerald-800' : 'text-rose-800'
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
