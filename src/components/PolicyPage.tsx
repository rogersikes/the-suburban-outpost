import React from 'react';
import { ArrowLeft, ShieldCheck, Mail, BookOpen, Calculator } from 'lucide-react';

export type PolicySlug = 'about' | 'editorial' | 'affiliate' | 'privacy' | 'contact' | 'terms';

export const POLICY_META: Record<PolicySlug, { title: string; description: string }> = {
  about: {
    title: 'About The Suburban Outpost | Engineering Residential Autonomy',
    description: 'The Suburban Outpost publishes field-tested engineering blueprints, low-noise battery storage guides, and rainwater harvesting designs for suburban lots.'
  },
  editorial: {
    title: 'Editorial Policy & Field Testing Standards | The Suburban Outpost',
    description: 'Our rigorous editorial methodology: hands-on hardware load testing, decibel level verification, zero pay-for-play guarantee, and corrections transparency.'
  },
  affiliate: {
    title: 'Affiliate Disclosure & Monetization Transparency | The Suburban Outpost',
    description: 'Full FTC compliance disclosure regarding our participation in the Amazon Services LLC Associates Program and Google AdSense network.'
  },
  privacy: {
    title: 'Privacy Policy & Cookie Disclosures | The Suburban Outpost',
    description: 'Comprehensive privacy policy, including Google AdSense advertising cookies, DART cookie opt-outs, GDPR, and CCPA consumer rights disclosures.'
  },
  contact: {
    title: 'Contact Our Field Engineering & Editorial Team | The Suburban Outpost',
    description: 'Get in touch with The Suburban Outpost editorial staff for technical inquiries, schematics corrections, and compliance requests.'
  },
  terms: {
    title: 'Terms of Service & Engineering Disclaimers | The Suburban Outpost',
    description: 'Critical safety disclaimers regarding high-voltage electrical circuits, combustible wood heat, plumbing codes, and educational terms of use.'
  }
};

interface PolicyPageProps {
  page: PolicySlug;
  onNavigateHome: () => void;
  onNavigateCalculators: () => void;
  onNavigatePolicy: (slug: PolicySlug) => void;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({
  page,
  onNavigateHome,
  onNavigateCalculators,
  onNavigatePolicy
}) => {
  const siblingLinks: Array<{ slug: PolicySlug; label: string }> = [
    { slug: 'about', label: 'About' },
    { slug: 'editorial', label: 'Editorial Standards' },
    { slug: 'affiliate', label: 'Affiliate Disclosure' },
    { slug: 'privacy', label: 'Privacy Policy' },
    { slug: 'terms', label: 'Terms & Disclaimers' },
    { slug: 'contact', label: 'Contact Us' }
  ];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm font-mono text-amber-400 hover:text-amber-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Field Guide Library</span>
          </a>

          <a
            href="/calculators"
            onClick={(e) => {
              e.preventDefault();
              onNavigateCalculators();
            }}
            className="inline-flex items-center space-x-1.5 text-xs font-mono text-stone-300 hover:text-amber-400 transition-colors"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-400" />
            <span>Interactive Sizing Calculators</span>
          </a>
        </div>

        <article className="bg-stone-900/60 border border-stone-800 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xl">
          {page === 'about' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-amber-500 uppercase tracking-wider mb-2">
                  About This Publication
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  About The Suburban Outpost
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  Quiet, code-aware residential self-reliance guides for suburban lots, subdivisions, and urban fringe homes.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Our Core Mission</h2>
                <p>
                  Most off-grid guides assume you own 40 acres of unrestricted timberland where noise limits, setback lines, HOA covenants, and municipal building inspectors do not exist. <strong className="text-stone-100">The Suburban Outpost</strong> focuses on the real-world constraints facing homeowners in modern subdivisions and urban fringe neighborhoods.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Four Practical Guiding Principles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                  <div className="p-5 rounded-xl border border-stone-800 bg-stone-950/70">
                    <h3 className="font-bold text-amber-400 text-base mb-2">1. Density-Appropriate Sizing</h3>
                    <p className="text-stone-400 text-sm">
                      Every sizing guide accounts for compact lot lines, attached garages, and neighbor proximity.
                    </p>
                  </div>
                  <div className="p-5 rounded-xl border border-stone-800 bg-stone-950/70">
                    <h3 className="font-bold text-amber-400 text-base mb-2">2. Low-Noise &amp; Visual Discretion</h3>
                    <p className="text-stone-400 text-sm">
                      We emphasize quiet LiFePO4 battery backup, acoustic baffling, and below-fence rainwater catchment that fits neighborhood aesthetics.
                    </p>
                  </div>
                  <div className="p-5 rounded-xl border border-stone-800 bg-stone-950/70">
                    <h3 className="font-bold text-amber-400 text-base mb-2">3. Code &amp; Safety Awareness</h3>
                    <p className="text-stone-400 text-sm">
                      Guides reference NEC Article 702 transfer switches, EPA Step-2 clean-burn stoves, and IRC clearances so homeowners know what to verify with licensed contractors and local inspectors.
                    </p>
                  </div>
                  <div className="p-5 rounded-xl border border-stone-800 bg-stone-950/70">
                    <h3 className="font-bold text-amber-400 text-base mb-2">4. Verifiable Math Over Hype</h3>
                    <p className="text-stone-400 text-sm">
                      No survivalist scare tactics or miracle energy gimmicks. Every guide focuses on realistic watt-hours, gallons, BTUs, and trade-offs.
                    </p>
                  </div>
                </div>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Founder &amp; Editor</h2>
                <div className="p-6 rounded-2xl border border-stone-800 bg-stone-950/80 my-4">
                  <div className="flex items-center space-x-4 mb-4">
                    <img
                      src="/avatars/roger-sikes.svg"
                      alt="Roger Sikes"
                      className="w-14 h-14 rounded-full border-2 border-amber-500/40 bg-stone-900 shrink-0"
                    />
                    <div>
                      <div className="font-serif font-bold text-xl text-stone-100">Roger Sikes</div>
                      <div className="text-xs font-mono text-amber-400">Founder &amp; Lead Editor</div>
                    </div>
                  </div>
                  <p className="text-sm text-stone-300 leading-relaxed">
                    Roger Sikes founded The Suburban Outpost to research and document practical residential backup power, rainwater catchment, and emergency heating systems for suburban homes. All articles and calculators are provided for educational reference; consult licensed local tradespeople and municipal inspectors before performing permitted electrical, plumbing, or heating work.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 font-mono text-xs text-stone-400">
                  <strong className="text-stone-200">Editorial Contact:</strong> editorial@thesuburbanoutpost.com<br />
                  <strong className="text-stone-200">Website:</strong> https://thesuburbanoutpost.com
                </div>
              </section>
            </>
          )}

          {page === 'editorial' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-2">
                  Standards &amp; Protocol &bull; Quality Assurance
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  Editorial Policy &amp; Testing Standards
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  Our editorial commitment to technical accuracy, physical load testing, and total independence from manufacturers.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">1. Editorial Independence</h2>
                <p>
                  The Suburban Outpost maintains strict editorial independence. Our reviews, hardware recommendations, and construction blueprints are generated solely based on technical merit, measured performance, and safety metrics. No manufacturer, distributor, or advertiser ever receives preferential coverage, positive reviews, or guaranteed placement.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">2. Physical Bench &amp; Field Testing Protocol</h2>
                <p>When evaluating battery systems, inverters, rainwater filters, or wood stoves, we follow repeatable empirical checks:</p>
                <ul className="list-disc pl-6 space-y-2 text-stone-300">
                  <li><strong className="text-stone-100">Electrical Load Capacity:</strong> We verify inverter surge claims and continuous watt output against resistive and inductive household loads while monitoring thermal dissipation.</li>
                  <li><strong className="text-stone-100">Acoustic Compliance:</strong> Decibel ratings are measured at 1-meter, 3-meter, and 7-meter distances to verify true neighborhood stealth (&lt;35–50 dBA continuous background threshold).</li>
                  <li><strong className="text-stone-100">Filtration Verification:</strong> Gravity-fed water purifiers are evaluated against turbidity and NSF/ANSI microbiological standards.</li>
                </ul>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">3. Fact-Checking &amp; Safety Verification</h2>
                <p>
                  Every article published on The Suburban Outpost is cross-referenced against the <em>National Electrical Code (NFPA 70)</em>, <em>International Residential Code (IRC)</em>, and EPA emissions registries. Schematics are reviewed for wire gauge (AWG), overcurrent protection devices (circuit breakers and Class T fuses), and grounding conductor sizing.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">4. Corrections &amp; Errata Policy</h2>
                <p>
                  When an error, outdated component ASIN, or code amendment is brought to our attention, we investigate immediately and publish updates directly in the guide. Submit technical corrections to{' '}
                  <a href="mailto:editorial@thesuburbanoutpost.com" className="text-amber-400 underline">
                    editorial@thesuburbanoutpost.com
                  </a>.
                </p>
              </section>
            </>
          )}

          {page === 'affiliate' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-amber-500 uppercase tracking-wider mb-2">
                  FTC 16 CFR &sect; 255 &bull; Monetization Disclosure
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  Affiliate &amp; Advertising Disclosure
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  Full transparency regarding how The Suburban Outpost earns revenue to fund independent research and hosting.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-950/20 text-stone-200">
                  <p className="font-semibold text-amber-300 mb-1">FTC Compliance Statement</p>
                  <p className="text-sm">
                    In compliance with the Federal Trade Commission (FTC) guidelines (16 CFR &sect; 255), please assume that any outbound link to a product on The Suburban Outpost may be an affiliate or sponsored link from which we earn a commission at no additional cost to you.
                  </p>
                </div>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Amazon Associates Program</h2>
                <p>
                  <strong className="text-stone-100">The Suburban Outpost</strong> is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com and affiliated sites. As an Amazon Associate, we earn from qualifying purchases using our partner tag{' '}
                  <code className="bg-stone-950 text-amber-400 px-2 py-0.5 rounded font-mono text-xs">thesuburbanoutpost-20</code>.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Google AdSense Network</h2>
                <p>
                  This website displays contextual online advertisements served by the Google AdSense network (
                  <code className="bg-stone-950 text-amber-400 px-2 py-0.5 rounded font-mono text-xs">pub-7519914520551172</code>
                  ). These advertisements are generated based on page content and browsing preferences. Google and third-party advertising vendors use cookies to serve ads based on prior visits.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Strict Separation Between Revenue and Editorial Verdicts</h2>
                <p>
                  Our participation in affiliate programs and ad networks never influences our testing conclusions, wiring warnings, or product ratings. We routinely discourage readers from purchasing unreliable or unsafe products regardless of commission rates, and only recommend hardware verified against technical specifications and regulatory listings (UL, ETL, EPA).
                </p>
              </section>
            </>
          )}

          {page === 'privacy' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-sky-400 uppercase tracking-wider mb-2">
                  Legal Compliance &bull; Updated 2026
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  Privacy Policy
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  How The Suburban Outpost collects, manages, and protects your information, including cookies and advertising disclosures.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">1. Information We Collect</h2>
                <p>
                  When you visit <strong className="text-stone-100">thesuburbanoutpost.com</strong>, our web servers automatically log standard technical data transmitted by your browser, including IP address, browser type and version, referral source, pages viewed, and visit timestamp. This telemetry is used exclusively for server diagnostics, security mitigation, and site performance.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">2. Google AdSense &amp; DoubleClick DART Cookies</h2>
                <p>
                  We partner with Google AdSense to display contextual and personalized advertising. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to our website or other websites on the Internet.
                </p>
                <ul className="list-disc pl-6 space-y-2 text-stone-300">
                  <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads based on visits to our site and other sites on the Internet.</li>
                  <li>
                    Users may opt out of personalized advertising by visiting{' '}
                    <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold">
                      Google Ads Settings
                    </a>.
                  </li>
                  <li>
                    Alternatively, users can opt out of third-party vendor personalized advertising cookies at{' '}
                    <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold">
                      www.aboutads.info
                    </a>.
                  </li>
                </ul>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">3. Affiliate Links &amp; Tracking Cookies</h2>
                <p>
                  When you click on an outbound affiliate link (e.g., to Amazon.com), a tracking cookie is deposited on your browser by the respective merchant platform to attribute qualifying referrals. No personally identifiable information (PII) is accessed or retained by The Suburban Outpost during this transaction.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">4. GDPR and CCPA/CPRA Privacy Rights</h2>
                <p>
                  Under the European General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA/CPRA), visitors have the right to request access to or deletion of personal data we retain (such as newsletter emails) and to opt out of the sale or sharing of personal information. We do not sell your personal information. For data inquiries, contact{' '}
                  <a href="mailto:editorial@thesuburbanoutpost.com" className="text-amber-400 underline">
                    editorial@thesuburbanoutpost.com
                  </a>.
                </p>
              </section>
            </>
          )}

          {page === 'contact' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-amber-500 uppercase tracking-wider mb-2">
                  Direct Communications &bull; Inquiries &amp; Support
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  Contact The Suburban Outpost
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  Reach our editorial desk for schematic feedback, municipal code updates, or compliance inquiries.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <p>
                  We welcome technical questions, schematic peer reviews, and errata corrections from licensed electricians, plumbing contractors, solar installers, and self-reliance builders.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6">
                  <div className="p-6 rounded-2xl border border-stone-800 bg-stone-950/70">
                    <div className="flex items-center space-x-2 text-amber-400 mb-2">
                      <Mail className="w-4 h-4" />
                      <h2 className="font-serif font-bold text-lg">Editorial &amp; Schematics Inquiries</h2>
                    </div>
                    <p className="text-sm text-stone-400 mb-4">
                      For questions regarding battery sizing calculators, NEC NFPA 70 code citations, or article corrections:
                    </p>
                    <a href="mailto:editorial@thesuburbanoutpost.com" className="text-amber-300 font-mono text-sm underline font-semibold">
                      editorial@thesuburbanoutpost.com
                    </a>
                  </div>

                  <div className="p-6 rounded-2xl border border-stone-800 bg-stone-950/70">
                    <div className="flex items-center space-x-2 text-amber-400 mb-2">
                      <ShieldCheck className="w-4 h-4" />
                      <h2 className="font-serif font-bold text-lg">Advertising, Compliance &amp; Legal</h2>
                    </div>
                    <p className="text-sm text-stone-400 mb-4">
                      For advertising verification (ads.txt, AdSense), affiliate inquiries, or privacy/copyright requests:
                    </p>
                    <a href="mailto:editorial@thesuburbanoutpost.com" className="text-amber-300 font-mono text-sm underline font-semibold">
                      editorial@thesuburbanoutpost.com
                    </a>
                  </div>
                </div>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Operating Location &amp; Jurisdiction</h2>
                <p>
                  The Suburban Outpost is based in the United States and focuses its engineering analyses on North American residential building codes (IRC, IBC, NEC, UPC). Electrical voltages (120V/240V split-phase 60Hz) and municipal permitting referenced across this site reflect U.S. and Canadian residential standards.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">Response Time Commitment</h2>
                <p>
                  Our editorial desk aims to respond to technical inquiries, code corrections, and compliance notices within 1 to 2 business days.
                </p>
              </section>
            </>
          )}

          {page === 'terms' && (
            <>
              <header className="mb-8 border-b border-stone-800 pb-6">
                <div className="text-xs font-mono text-rose-400 uppercase tracking-wider mb-2">
                  Terms of Service &bull; Safety &amp; Legal Notice
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-stone-100 mb-4 leading-tight">
                  Terms of Service &amp; Engineering Disclaimers
                </h1>
                <p className="text-base sm:text-lg text-stone-300 font-light leading-relaxed">
                  Essential safety warnings, educational limitations, and terms governing your use of The Suburban Outpost.
                </p>
              </header>

              <section className="space-y-6 text-stone-300 text-sm sm:text-base leading-relaxed">
                <div className="p-6 rounded-2xl border border-red-900/60 bg-red-950/20 text-stone-200">
                  <h2 className="font-bold text-red-400 text-base sm:text-lg mb-2">
                    CRITICAL HIGH-VOLTAGE &amp; COMBUSTION SAFETY NOTICE
                  </h2>
                  <p className="text-sm leading-relaxed">
                    Working with high-voltage alternating current (120V/240V AC), high-amperage direct current (12V/24V/48V DC battery banks), pressurized plumbing, and wood/solid fuel heating systems carries substantial risk of severe electric shock, arc flash, explosion, structural fire, carbon monoxide poisoning, and death. All content on this site is provided for educational and illustrative purposes only.
                  </p>
                </div>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">1. Educational &amp; Informational Purpose Only</h2>
                <p>
                  The Suburban Outpost publishes technical research, blueprints, and calculators to foster residential self-reliance. However, neither The Suburban Outpost nor its authors are licensed structural engineers, electrical contractors, or master plumbers in your municipal jurisdiction. Consult a licensed, insured contractor and your local building department before modifying service panels, gas lines, or load-bearing structures.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">2. Building Codes &amp; Permitting Responsibilities</h2>
                <p>
                  Zoning ordinances, Homeowner Association (HOA) covenants, and building codes vary significantly across states, counties, and townships. It is the sole legal responsibility of the homeowner or property owner to pull required municipal permits, schedule rough-in and final inspections, and verify that installations comply with the current National Electrical Code (NFPA 70), International Residential Code (IRC), and local environmental regulations.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">3. Limitation of Liability</h2>
                <p>
                  To the maximum extent permitted by applicable law, The Suburban Outpost, its editors, contributors, and affiliates shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from the implementation or misuse of any wiring schematic, plumbing configuration, heating layout, or product recommendation published on this website.
                </p>

                <h2 className="font-serif text-2xl font-bold text-amber-200 pt-2">4. Intellectual Property</h2>
                <p>
                  All original content, technical blueprints, schematics, articles, and interactive calculators published on The Suburban Outpost are protected under United States and international copyright laws. Reproduction without prior written authorization is strictly prohibited.
                </p>
              </section>
            </>
          )}

          {/* Sibling Institutional Navigation */}
          <nav aria-label="Publication Information" className="mt-10 pt-6 border-t border-stone-800 flex flex-wrap items-center gap-3 text-xs font-mono">
            {siblingLinks.map((item) => (
              <a
                key={item.slug}
                href={`/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePolicy(item.slug);
                }}
                className={`px-3 py-1.5 rounded-lg border transition-colors ${
                  item.slug === page
                    ? 'bg-amber-600/20 border-amber-500/50 text-amber-300 font-bold'
                    : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-amber-500/40 hover:text-amber-300'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="ml-auto inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-stone-950 font-bold hover:bg-amber-500 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse All Guides</span>
            </a>
          </nav>
        </article>
      </div>
    </div>
  );
};
