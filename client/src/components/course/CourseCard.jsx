import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Clock, BookOpen, ArrowRight, PlayCircle } from 'lucide-react';

export const CourseCard = ({ course }) => {
  const {
    id,
    title,
    slug = id,
    description,
    thumbnail,
    price,
    discountedPrice,
    category,
    level = 'Beginner',
    instructor = 'Growfinty Team',
    duration = '12 Hours',
    modules
  } = course;

  const modulesCount = typeof course.modulesCount === 'number'
    ? course.modulesCount
    : (Array.isArray(modules) ? modules.length : null);

  const effectivePrice = discountedPrice ?? price;
  const isFree = effectivePrice === 0;
  const hasDiscount = !isFree && discountedPrice && discountedPrice < price;
  const discountPercent = hasDiscount ? Math.round(((price - discountedPrice) / price) * 100) : 0;

  return (
    <Card className="flex flex-col h-full overflow-hidden p-0 border border-slate-200 dark:border-slate-800/90 group">
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-growNavy-950">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-200 to-blue-100 dark:from-growNavy-900 dark:via-growNavy-800 dark:to-growBlue-950 flex items-center justify-center relative p-6">
            <div className="absolute inset-0 bg-[radial-gradient(#0284c7_1px,transparent_1px)] [background-size:16px_16px] opacity-10 dark:opacity-20" />
            <div className="w-14 h-14 rounded-2xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400 group-hover:scale-110 group-hover:text-growGreen-500 dark:group-hover:text-growGreen-400 transition-all duration-300">
              <PlayCircle className="w-7 h-7" />
            </div>
          </div>
        )}

        {/* Category Badge overlay */}
        <div className="absolute top-3 left-3">
          <Badge variant="primary" size="xs">{category}</Badge>
        </div>

        {/* Discount Tag */}
        {hasDiscount && (
          <div className="absolute top-3 right-3">
            <span className="px-2 py-0.5 rounded-full bg-growAmber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
              {discountPercent}% OFF
            </span>
          </div>
        )}
      </div>

      {/* Course Info */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 mb-2.5 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              {duration}
            </span>
            <span>•</span>
            <span className="font-medium text-growBlue-600 dark:text-growBlue-400">{level}</span>
            {typeof modulesCount === 'number' && modulesCount > 0 && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                  {modulesCount} {modulesCount === 1 ? 'Module' : 'Modules'}
                </span>
              </>
            )}
          </div>

          <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug line-clamp-2 group-hover:text-growBlue-600 dark:group-hover:text-growBlue-300 transition-colors">
            {title}
          </h3>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">By {instructor}</p>

          <p className="text-slate-500 dark:text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {isFree ? 'Free' : `₹${effectivePrice.toLocaleString('en-IN')}`}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                  ₹{price.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-[10px] text-growGreen-600 dark:text-growGreen-400 font-semibold">Lifetime Access</span>
          </div>

          <Link to={`/courses/${slug}`}>
            <Button variant="secondary" size="sm" icon={ArrowRight} className="group-hover:border-growBlue-500/60">
              Explore
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};
