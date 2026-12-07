import { Cpu, Database, Lock, RefreshCw, ShieldCheck } from 'lucide-react';

export function PrivacyView() {
  const guarantees = [
    {
      icon: Database,
      title: 'Zero Browser Storage & Zero Cookies',
      body: 'SQL Path Assessment never writes to localStorage, sessionStorage, IndexedDB, or browser cookies. No tracking identifiers or session tokens are placed on your device.',
    },
    {
      icon: Cpu,
      title: '100% Client-Side SQLite WebAssembly',
      body: 'Every SQL query you write in the Self-Study Course or Practice Exam executes locally inside your browser using SQLite compiled to WebAssembly (sql.js). Your queries never leave your device.',
    },
    {
      icon: Lock,
      title: 'Zero Backend Database & Zero Accounts',
      body: 'There are no logins, passwords, or remote user databases. Optional learner names entered for your completion certificate remain strictly inside temporary page memory (React state).',
    },
    {
      icon: RefreshCw,
      title: 'Instant Ephemeral Reset',
      body: 'Refreshing or closing this browser tab immediately discards all lesson progress, exam queries, scores, and recipient names. Before every SQL run, the in-memory bookshop database resets cleanly for deterministic behaviour.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <section className="bg-white border border-stone-200 rounded-lg p-7 sm:p-10 space-y-6">
        <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-emerald-800">
          <ShieldCheck className="w-4 h-4" />
          <span>Zero-Storage UK GDPR Architecture</span>
        </div>

        <div className="space-y-2.5 pb-5 border-b border-stone-200">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight">
            Privacy &amp; Data Architecture
          </h1>
          <p className="text-base text-stone-600 leading-relaxed max-w-2xl">
            SQL Path Assessment is engineered from the ground up for privacy-by-design and UK
            GDPR simplicity: by collecting, transmitting, and persisting zero personal data on any
            server or browser storage mechanism, your learning remains entirely your own.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {guarantees.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 rounded-md bg-[#FBF9F5] border border-stone-200 space-y-2"
              >
                <div className="flex items-center gap-2 text-stone-900 font-semibold text-[15px]">
                  <Icon className="w-4 h-4 text-blue-900 shrink-0" />
                  <span>{item.title}</span>
                </div>
                <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="pt-5 border-t border-stone-200 space-y-2">
          <h2 className="font-serif text-lg font-semibold text-stone-900">
            What happens when you generate a Certificate?
          </h2>
          <p className="text-[15px] text-stone-600 leading-relaxed max-w-3xl">
            Your Certificate of Completion, on-device Certificate ID, and optional Recipient Name
            are rendered directly inside your browser DOM and generated locally as a PDF. Clicking
            Print or Download Certificate (PDF) produces a file locally on your computer without
            uploading your name or exam score to any third party. Each certificate is an informal
            educational completion record and is not a recognised qualification or credential.
          </p>
        </div>
      </section>
    </div>
  );
}
