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
    'Demonstrated foundational self-study proficiency in relational querying, covering column projection, compound WHERE filtering, pattern matching with LIKE, deterministic sorting with ORDER BY & LIMIT, and summary aggregations using GROUP BY.',
  Intermediate:
    'Demonstrated intermediate self-study proficiency in multi-table relational querying, including INNER JOIN and LEFT JOIN anti-join patterns, conditional branching with CASE WHEN, scalar subqueries, and Common Table Expressions (WITH / CTEs).',
  Advanced:
    'Demonstrated advanced analytical SQL self-study proficiency across window ranking functions (ROW_NUMBER), partitioned running totals, period-over-period comparisons (LAG), correlated EXISTS subqueries, and multi-CTE analytical reporting.',
};

const FULL_CURRICULUM_LINE_1 =
  'SELECT, WHERE, LIKE, ORDER BY & GROUP BY · Multi-Table JOINs, CASE WHEN & Subqueries';
const FULL_CURRICULUM_LINE_2 =
  'WITH CTEs, Window Functions (ROW_NUMBER & LAG) & Multi-CTE Analytical Pipelines';

const INFORMAL_NOTICE =
  'Informal Educational Completion Record — Not a Recognised Qualification or Credential';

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

    // Warm archival paper background
    doc.setFillColor(251, 249, 245);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Outer charcoal frame
    doc.setDrawColor(28, 25, 23);
    doc.setLineWidth(4);
    doc.rect(26, 26, pageWidth - 52, pageHeight - 52);

    // Inner hairline border
    doc.setDrawColor(214, 211, 209);
    doc.setLineWidth(1);
    doc.rect(36, 36, pageWidth - 72, pageHeight - 72);

    // Top deep lapis accent bar
    doc.setFillColor(30, 58, 138);
    doc.rect(36, 36, pageWidth - 72, 6, 'F');

    // Brand kicker
    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(
      isCompleteFullTier
        ? 'SQL PATH ASSESSMENT · ALL 3 TIERS COMPLETE'
        : 'SQL PATH ASSESSMENT · SELF-STUDY PRACTICE STUDIO',
      centerX,
      78,
      { align: 'center' }
    );

    // Main title
    doc.setTextColor(28, 25, 23);
    doc.setFont('times', 'bold');
    doc.setFontSize(34);
    doc.text('Certificate of Completion', centerX, 124, { align: 'center' });

    // Awarded level subtitle
    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15.5);
    doc.text(awardedTitle, centerX, 156, { align: 'center' });

    // Informal disclaimer directly beneath subtitle
    doc.setTextColor(100, 95, 90);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(INFORMAL_NOTICE, centerX, 178, { align: 'center' });

    // Awarded to label
    doc.setTextColor(87, 83, 78);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('This certificate is awarded to', centerX, 214, { align: 'center' });

    // Recipient name
    doc.setTextColor(28, 25, 23);
    doc.setFont('times', 'bold');
    doc.setFontSize(28);
    doc.text(displayRecipient, centerX, 250, { align: 'center' });

    // Divider line under name
    doc.setDrawColor(214, 211, 209);
    doc.setLineWidth(1);
    doc.line(230, 266, pageWidth - 230, 266);

    if (isCompleteFullTier) {
      doc.setTextColor(68, 64, 60);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11.5);
      doc.text(
        'for successfully completing all three tiers of the SQL Path Assessment self-study practice challenges across:',
        centerX,
        298,
        { align: 'center' }
      );

      // Summary box
      doc.setFillColor(245, 242, 235);
      doc.setDrawColor(214, 211, 209);
      doc.setLineWidth(1);
      doc.roundedRect(90, 316, pageWidth - 180, 54, 4, 4, 'FD');

      doc.setTextColor(28, 25, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(FULL_CURRICULUM_LINE_1, centerX, 339, { align: 'center' });
      doc.text(FULL_CURRICULUM_LINE_2, centerX, 358, { align: 'center' });
    } else {
      doc.setTextColor(68, 64, 60);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11.5);
      const wrappedLines = doc.splitTextToSize(competencyText, pageWidth - 180) as string[];
      doc.text(wrappedLines, centerX, 302, { align: 'center', lineHeightFactor: 1.45 });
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

    doc.setTextColor(28, 25, 23);
    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.text(scoreLine, centerX, 404, { align: 'center' });

    // Metadata divider
    doc.setDrawColor(214, 211, 209);
    doc.setLineWidth(1);
    doc.line(86, 434, pageWidth - 86, 434);

    // Metadata labels (Author left, Date middle, ID right)
    doc.setTextColor(120, 113, 108);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Curriculum Author', 86, 458, { align: 'left' });
    doc.text('Completion Date', centerX, 458, { align: 'center' });
    doc.text('Certificate ID', pageWidth - 86, 458, { align: 'right' });

    // Metadata values
    doc.setTextColor(28, 25, 23);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Emma Hicks · SQL Path Assessment', 86, 478, { align: 'left' });
    doc.text(summary.completedAt, centerX, 478, { align: 'center' });

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.text(summary.certificateId, pageWidth - 86, 478, { align: 'right' });

    // Footer compliance & informal record statement
    doc.setTextColor(87, 83, 78);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(
      'This certificate is an informal educational completion record and is not a recognised qualification or credential.',
      centerX,
      518,
      { align: 'center' }
    );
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
      <div className="no-print bg-white border border-stone-200 rounded-lg p-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1 min-w-[240px]">
          <label
            htmlFor="certificate-recipient-name"
            className="block text-sm font-semibold text-stone-800 mb-1.5"
          >
            Recipient Name on Completion Record (stored in temporary page memory only)
          </label>
          <input
            id="certificate-recipient-name"
            type="text"
            value={recipientName}
            onChange={(e) => onRecipientNameChange(e.target.value)}
            placeholder="Enter your full name for the certificate"
            className="w-full px-3.5 py-2.5 text-[15px] bg-[#FBF9F5] border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-stone-800 bg-[#F5F2EB] hover:bg-stone-200 border border-stone-300/80 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print Certificate</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-blue-900 hover:bg-blue-950 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download Certificate (PDF)</span>
          </button>
        </div>
      </div>

      {/* Rendered Printable Certificate (Editorial Studio Archival Paper Style) */}
      <article className="print-only-certificate bg-[#FBF9F5] border-4 border-stone-900 rounded-lg p-3 sm:p-4">
        <div className="border border-stone-300 rounded-md overflow-hidden bg-[#FBF9F5]">
          <div className="h-2 bg-blue-900 w-full" />
          <div className="px-6 py-10 sm:px-14 sm:py-12 text-center space-y-6">
            <div className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-wide text-blue-900">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                {isCompleteFullTier
                  ? 'SQL Path Assessment · All 3 Tiers Complete'
                  : 'SQL Path Assessment · Self-Study Practice Studio'}
              </span>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 tracking-tight">
                Certificate of Completion
              </h2>
              <p className="text-lg sm:text-xl font-semibold text-blue-900">{awardedTitle}</p>
              <p className="text-sm font-medium text-stone-600">
                {INFORMAL_NOTICE}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-sm text-stone-600">This certificate is awarded to</p>
              <div className="font-serif text-2xl sm:text-4xl font-semibold text-stone-900 pb-3 border-b border-stone-300 max-w-xl mx-auto">
                {displayRecipient}
              </div>
            </div>

            {isCompleteFullTier ? (
              <div className="space-y-3.5 max-w-3xl mx-auto">
                <p className="text-[15px] sm:text-base text-stone-700 leading-relaxed">
                  for successfully completing all three tiers of the SQL Path Assessment self-study
                  practice challenges across:
                </p>
                <div className="px-6 py-4 rounded-md bg-[#F5F2EB] border border-stone-300 text-sm font-medium text-stone-900 space-y-1.5 leading-relaxed">
                  <div>{FULL_CURRICULUM_LINE_1}</div>
                  <div>{FULL_CURRICULUM_LINE_2}</div>
                </div>
              </div>
            ) : (
              <p className="text-[15px] sm:text-base text-stone-700 max-w-2xl mx-auto leading-relaxed">
                {competencyText}
              </p>
            )}

            <div className="text-sm font-mono tabular-nums text-stone-800 font-medium">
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

            <div className="pt-6 border-t border-stone-300 grid grid-cols-1 sm:grid-cols-3 gap-5 text-left max-w-3xl mx-auto">
              <div className="sm:text-left">
                <div className="text-[13px] text-stone-500">Curriculum Author</div>
                <div className="text-sm sm:text-[15px] font-semibold text-stone-900 mt-0.5">
                  Emma Hicks · SQL Path Assessment
                </div>
              </div>
              <div className="sm:text-center">
                <div className="text-[13px] text-stone-500">Completion Date</div>
                <div className="text-sm sm:text-[15px] font-semibold text-stone-900 mt-0.5 tabular-nums">
                  {summary.completedAt}
                </div>
              </div>
              <div className="sm:text-right">
                <div className="text-[13px] text-stone-500">Certificate ID</div>
                <div className="text-sm sm:text-[15px] font-mono font-semibold text-stone-900 mt-0.5 tabular-nums">
                  {summary.certificateId}
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-stone-200/80 max-w-3xl mx-auto text-[13px] text-stone-500">
              <p className="font-medium text-stone-600">
                This certificate is an informal educational completion record and is not a
                recognised qualification or credential.
              </p>
              <p>Verified Client-Side Execution · Zero-Storage UK GDPR Compliant</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
