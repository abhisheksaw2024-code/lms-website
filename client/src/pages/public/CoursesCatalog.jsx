import React, { useState } from 'react';
import { CourseCard } from '../../components/course/CourseCard';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Search, Filter, Compass, BookOpen } from 'lucide-react';

export const CoursesCatalog = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const allCourses = [
    {
      id: '1',
      slug: 'fullstack-web-development-bootcamp',
      title: 'Full-Stack Web Development Bootcamp (React, Node, Postgres)',
      description: 'Master frontend and backend development from ground zero. Build and deploy production-grade SaaS platforms.',
      price: 3999,
      discountedPrice: 1999,
      category: 'Web Development',
      duration: '45 Hours',
      modulesCount: 12
    },
    {
      id: '2',
      slug: 'python-data-science-machine-learning',
      title: 'Python for Data Science & Machine Learning Masterclass',
      description: 'Dive deep into NumPy, Pandas, Scikit-Learn, and Neural Networks with real financial and business datasets.',
      price: 4499,
      discountedPrice: 2499,
      category: 'Data Science & AI',
      duration: '38 Hours',
      modulesCount: 10
    },
    {
      id: '3',
      slug: 'cloud-devops-docker-kubernetes-aws',
      title: 'Cloud DevOps Engineering: Docker, Kubernetes & AWS Pipelines',
      description: 'Learn modern infrastructure automation, CI/CD pipelines, container orchestration, and cloud architecture.',
      price: 4999,
      discountedPrice: 2799,
      category: 'Cloud & DevOps',
      duration: '32 Hours',
      modulesCount: 9
    },
    {
      id: '4',
      slug: 'react-native-cross-platform-apps',
      title: 'React Native & Expo: Build iOS & Android Apps from Scratch',
      description: 'Create native-feeling mobile applications with a single TypeScript codebase, native APIs, and deployment to App Stores.',
      price: 3499,
      discountedPrice: 1799,
      category: 'Mobile Apps',
      duration: '28 Hours',
      modulesCount: 8
    },
    {
      id: '5',
      slug: 'system-design-backend-scalability',
      title: 'System Design & High-Scalability Architectures for Engineers',
      description: 'Master caching, database sharding, microservices, message queues, and high availability system patterns.',
      price: 5499,
      discountedPrice: 2999,
      category: 'System Design',
      duration: '30 Hours',
      modulesCount: 11
    },
    {
      id: '6',
      slug: 'mastering-typescript-modern-javascript',
      title: 'Mastering TypeScript & Modern JavaScript for Enterprise',
      description: 'Level up your JavaScript mastery with advanced TypeScript generics, design patterns, and robust type safety.',
      price: 2999,
      discountedPrice: 1499,
      category: 'Web Development',
      duration: '20 Hours',
      modulesCount: 7
    }
  ];

  const categories = ['All', 'Web Development', 'Data Science & AI', 'Cloud & DevOps', 'Mobile Apps', 'System Design'];

  // Filter & Search Logic
  const filteredCourses = allCourses
    .filter((course) => {
      const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            course.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      const priceA = a.discountedPrice || a.price;
      const priceB = b.discountedPrice || b.price;
      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      return 0;
    });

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
        <span>Showing {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}</span>
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            className="text-growBlue-400 hover:underline"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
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

