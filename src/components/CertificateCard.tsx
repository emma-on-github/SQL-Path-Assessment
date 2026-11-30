import { jsPDF } from 'jspdf';
import { Award, Download, Printer } from 'lucide-react';
import { ExamSummary, SkillLevel } from '../types/sql';

interface CertificateCardProps {
  summary: ExamSummary;
  recipientName: string;
  onRecipientNameChange: (name: string) => void;
}

const COMPETENCY_SUMMARIES: Record<SkillLevel, string> = {
  Beginner:
    'Demonstrated foundational proficiency in relational querying, covering column projection, compound WHERE filtering, pattern matching with LIKE, deterministic sorting with ORDER BY & LIMIT, and summary aggregations using GROUP BY.',
  Intermediate:
    'Demonstrated intermediate proficiency in multi-table relational querying, including INNER JOIN and LEFT JOIN anti-join patterns, conditional branching with CASE WHEN, scalar subqueries, and Common Table Expressions (WITH / CTEs).',
  Advanced:
    'Demonstrated advanced analytical SQL mastery across window ranking functions (ROW_NUMBER & DENSE_RANK), partitioned running totals, period-over-period comparisons (LAG & LEAD), correlated EXISTS subqueries, and multi-CTE analytical reporting.',
};

const FULL_CURRICULUM_LINE_1 =
  'SELECT, WHERE, LIKE, ORDER BY & GROUP BY · Multi-Table JOINs, CASE WHEN & Subqueries';
const FULL_CURRICULUM_LINE_2 =
  'WITH CTEs, Window Functions (ROW_NUMBER, DENSE_RANK, LAG/LEAD) & Analytical Pipelines';

export function CertificateCard({
  summary,
  recipientName,
  onRecipientNameChange,
}: CertificateCardProps) {
  if (!summary.awardedLevel) {
    return null;
  }

  const level = summary.awardedLevel;
  const isCompleteFullTier = summary.examTrack === 'full' && summary.advancedPassed;
  const displayRecipient = recipientName.trim() || 'Independent SQL Learner';
  const competencyText = COMPETENCY_SUMMARIES[level];
  const awardedTitle = isCompleteFullTier
    ? 'SQL Path Assessment — Complete SQL Certificate'
    : `SQL Path Assessment — ${level} SQL Certificate`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const centerX = pageWidth / 2;

    // White background
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Outer slate frame
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(4.5);
    doc.rect(26, 26, pageWidth - 52, pageHeight - 52);

    // Inner hairline border
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(1);
    doc.rect(36, 36, pageWidth - 72, pageHeight - 72);

    // Top blue accent bar
    doc.setFillColor(29, 78, 216);
    doc.rect(36, 36, pageWidth - 72, 6, 'F');

    // Brand kicker
    doc.setTextColor(29, 78, 216);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(
      isCompleteFullTier
        ? 'SQL PATH ASSESSMENT · ALL 3 TIERS COMPLETE'
        : 'SQL PATH ASSESSMENT · CLIENT-SIDE SQLITE',
      centerX,
      86,
      { align: 'center' }
    );

    // Main title
    doc.setTextColor(15, 23, 42);
    doc.setFont('times', 'bold');
    doc.setFontSize(34);
    doc.text('Certificate of Completion', centerX, 134, { align: 'center' });

    // Awarded level subtitle
    doc.setTextColor(30, 64, 175);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(awardedTitle, centerX, 168, { align: 'center' });

    // Awarded to label
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('This certificate is awarded to', centerX, 212, { align: 'center' });

    // Recipient name
    doc.setTextColor(15, 23, 42);
    doc.setFont('times', 'bold');
    doc.setFontSize(28);
    doc.text(displayRecipient, centerX, 250, { align: 'center' });

    // Divider line under name
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(1);
    doc.line(230, 266, pageWidth - 230, 266);

    if (isCompleteFullTier) {
      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11.5);
      doc.text(
        'for successfully completing all three tiers of the SQL Path Assessment, demonstrating full-curriculum mastery across:',
        centerX,
        302,
        { align: 'center' }
      );

      // Summary box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(1);
      doc.roundedRect(90, 320, pageWidth - 180, 56, 6, 6, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(FULL_CURRICULUM_LINE_1, centerX, 343, { align: 'center' });
      doc.text(FULL_CURRICULUM_LINE_2, centerX, 362, { align: 'center' });
    } else {
      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11.5);
      const wrappedLines = doc.splitTextToSize(competencyText, pageWidth - 180) as string[];
      doc.text(wrappedLines, centerX, 306, { align: 'center', lineHeightFactor: 1.45 });
    }

    // Score summary line
    const scoreLine =
      summary.examTrack === 'full'
        ? `Assessment Scores - Beginner: ${summary.beginnerScore}/5 · Intermediate: ${summary.intermediateScore}/5 · Advanced: ${summary.advancedScore}/5`
        : `${summary.examTrack} Assessment Score - ${
            summary.examTrack === 'Beginner'
              ? summary.beginnerScore
              : summary.examTrack === 'Intermediate'
              ? summary.intermediateScore
              : summary.advancedScore
          } / 5`;

    doc.setTextColor(15, 23, 42);
    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.text(scoreLine, centerX, 412, { align: 'center' });

    // Metadata divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(86, 444, pageWidth - 86, 444);

    // Metadata labels
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Curriculum Author', 86, 470, { align: 'left' });
    doc.text('Completion Date', centerX, 470, { align: 'center' });
    doc.text('Certificate ID', pageWidth - 86, 470, { align: 'right' });

    // Metadata values
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Emma Hicks · SQL Path Assessment', 86, 490, { align: 'left' });
    doc.text(summary.completedAt, centerX, 490, { align: 'center' });

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.text(summary.certificateId, pageWidth - 86, 490, { align: 'right' });

    // Footer compliance line
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      'Verified Client-Side Execution · Zero-Storage UK GDPR Compliant',
      centerX,
      534,
      { align: 'center' }
    );

    const fileLabel = isCompleteFullTier ? 'Complete' : level;
    doc.save(`SQL-Path-Assessment-${fileLabel}-Certificate-${summary.certificateId}.pdf`);
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar (hidden when printing) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1 min-w-[240px]">
          <label
            htmlFor="certificate-recipient-name"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Recipient Name on Certificate (stored in temporary page memory only)
          </label>
          <input
            id="certificate-recipient-name"
            type="text"
            value={recipientName}
            onChange={(e) => onRecipientNameChange(e.target.value)}
            placeholder="Enter your full name for the certificate"
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print Certificate
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download Certificate (PDF)
          </button>
        </div>
      </div>

      {/* Rendered Printable Certificate */}
      <article className="print-only-certificate bg-white border-4 border-slate-900 rounded-2xl p-3 sm:p-4">
        <div className="border border-slate-300 rounded-xl overflow-hidden">
          <div className="h-2 bg-blue-700 w-full" />
          <div className="px-6 py-10 sm:px-12 sm:py-12 text-center space-y-6">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-blue-700">
              <Award className="w-4 h-4" />
              <span>
                {isCompleteFullTier
                  ? 'SQL Path Assessment · All 3 Tiers Complete'
                  : 'SQL Path Assessment · Client-Side SQLite WebAssembly'}
              </span>
            </div>

            <div className="space-y-2">
              <h2
                className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Certificate of Completion
              </h2>
              <p className="text-base sm:text-xl font-semibold text-blue-800">{awardedTitle}</p>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-xs sm:text-sm text-slate-500">
                This certificate is awarded to
              </p>
              <div
                className="text-2xl sm:text-4xl font-bold text-slate-900 pb-3 border-b border-slate-200 max-w-xl mx-auto"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {displayRecipient}
              </div>
            </div>

            {isCompleteFullTier ? (
              <div className="space-y-3 max-w-3xl mx-auto">
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  for successfully completing all three tiers of the SQL Path Assessment,
                  demonstrating full-curriculum mastery across:
                </p>
                <div className="px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 space-y-1.5 leading-relaxed">
                  <div>{FULL_CURRICULUM_LINE_1}</div>
                  <div>{FULL_CURRICULUM_LINE_2}</div>
                </div>
              </div>
            ) : (
              <p className="text-sm sm:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
                {competencyText}
              </p>
            )}

            <div className="text-xs font-mono tabular-nums text-slate-700">
              {summary.examTrack === 'full' ? (
                <>
                  Assessment Scores — Beginner: {summary.beginnerScore}/5 · Intermediate:{' '}
                  {summary.intermediateScore}/5 · Advanced: {summary.advancedScore}/5
                </>
              ) : (
                <>
                  {summary.examTrack} Assessment Score —{' '}
                  {summary.examTrack === 'Beginner'
                    ? summary.beginnerScore
                    : summary.examTrack === 'Intermediate'
                    ? summary.intermediateScore
                    : summary.advancedScore}{' '}
                  / 5
                </>
              )}
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-3xl mx-auto">
              <div className="sm:text-left">
                <div className="text-xs text-slate-500">Curriculum Author</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  Emma Hicks · SQL Path Assessment
                </div>
              </div>
              <div className="sm:text-center">
                <div className="text-xs text-slate-500">Completion Date</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  {summary.completedAt}
                </div>
              </div>
              <div className="sm:text-right">
                <div className="text-xs text-slate-500">Certificate ID</div>
                <div className="text-sm font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {summary.certificateId}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 pt-2">
              Verified Client-Side Execution · Zero-Storage UK GDPR Compliant
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
