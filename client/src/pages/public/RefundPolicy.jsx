import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { RefreshCw, ShieldAlert, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RefundPolicy = () => {
  return (
    <div className="py-12 space-y-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <div className="space-y-2">
          <Badge variant="warning" icon={RefreshCw}>Commercial Policy</Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Refund & Cancellation Policy
          </h1>
          <p className="text-xs text-slate-400">
            Last Updated: <strong className="text-slate-200">[DATE - e.g. November 2026]</strong> • Applicable to all course enrollments on GrowFinity.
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
          Digital courses grant immediate lifetime streaming access upon payment. Please confirm your desired commercial refund policy model below (e.g. 7-day money-back guarantee, 48-hour window, or strictly no refunds once course materials have been accessed). Bracketed items <span className="font-mono text-growAmber-300 font-bold">[LIKE THIS]</span> indicate fields for client confirmation.
        </p>
      </div>

      {/* Main Refund Policy Card */}
      <Card className="p-6 sm:p-10 border border-slate-800 bg-growNavy-900/90 space-y-8 text-xs sm:text-sm text-slate-300 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Nature of Digital Course Services</h2>
          <p>
            At <strong>GrowFinity</strong> (operated by <strong>GrowFinity Resource</strong>), all course purchases grant immediate, automated digital access to video lectures, downloadable resources, and curriculum materials. Because access is delivered instantly via automated entitlement, refunds are subject to the specific conditions detailed below.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Refund Eligibility Criteria</h2>
          <p>
            We want every student to be satisfied with their learning experience. You may request a refund within <strong className="text-white font-bold">7 calendar days</strong> from the date of purchase under the following conditions:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3.5 rounded-xl bg-growNavy-950 border border-slate-800 space-y-1">
              <span className="font-bold text-growGreen-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Curriculum Progress Limit
              </span>
              <p className="text-slate-400">
                You have watched or completed less than <strong className="text-slate-200">20%</strong> of the course lessons.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-growNavy-950 border border-slate-800 space-y-1">
              <span className="font-bold text-growGreen-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Completion Status
              </span>
              <p className="text-slate-400">
                The course curriculum has not been fully completed in your student learning room.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Non-Refundable Circumstances</h2>
          <p>Refunds will not be approved in the following cases:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>The refund request is submitted after <strong className="text-slate-200">7 days</strong> from the purchase date.</li>
            <li>More than <strong className="text-slate-200">20%</strong> of the course lessons have been streamed or marked as completed.</li>
            <li>The student account has engaged in terms-of-service violations, including account sharing, stream recording, or attempted content piracy.</li>
            <li>Repeated or abusive refund requests across multiple courses by the same student account.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Refund Request Procedure</h2>
          <p>To request a refund, please email our support team with the subject line <code>"Refund Request - [Course Name]"</code> and include:</p>
          <div className="p-4 rounded-xl bg-growNavy-950 border border-slate-800 text-xs font-mono space-y-1 text-slate-300">
            <p>1. Registered Student Full Name</p>
            <p>2. Registered Student Email Address</p>
            <p>3. Razorpay Payment ID (e.g. pay_xxxxxxxxxxxx)</p>
            <p>4. Course Title</p>
            <p>5. Brief reason for refund request (to help us improve)</p>
          </div>
          <p>
            Send the above details to: <strong className="text-growBlue-400 font-mono">support@grofinity.com</strong>.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Settlement & Processing Timeline</h2>
          <p>
            Once your refund is reviewed and approved, it is processed directly through the Razorpay gateway to your original method of payment (UPI, Credit/Debit Card, or Net Banking).
          </p>
          <p>
            Depending on your bank or payment issuer, refunds typically reflect in your account within <strong className="text-white">5 to 7 business days</strong>. Once processed, your enrollment and access to the course learning room will be automatically revoked.
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">6. Cancellation of Subscriptions or Recurring Plans</h2>
          <p>
            GrowFinity courses are sold as <strong>one-time lifetime access purchases</strong>. There are no automatic recurring subscriptions or hidden charges. Consequently, there is no recurring billing to cancel.
          </p>
        </section>
      </Card>
    </div>
  );
};

