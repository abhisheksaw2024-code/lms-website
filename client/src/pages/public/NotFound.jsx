import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Home, Compass, AlertTriangle } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-growBlue-500/10 border border-growBlue-500/20 text-growBlue-400 flex items-center justify-center mx-auto shadow-xl">
          <AlertTriangle className="w-10 h-10 text-growAmber-400" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold tracking-widest uppercase text-growGreen-400">
            Error 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            The page you are looking for might have been moved, renamed, or does not exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="primary" size="md" icon={Home} className="w-full sm:w-auto">
              Back to Home
            </Button>
          </Link>
          <Link to="/courses" className="w-full sm:w-auto">
            <Button variant="outline" size="md" icon={Compass} className="w-full sm:w-auto">
              Explore Courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

