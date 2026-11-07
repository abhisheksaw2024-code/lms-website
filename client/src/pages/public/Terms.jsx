import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileText, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Terms = () => {
  return (
    <div className="py-12 space-y-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <div className="space-y-2">
          <Badge variant="primary" icon={FileText}>Legal Agreement</Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Terms & Conditions
          </h1>
          <p className="text-xs text-slate-400">
            Last Updated: <strong className="text-slate-200">[DATE - e.g. November 2026]</strong> • Effective immediately upon account registration or purchase.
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
          This document represents a structured standard terms-of-service template tailored for online learning and digital course sales. All bracketed items marked <span className="font-mono text-growAmber-300 font-bold">[LIKE THIS]</span> must be reviewed, confirmed, and approved by the platform business owner or legal counsel.
        </p>
      </div>

      {/* Main Legal Content Card */}
      <Card className="p-6 sm:p-10 border border-slate-800 bg-growNavy-900/90 space-y-8 text-xs sm:text-sm text-slate-300 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Acceptance of Terms & Eligibility</h2>
          <p>
            Welcome to <strong>GrowFinity</strong> (referred to as "Platform", "we", "us", or "our"), operated by <strong>GrowFinity Resource</strong>. By accessing our website, creating an account, or purchasing any online course, you agree to comply with and be bound by these Terms and Conditions.
          </p>
          <p>
            You must be at least 18 years of age (or the legal age of majority in your jurisdiction) to make purchases. If you are under 18, you may access the platform only under the direct supervision of a parent or legal guardian who agrees to these terms.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Account Registration & Security</h2>
          <p>
            To access certain course features, you must register for an account. You agree to:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Provide accurate, current, and complete registration information.</li>
            <li>Maintain the confidentiality of your account credentials and password.</li>
            <li>Promptly notify us of any unauthorized use or security breach of your account.</li>
          </ul>
          <p>
            Account credentials are non-transferable. You may not share your account or login details with another individual. GrowFinity reserves the right to suspend or terminate accounts found violating this policy.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Course Access, Entitlement & Intellectual Property</h2>
          <p>
            Upon successful payment verification, you receive a non-exclusive, non-transferable, revocable license to access the specific course content for personal, non-commercial educational use.
          </p>
          <p>
            All video lectures, syllabus structures, code examples, written materials, graphic design, trademarks, and branding are the exclusive intellectual property of GrowFinity and its licensors. You strictly agree not to:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>Record, download (except where expressly provided), capture, rip, or redistribute video streams.</li>
            <li>Re-sell, sublicense, broadcast, or publicly display course materials.</li>
            <li>Reverse engineer or attempt to circumvent digital stream authorization mechanisms or watermarks.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Pricing, Payments & Razorpay Gateway</h2>
          <p>
            Course fees are displayed in Indian Rupees (INR) or other specified currencies. We reserve the right to modify course pricing at any time; changes will not affect previously completed purchases.
          </p>
          <p>
            All payments are processed securely through certified third-party payment gateways, including <strong>Razorpay</strong>. We do not store your credit card numbers, debit card details, or UPI credentials on our servers. By placing an order, you warrant that you are authorized to use the designated payment method.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Refund & Cancellation Terms</h2>
          <p>
            Course refunds are governed by our separate <Link to="/refund-policy" className="text-growBlue-400 underline font-semibold">Refund & Cancellation Policy</Link>. Because digital curriculum and streaming access are granted immediately upon purchase, refund requests are evaluated according to the criteria defined in that policy.
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">6. Disclaimers & Limitation of Liability</h2>
          <p>
            Our courses are educational resources designed to teach practical programming and technical skills. GrowFinity does not make any guarantees regarding employment, salary increases, or commercial results from completing any course.
          </p>
          <p>
            To the maximum extent permitted by applicable law, GrowFinity shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of or inability to use the platform.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">7. Governing Law & Jurisdiction</h2>
          <p>
            These Terms shall be governed by and construed in accordance with the laws of <strong>[GOVERNING JURISDICTION - e.g. India]</strong>, without regard to its conflict of law provisions. Any disputes arising out of these Terms shall be subject to the exclusive jurisdiction of the competent courts in <strong>[COURT LOCATION - e.g. Bengaluru, Karnataka, India]</strong>.
          </p>
        </section>

        {/* Section 8 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">8. Grievance Officer & Contact</h2>
          <p>
            In accordance with the Information Technology Act, 2000 and applicable rules, you may contact our designated Grievance Officer at:
          </p>
          <div className="p-4 rounded-xl bg-growNavy-950 border border-slate-800 text-xs font-mono space-y-1">
            <p className="text-slate-300">Grievance Support: <strong className="text-white">GrowFinity Resource Grievance Cell</strong></p>
            <p className="text-slate-300">Entity: <strong className="text-white">GrowFinity Resource</strong></p>
            <p className="text-slate-300">Email: <strong className="text-growBlue-400">support@grofinity.com</strong></p>
            <p className="text-slate-300">Location: <strong className="text-white">India</strong></p>
          </div>
        </section>
      </Card>
    </div>
  );
};

