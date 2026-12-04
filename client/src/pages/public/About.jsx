import React from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { 
  Sparkles, 
  BookOpen, 
  Layers, 
  Rocket, 
  Award, 
  CheckCircle2, 
  Compass, 
  ArrowRight,
  ShieldCheck,
  Code2,
  Users,
  Target,
  Heart
} from 'lucide-react';

export const About = () => {
  usePageTitle('About Us', 'Learn about Growfinty — our mission, vision, and the Learn-Build-Grow methodology.');
  return (
    <div className="py-12 space-y-16 sm:space-y-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* 1. HERO SECTION */}
      <section className="text-center max-w-3xl mx-auto space-y-4 pt-6">
        <Badge variant="primary" icon={Sparkles}>
          About Growfinty
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Empowering Builders Through <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-brand-gradient">
            Hands-On Education
          </span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Growfinty is an online Learning Management System created to bridge the divide between theoretical computer science concepts and industry-ready full-stack software engineering.
        </p>
      </section>

      {/* 2. MISSION & VISION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <Card className="p-8 space-y-4 border-l-4 border-l-growBlue-500 bg-growNavy-900/90">
          <div className="w-12 h-12 rounded-2xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-400">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Our Mission</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            To provide ambitious students and career transitioners with clean, structured, and production-tested curriculums. We eliminate fluff, focusing purely on building real applications with tools used by modern technology teams.
          </p>
          <ul className="space-y-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-400" />
              <span>Project-first curriculum designed by industry engineers</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-400" />
              <span>Lifetime access with continuous curriculum updates</span>
            </li>
          </ul>
        </Card>

        <Card className="p-8 space-y-4 border-l-4 border-l-growGreen-500 bg-growNavy-900/90">
          <div className="w-12 h-12 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400">
            <Rocket className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Our Vision</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            To build a global developer learning ecosystem where curiosity translates into competence, allowing anyone with internet access to master software engineering, build production systems, and accelerate their career.
          </p>
          <ul className="space-y-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-400" />
              <span>Verified credentials backed by verifiable skills</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-400" />
              <span>Accessible pricing through transparent digital gateways</span>
            </li>
          </ul>
        </Card>
      </section>

      {/* 3. THE THREE PILLARS PHILOSOPHY */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="warning">The Growfinty Method</Badge>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Learn • Build • Grow
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Our educational framework prevents tutorial paralysis by transforming theoretical knowledge into verified projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 – Learn */}
          <Card className="p-6 space-y-4 bg-white dark:bg-growNavy-900/70 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-growBlue-500/10 text-growBlue-500 dark:text-growBlue-400 flex items-center justify-center font-black">
                1
              </div>
              <span className="text-xs font-mono font-bold text-growBlue-500 dark:text-growBlue-400 uppercase tracking-wider">
                Learn
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Learn Skills That Matter</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                Master practical, industry-relevant skills through structured courses, step-by-step tutorials, and easy-to-follow learning resources.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Beginner to Advanced Learning</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Excel, Data Analytics & Automation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Practical Tutorials & Learning Resources</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Job-Ready Skills and Techniques</span>
              </li>
            </ul>
          </Card>

          {/* Card 2 – Build */}
          <Card className="p-6 space-y-4 bg-white dark:bg-growNavy-900/70 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-growAmber-500/10 text-growAmber-500 dark:text-growAmber-400 flex items-center justify-center font-black">
                2
              </div>
              <span className="text-xs font-mono font-bold text-growAmber-500 dark:text-growAmber-400 uppercase tracking-wider">
                Build
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Turn Your Knowledge Into Projects</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                Don't just learn concepts — apply them. Build practical projects, automated systems, dashboards, templates, and business solutions.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Real-World Projects & Case Studies</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Excel Templates & VBA Automation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>MIS Reports & Interactive Dashboards</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Ready-to-Use Business Solutions</span>
              </li>
            </ul>
          </Card>

          {/* Card 3 – Grow */}
          <Card className="p-6 space-y-4 bg-white dark:bg-growNavy-900/70 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-growGreen-500/10 text-growGreen-500 dark:text-growGreen-400 flex items-center justify-center font-black">
                3
              </div>
              <span className="text-xs font-mono font-bold text-growGreen-500 dark:text-growGreen-400 uppercase tracking-wider">
                Grow
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Grow Your Career & Opportunities</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                Transform your skills into professional opportunities. Improve your productivity, build your portfolio, and discover new ways to earn through your expertise.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Career & Skill Development</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Freelancing & Business Opportunities</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Professional Portfolio Development</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-400 flex-shrink-0" />
                <span>Resources for Continuous Growth</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 4. PLATFORM & COMPANY DETAILS (WITH CLIENT PLACEHOLDERS) */}
      <section className="rounded-3xl bg-growNavy-900/80 border border-slate-800 p-8 sm:p-12 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white">About the Organization</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Transparency is central to how we build software and teach students.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Operating Entity</span>
            <p className="font-semibold text-white">Growfinty</p>
          </div>

          <div className="p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Headquarters / Location</span>
            <p className="font-semibold text-white">India</p>
          </div>

          <div className="p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Founder</span>
            <p className="font-semibold text-white">Mr. Abhishek Kumar</p>
          </div>

          <div className="p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Official Support Email</span>
            <p className="font-semibold text-growBlue-400">
              <a href="mailto:abhisheksaw2024@gmail.com" className="hover:underline">abhisheksaw2024@gmail.com</a>
            </p>
          </div>
        </div>
      </section>

      {/* 5. CTA SECTION */}
      <section className="text-center space-y-4 pt-4 pb-8">
        <h2 className="text-2xl sm:text-3xl font-black text-white">Ready to begin your journey?</h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Explore our published curriculum and start building practical software today.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/courses">
            <Button variant="primary" size="md" icon={Compass}>
              Explore All Courses
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline" size="md">
              Contact Support
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};
