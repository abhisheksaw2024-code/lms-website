import React from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { RefreshCw, ArrowLeft, CheckCircle2, Mail, ShieldCheck, Clock, FileText } from 'lucide-react';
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
            Last Updated: <strong className="text-slate-200">November 2026</strong> • Applicable to all course enrollments on Growfinty.
          </p>
        </div>
      </div>

      {/* Main Refund Policy Card */}
      <Card className="p-6 sm:p-10 border border-slate-800 bg-growNavy-900/90 space-y-8 text-xs sm:text-sm text-slate-300 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-growBlue-400" />
            1. Nature of Digital Course Services
          </h2>
          <p>
            At <strong>Growfinty</strong> (operated by <strong>Growfinty Resource</strong>), all course enrollments grant immediate, automated digital access to video lectures, curriculum modules, and downloadable learning materials. Because digital content is delivered instantly upon successful payment, refunds and cancellations are governed by the criteria outlined below.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-growGreen-400" />
            2. Refund Eligibility Criteria
          </h2>
          <p>
            We are committed to delivering high-quality educational content. Students may submit a refund request within <strong className="text-white font-bold">7 calendar days</strong> from the date of purchase, provided the following conditions are satisfied:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3.5 rounded-xl bg-growNavy-950 border border-slate-800 space-y-1">
              <span className="font-bold text-growGreen-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Curriculum Progress Threshold
              </span>
              <p className="text-slate-400">
                You have accessed, viewed, or completed less than <strong className="text-slate-200">20%</strong> of the total course lessons.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-growNavy-950 border border-slate-800 space-y-1">
              <span className="font-bold text-growGreen-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Course Status
              </span>
              <p className="text-slate-400">
                The course curriculum and associated projects have not been completed in your learning dashboard.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-growAmber-400" />
            3. Non-Refundable Situations
          </h2>
          <p>Refund requests cannot be approved under any of the following circumstances:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>The refund request is submitted after <strong className="text-slate-200">7 calendar days</strong> from the original transaction timestamp.</li>
            <li>More than <strong className="text-slate-200">20%</strong> of the course lessons have been streamed or marked as completed.</li>
            <li>The account has engaged in Terms of Service violations, including unauthorized credential sharing, video screen-recording, or content redistribution.</li>
            <li>Repeated or excessive refund requests across multiple courses by the same student.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-growBlue-400" />
            4. Refund Request Procedure
          </h2>
          <p>To submit a refund request, please email our support team with the subject line <code>Refund Request - [Course Name]</code> and include the following verification details:</p>
          <div className="p-4 rounded-xl bg-growNavy-950 border border-slate-800 text-xs font-mono space-y-1 text-slate-300">
            <p>1. Registered Student Full Name</p>
            <p>2. Registered Student Email Address</p>
            <p>3. Razorpay Payment ID (e.g., pay_xxxxxxxxxxxx)</p>
            <p>4. Course Title</p>
            <p>5. Brief reason for your refund request</p>
          </div>
          <p>
            Send the above details to: <strong className="text-growBlue-400 font-mono">abhisheksaw2024@gmail.com</strong>. Our team will review your account metrics and respond within 24 to 48 business hours.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Settlement & Processing Timeline</h2>
          <p>
            Once a refund is approved, it is initiated directly through the Razorpay payment gateway to the original payment method (UPI, Debit/Credit Card, or Net Banking).
          </p>
          <p>
            Depending on your issuing bank or payment provider, refunds typically reflect in your account within <strong className="text-white">5 to 7 business days</strong>. Upon refund processing, course enrollment and access to the course learning room will be immediately revoked.
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">6. Cancellation of Subscriptions or Recurring Plans</h2>
          <p>
            All Growfinty courses are offered as <strong>one-time lifetime access purchases</strong>. There are no recurring subscription charges or hidden renewal fees. Consequently, there is no recurring billing schedule to cancel.
          </p>
        </section>
      </Card>
    </div>
  );
};

