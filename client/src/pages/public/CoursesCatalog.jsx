import React, { useState, useEffect } from 'react';
import { courseApi } from '../../services/courseApi';
import { CourseCard } from '../../components/course/CourseCard';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Search, Compass, BookOpen, Loader2 } from 'lucide-react';

export const CoursesCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const categories = ['All', 'Web Development', 'Data Science & AI', 'Cloud & DevOps', 'Mobile Apps', 'System Design'];

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await courseApi.getCourses({
        search: searchTerm,
        category: selectedCategory,
        sort: sortBy
      });
      if (data.success) {
        setCourses(data.courses || []);
      }
    } catch (err) {
      console.error('Failed to load courses from API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="text-center sm:text-left space-y-3 pb-8 border-b border-slate-800">
        <Badge variant="primary" icon={Compass}>Browse All Curriculum</Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Explore Technical Courses
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-2xl">
          Actionable, project-driven learning programs designed to equip you with real-world engineering capability.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="w-full md:w-96">
          <Input 
            icon={Search}
            placeholder="Search courses, technologies, topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Sorting Dropdown */}
        <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3 text-sm">
          <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-growNavy-950 border border-slate-800 text-slate-200 text-xs font-semibold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-growBlue-500"
          >
            <option value="featured">Featured Curriculum</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-growBlue-600 to-growGreen-500 text-white shadow-md shadow-growBlue-600/20'
                : 'bg-growNavy-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
        <span>Showing {courses.length} {courses.length === 1 ? 'course' : 'courses'}</span>
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            className="text-growBlue-400 hover:underline"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Courses Grid / Loading State */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
          <span className="text-xs text-slate-400">Loading courses from GrowFinity API...</span>
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-growNavy-900/40 rounded-3xl border border-slate-800/80 p-8 space-y-4">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No courses match your criteria</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try adjusting your search terms or selecting a different category filter.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
};
