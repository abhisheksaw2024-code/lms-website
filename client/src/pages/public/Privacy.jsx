import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ShieldCheck, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Privacy = () => {
  return (
    <div className="py-12 space-y-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <div className="space-y-2">
          <Badge variant="success" icon={ShieldCheck}>Data Protection</Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-400">
            Last Updated: <strong className="text-slate-200">[DATE - e.g. November 2026]</strong> • Compliant with applicable Information Technology & Data Privacy Standards.
          </p>
        </div>
      </div>

      {/* Client Notice Card */}
      <div className="p-4 rounded-2xl bg-growAmber-500/10 border border-growAmber-500/30 text-xs text-growAmber-300 space-y-1">
        <div className="flex items-center gap-2 font-bold text-growAmber-400">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>Notice to Platform Owner</span>
        </div>
        <p className="text-slate-300">
          This privacy policy describes data collection, password encryption, cookie usage, and payment gateway interactions on GrowFinity. All bracketed text <span className="font-mono text-growAmber-300 font-bold">[LIKE THIS]</span> must be reviewed and confirmed by the business administrator.
        </p>
      </div>

      {/* Main Privacy Policy Card */}
      <Card className="p-6 sm:p-10 border border-slate-800 bg-growNavy-900/90 space-y-8 text-xs sm:text-sm text-slate-300 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Overview</h2>
          <p>
            <strong>GrowFinity</strong> (operated by <strong>GrowFinity Resource</strong>) respects your personal privacy. This Privacy Policy details how we collect, use, safeguard, and disclose information when you visit our website, register for an account, or purchase our educational services.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Information We Collect</h2>
          <p>We collect only the information necessary to provide and secure our learning management platform:</p>
          <ul className="list-disc pl-5 space-y-2 text-slate-400">
            <li>
              <strong className="text-white">Account Information:</strong> When you register, we collect your full name and email address. Passwords are cryptographically salted and hashed using standard bcrypt algorithms; raw passwords are never stored or accessible to our staff.
            </li>
            <li>
              <strong className="text-white">Transaction Metadata:</strong> When you purchase a course via Razorpay, we record transaction identifiers, order IDs, amount paid, and payment status to fulfill your course access entitlement. We never store or process credit/debit card numbers, CVVs, or UPI PINs on our servers.
            </li>
            <li>
              <strong className="text-white">Learning Activity:</strong> We record module and lesson completion progress and video playback timestamps so you can resume learning across devices.
            </li>
            <li>
              <strong className="text-white">Technical & Usage Logs:</strong> IP address, device type, browser user-agent, and access logs used strictly for security monitoring, watermark generation, and abuse prevention.
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. How We Use Your Information</h2>
          <p>We use collected data solely for the following legitimate purposes:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Provisioning and maintaining your personalized student dashboard.</li>
            <li>Enforcing course entitlement and authorizing secure video stream tokens.</li>
            <li>Processing course payments and verifying transaction signatures.</li>
            <li>Maintaining your personal course progress and enrollment history.</li>
            <li>Preventing fraudulent access, account sharing, and stream piracy.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Cookies & Session Storage</h2>
          <p>
            GrowFinity uses secure, <code>HttpOnly</code> session cookies to authenticate logged-in students. These cookies protect authentication tokens from client-side script interception (XSS). We do not deploy third-party advertising trackers.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Third-Party Service Providers</h2>
          <p>
            We partner with trusted third-party providers who operate under strict confidentiality and security commitments:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li><strong className="text-white">Razorpay:</strong> Handles secure payment gateway processing and webhook verification.</li>
            <li><strong className="text-white">Video CDN / Hosting (e.g. Bunny Stream):</strong> Delivers signed adaptive video streams directly to your browser.</li>
            <li><strong className="text-white">Database Infrastructure (PostgreSQL / Neon):</strong> Stores encrypted records and application state.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">6. Data Security & Retention</h2>
          <p>
            We implement administrative, technical, and physical safeguards including TLS/SSL encryption for data in transit and restricted database access. Your account records and purchase history are retained for the lifetime of your account to ensure continued access to purchased courses.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">7. Your Rights & Contact</h2>
          <p>
            You have the right to review your registered profile details, update your full name via your student dashboard, or request account closure.
          </p>
          <p>
            For privacy inquiries or data protection requests, please contact our Data Protection representative:
          </p>
          <div className="p-4 rounded-xl bg-growNavy-950 border border-slate-800 text-xs font-mono space-y-1">
            <p className="text-slate-300">Entity: <strong className="text-white">GrowFinity Resource</strong></p>
            <p className="text-slate-300">Privacy Inquiries: <strong className="text-growBlue-400">support@grofinity.com</strong></p>
            <p className="text-slate-300">Physical Address: <strong className="text-white">India</strong></p>
          </div>
        </section>
      </Card>
    </div>
  );
};

