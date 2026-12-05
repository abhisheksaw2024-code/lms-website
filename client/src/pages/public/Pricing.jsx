import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  CheckCircle2, X, Sparkles, Zap, Rocket, Shield, Star,
  BookOpen, Download, Gift, ArrowRight, HelpCircle
} from 'lucide-react';

const PLAN_ICON_CLASSES = {
  growGreen: 'bg-growGreen-500/10 text-growGreen-500 dark:text-growGreen-400',
  growBlue: 'bg-growBlue-500/10 text-growBlue-500 dark:text-growBlue-400',
  growPurple: 'bg-growPurple-500/10 text-growPurple-500 dark:text-growPurple-400',
};

const PLANS = [
  {
    id: 'free',
    name: 'Free Starter',
    icon: Gift,
    price: { monthly: 0, yearly: 0 },
    description: 'Perfect for exploring Growfinty and accessing free content.',
    color: 'growGreen',
    badge: null,
    features: [
      { text: 'Access to free courses', included: true },
      { text: 'Free resources library', included: true },
      { text: 'Blog & articles', included: true },
      { text: 'Community support', included: true },
      { text: 'Premium courses', included: false },
      { text: 'Digital product downloads', included: false },
      { text: 'Certificates of completion', included: false },
      { text: 'Priority support', included: false },
    ],
    cta: { label: 'Get Started Free', href: '/register', variant: 'outline' },
  },
  {
    id: 'pro',
    name: 'Pro Learner',
    icon: Zap,
    price: { monthly: 999, yearly: 799 },
    description: 'Unlock premium courses and start building real-world skills.',
    color: 'growBlue',
    badge: 'Most Popular',
    features: [
      { text: 'Everything in Free Starter', included: true },
      { text: 'All premium courses', included: true },
      { text: 'Certificates of completion', included: true },
      { text: 'Digital downloads (5/month)', included: true },
      { text: 'Email support', included: true },
      { text: 'Unlimited digital downloads', included: false },
      { text: 'Priority 1-on-1 support', included: false },
      { text: 'Live Q&A sessions', included: false },
    ],
    cta: { label: 'Start Learning', href: '/courses', variant: 'primary' },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    icon: Rocket,
    price: { monthly: 2499, yearly: 1999 },
    description: 'Full access to everything — ideal for serious professionals.',
    color: 'growPurple',
    badge: 'Best Value',
    features: [
      { text: 'Everything in Pro Learner', included: true },
      { text: 'Unlimited digital downloads', included: true },
      { text: 'Priority 1-on-1 support', included: true },
      { text: 'Live Q&A sessions', included: true },
      { text: 'Team & company licenses', included: true },
      { text: 'Custom learning paths', included: true },
      { text: 'Dedicated account manager', included: true },
      { text: 'Invoice & GST billing', included: true },
    ],
    cta: { label: 'Contact Sales', href: '/contact', variant: 'outline' },
  },
];

const FAQ_ITEMS = [
  {
    q: 'Can I purchase individual courses without a subscription?',
    a: 'Yes! Every course on Growfinty can be purchased individually as a one-time payment. You get lifetime access to that course after purchase — no subscription required.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major payment methods via Razorpay — including UPI, Credit/Debit Cards, Net Banking, and Wallets.',
  },
  {
    q: 'Is there a refund policy?',
    a: 'Yes, we offer a 7-day refund policy on course purchases. If you are not satisfied, contact our support team within 7 days of purchase for a full refund.',
  },
  {
    q: 'Do free courses include certificates?',
    a: 'Free courses include completion tracking, but certificates are available for premium courses only. After completing 100% of a course, you can download your certificate from the Student Dashboard.',
  },
  {
    q: 'Can I access courses on mobile?',
    a: 'Yes! Growfinty is fully responsive and works on all devices — desktop, tablet, and mobile browsers.',
  },
  {
    q: 'Are digital products different from courses?',
    a: 'Yes. Courses are video-based learning content. Digital products (in our Digital Store) are downloadable files like e-books, templates, cheat sheets, and study notes.',
  },
];

export const Pricing = () => {
  usePageTitle('Pricing & Plans', 'Simple, transparent pricing. Access premium courses, digital products, and resources at Growfinty.');
  const [billing, setBilling] = useState('monthly');
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-growNavy-950 via-growNavy-900 to-blue-900 py-16 sm:py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-5">
          <Badge variant="primary" icon={Sparkles}>Pricing & Plans</Badge>
          <h1 className="text-3xl sm:text-5xl font-black !text-white tracking-tight leading-tight">
            Simple, Transparent{' '}
            <span className="text-blue-300">
              Pricing
            </span>
          </h1>
          <p className="!text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Start free, upgrade when you're ready. No hidden fees, no confusing tiers.
            Cancel anytime.
          </p>

          {/* Billing Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <span className={`text-sm font-semibold transition ${billing === 'monthly' ? '!text-white' : '!text-slate-300'}`}>
              Monthly
            </span>
            <button
              type="button"
              aria-label="Toggle monthly or yearly billing"
              onClick={() => setBilling(b => b === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                billing === 'yearly' ? 'bg-growGreen-500' : 'bg-slate-600'
              }`}
            >
              <span className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                billing === 'yearly' ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${billing === 'yearly' ? '!text-white' : '!text-slate-300'}`}>
              <span>Yearly</span>
              <span className="px-2 py-0.5 rounded-md bg-growGreen-500/20 !text-growGreen-300 text-xs font-bold whitespace-nowrap">
                Save 20%
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = plan.price[billing];
            const isPopular = plan.id === 'pro';

            return (
              <Card
                key={plan.id}
                hoverEffect={false}
                className={`!p-0 overflow-hidden border-2 flex flex-col h-full ${
                  isPopular
                    ? 'border-growBlue-600 shadow-xl shadow-growBlue-500/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {plan.badge ? (
                  <div className={`py-2 px-4 text-center text-xs font-black uppercase tracking-widest !text-white ${
                    isPopular
                      ? 'bg-growBlue-600'
                      : 'bg-growNavy-800'
                  }`}>
                    {plan.badge}
                  </div>
                ) : (
                  <div className="hidden md:block py-2 px-4 text-center text-xs font-black uppercase tracking-widest invisible select-none">
                    Standard
                  </div>
                )}

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    {/* Plan header */}
                    <div className="space-y-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${PLAN_ICON_CLASSES[plan.color] || PLAN_ICON_CLASSES.growBlue}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">{plan.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed min-h-[2.5rem]">{plan.description}</p>
                    </div>

                    {/* Price */}
                    <div className="space-y-1 min-h-[4.5rem]">
                      {price === 0 ? (
                        <div className="text-4xl font-black text-slate-900 dark:text-white">Free</div>
                      ) : (
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="text-4xl font-black text-slate-900 dark:text-white">
                            ₹{price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap">/ {billing === 'monthly' ? 'mo' : 'yr'}</span>
                        </div>
                      )}
                      {billing === 'yearly' && price > 0 ? (
                        <div className="text-xs text-growGreen-600 dark:text-growGreen-400 font-semibold">
                          Save ₹{(plan.price.monthly * 12 - plan.price.yearly).toLocaleString('en-IN')} / year
                        </div>
                      ) : (
                        <div className="text-xs text-transparent select-none" aria-hidden="true">-</div>
                      )}
                    </div>

                    {/* CTA */}
                    <Link to={plan.cta.href} className="block">
                      <Button variant={plan.cta.variant} size="md" className="w-full justify-center" icon={ArrowRight}>
                        {plan.cta.label}
                      </Button>
                    </Link>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs">
                        {feature.included ? (
                          <CheckCircle2 className="w-4 h-4 text-growGreen-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-4 h-4 text-slate-300 dark:text-slate-700 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={feature.included ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600'}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Individual Course Note */}
        <div className="mt-10 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400">
            <BookOpen className="w-4 h-4 text-growBlue-500" />
            <span>Prefer to pay per course?{' '}
              <Link to="/courses" className="text-growBlue-600 dark:text-growBlue-400 font-semibold hover:underline">
                Browse individual courses
              </Link>
              {' '}and purchase only what you need.
            </span>
          </div>
        </div>

        {/* Trust Signals */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { icon: Shield, label: '7-Day Refund', desc: 'No questions asked' },
            { icon: Download, label: 'Instant Access', desc: 'Start learning immediately' },
            { icon: Star, label: 'Lifetime Access', desc: 'On all purchases' },
            { icon: CheckCircle2, label: 'Razorpay Secure', desc: 'Safe & encrypted payments' },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-growBlue-500/10 text-growBlue-500 mx-auto flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-sm">{item.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="warning" icon={HelpCircle}>Frequently Asked Questions</Badge>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Got Questions?</h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-start justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-growNavy-900/40 transition"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white text-sm">{item.q}</span>
                    <span className={`text-growBlue-500 mt-0.5 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                      ▾
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center space-y-5 py-12 rounded-3xl bg-gradient-to-br from-growBlue-600/10 to-growGreen-600/10 border border-growBlue-500/20">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Ready to start learning?
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
            Join thousands of learners who are already building skills and advancing their careers with Growfinty.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register">
              <Button variant="primary" size="md" icon={Rocket}>Create Free Account</Button>
            </Link>
            <Link to="/courses">
              <Button variant="outline" size="md" icon={BookOpen}>Browse Courses</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
