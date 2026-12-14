import React, { useState, useEffect, useMemo } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useSearchParams } from 'react-router-dom';
import { courseApi } from '../../services/courseApi';
import { CourseCard } from '../../components/course/CourseCard';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { 
  Search, 
  Compass, 
  BookOpen, 
  Loader2, 
  SlidersHorizontal, 
  X, 
  Tag, 
  Sparkles,
  ArrowUpDown
} from 'lucide-react';

const PRICE_FILTERS = [
  { label: 'All Prices', max: '', min: '' },
  { label: 'Under ₹2,000', max: '2000', min: '' },
  { label: 'Under ₹3,000', max: '3000', min: '' },
  { label: '₹3,000 & Above', max: '', min: '3000' }
];

export const CoursesCatalog = () => {
  usePageTitle('Courses Catalog', 'Browse premium online courses in Excel, Data Analytics, Web Development, AI, Business Automation, Accounting and more.');
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize state from URL params
  const initialSearch = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const initialSort = searchParams.get('sort') || 'featured';
  const initialMaxPrice = searchParams.get('maxPrice') || '';
  const initialMinPrice = searchParams.get('minPrice') || '';
  const initialLevel = searchParams.get('level') || 'All';
  const initialFilter = searchParams.get('filter') || 'all';

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [selectedLevel, setSelectedLevel] = useState(initialLevel);
  const [priceTypeFilter, setPriceTypeFilter] = useState(initialFilter);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;
  const [allCategories, setAllCategories] = useState(['All']);

  // Fetch initial dynamic category list from actual published courses
  useEffect(() => {
    let isMounted = true;
    const fetchCategoryList = async () => {
      try {
        const data = await courseApi.getCourses();
        if (isMounted && data.success && Array.isArray(data.courses)) {
          const unique = Array.from(new Set(data.courses.map((c) => c.category).filter(Boolean)));
          setAllCategories(['All', ...unique]);
        }
      } catch (err) {
        console.error('Failed to load category list:', err);
      }
    };
    fetchCategoryList();
    return () => { isMounted = false; };
  }, []);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Synchronize URL search params whenever filters change
  useEffect(() => {
    const params = {};
    if (searchTerm.trim()) params.q = searchTerm.trim();
    if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;
    if (sortBy && sortBy !== 'featured') params.sort = sortBy;
    if (maxPrice) params.maxPrice = maxPrice;
    if (minPrice) params.minPrice = minPrice;
    if (selectedLevel && selectedLevel !== 'All') params.level = selectedLevel;
    if (priceTypeFilter && priceTypeFilter !== 'all') params.filter = priceTypeFilter;
    setSearchParams(params, { replace: true });
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy, maxPrice, minPrice, selectedLevel, priceTypeFilter, setSearchParams]);

  // Synchronize component state if URL search parameters change externally (e.g., navigation or footer category links)
  useEffect(() => {
    const urlCategory = searchParams.get('category') || 'All';
    const urlSearch = searchParams.get('q') || '';
    const urlSort = searchParams.get('sort') || 'featured';
    const urlMax = searchParams.get('maxPrice') || '';
    const urlMin = searchParams.get('minPrice') || '';
    const urlLevel = searchParams.get('level') || 'All';
    const urlFilter = searchParams.get('filter') || 'all';

    setSelectedCategory((prev) => (prev !== urlCategory ? urlCategory : prev));
    setSearchTerm((prev) => (prev !== urlSearch ? urlSearch : prev));
    setSortBy((prev) => (prev !== urlSort ? urlSort : prev));
    setMaxPrice((prev) => (prev !== urlMax ? urlMax : prev));
    setMinPrice((prev) => (prev !== urlMin ? urlMin : prev));
    setSelectedLevel((prev) => (prev !== urlLevel ? urlLevel : prev));
    setPriceTypeFilter((prev) => (prev !== urlFilter ? urlFilter : prev));
  }, [searchParams]);

  // Fetch courses (immediate on mount/filter change; debounced only when typing search)
  useEffect(() => {
    let isMounted = true;
    const delay = searchTerm.trim() ? 220 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await courseApi.getCourses({
          search: searchTerm.trim(),
          category: selectedCategory,
          sort: sortBy,
          maxPrice,
          minPrice,
          level: selectedLevel,
          filter: priceTypeFilter === 'all' ? '' : priceTypeFilter
        });
        if (isMounted && data.success) {
          setCourses(data.courses || []);
        }
      } catch (err) {
        console.error('Failed to load courses from API:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }, delay);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCategory, sortBy, maxPrice, minPrice, selectedLevel, priceTypeFilter]);

  // Handle price range selection
  const handlePriceSelect = (max, min) => {
    setMaxPrice(max);
    setMinPrice(min);
  };

  // Reset all filters to default
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSortBy('featured');
    setMaxPrice('');
    setMinPrice('');
    setSelectedLevel('All');
    setPriceTypeFilter('all');
  };

  // Check if any non-default filter is active
  const hasActiveFilters = Boolean(
    searchTerm.trim() || 
    (selectedCategory && selectedCategory !== 'All') || 
    sortBy !== 'featured' || 
    maxPrice || 
    minPrice ||
    selectedLevel !== 'All' ||
    priceTypeFilter !== 'all'
  );

  const totalPages = Math.max(1, Math.ceil(courses.length / ITEMS_PER_PAGE));
  const paginatedCourses = courses.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Active price label
  const activePriceLabel = useMemo(() => {
    const match = PRICE_FILTERS.find((p) => p.max === maxPrice && p.min === minPrice);
    return match && match.max !== '' || match && match.min !== '' ? match.label : null;
  }, [maxPrice, minPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* ── Page Header ── */}
      <div className="text-center sm:text-left space-y-3 pb-6 border-b border-slate-800">
        <Badge variant="primary" icon={Compass}>Browse All Curriculum</Badge>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Explore Technical Courses
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
          Actionable, project-driven learning programs designed to equip you with real-world engineering capability.
        </p>
      </div>

      {/* ── Search & Filter Controls Bar ── */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input with Clear Button */}
          <div className="w-full md:max-w-md relative">
            <Input 
              icon={Search}
              placeholder="Search by course title, topic, or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white rounded-lg transition"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Level, Price Range & Sort Controls */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {/* Free/Paid Filter */}
            <div className="flex items-center gap-1 bg-growNavy-950 border border-slate-800 rounded-xl p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'free', label: 'Free' },
                { id: 'premium', label: 'Paid' },
              ].map((ft) => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setPriceTypeFilter(ft.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    priceTypeFilter === ft.id
                      ? 'bg-growBlue-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ft.label}
                </button>
              ))}
            </div>

            {/* Level Selector */}
            <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-growNavy-950 border border-slate-800 rounded-xl px-3 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-growPurple-500 flex-shrink-0" />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer w-full"
                aria-label="Filter by level"
              >
                <option value="All" className="bg-growNavy-950 text-slate-200">All Levels</option>
                <option value="Beginner" className="bg-growNavy-950 text-slate-200">Beginner</option>
                <option value="Intermediate" className="bg-growNavy-950 text-slate-200">Intermediate</option>
                <option value="Advanced" className="bg-growNavy-950 text-slate-200">Advanced</option>
              </select>
            </div>

            {/* Price Filter Selector */}
            <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-growNavy-950 border border-slate-800 rounded-xl px-3 py-2">
              <Tag className="w-3.5 h-3.5 text-growGreen-400 flex-shrink-0" />
              <select
                value={`${maxPrice}|${minPrice}`}
                onChange={(e) => {
                  const [m, min] = e.target.value.split('|');
                  handlePriceSelect(m, min);
                }}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer w-full"
                aria-label="Filter by price"
              >
                {PRICE_FILTERS.map((pf) => (
                  <option key={pf.label} value={`${pf.max}|${pf.min}`} className="bg-growNavy-950 text-slate-200">
                    {pf.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-growNavy-950 border border-slate-800 rounded-xl px-3 py-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-growBlue-400 flex-shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer w-full"
                aria-label="Sort courses by"
              >
                <option value="featured" className="bg-growNavy-950 text-slate-200">Featured</option>
                <option value="newest" className="bg-growNavy-950 text-slate-200">Newest</option>
                <option value="price-low" className="bg-growNavy-950 text-slate-200">Price: Low to High</option>
                <option value="price-high" className="bg-growNavy-950 text-slate-200">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Dynamic Category Pills (from real course data) ── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {allCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 flex-shrink-0 ${
                  isSelected
                    ? 'bg-gradient-to-r from-growBlue-600 to-growGreen-500 text-white shadow-md shadow-growBlue-600/20'
                    : 'bg-growNavy-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* ── Active Filter Badges & Count ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Showing <strong className="text-white font-bold">{courses.length}</strong> {courses.length === 1 ? 'course' : 'courses'}
            </span>

            {/* Active search tag */}
            {searchTerm.trim() && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-growBlue-500/10 border border-growBlue-500/30 text-growBlue-300 text-[11px] font-semibold">
                Search: "{searchTerm.trim()}"
                <button onClick={() => setSearchTerm('')} className="hover:text-white" title="Remove search filter">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Active category tag */}
            {selectedCategory !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-growGreen-500/10 border border-growGreen-500/30 text-growGreen-300 text-[11px] font-semibold">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('All')} className="hover:text-white" title="Remove category filter">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Active price tag */}
            {activePriceLabel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-growAmber-500/10 border border-growAmber-500/30 text-growAmber-300 text-[11px] font-semibold">
                Price: {activePriceLabel}
                <button onClick={() => handlePriceSelect('', '')} className="hover:text-white" title="Remove price filter">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Active sort tag if not default */}
            {sortBy !== 'featured' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[11px] font-semibold">
                Sort: {sortBy === 'newest' ? 'Newest' : sortBy === 'price-low' ? 'Price Low-High' : 'Price High-Low'}
                <button onClick={() => setSortBy('featured')} className="hover:text-white" title="Reset sort">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-growBlue-400 hover:text-growBlue-300 hover:underline transition"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* ── Courses Grid / Loading State ── */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
          <span className="text-xs text-slate-400 font-medium">Filtering technical courses...</span>
        </div>
      ) : courses.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-slate-400 px-3">
                Page <strong className="text-white">{currentPage}</strong> of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 sm:py-20 bg-growNavy-900/40 rounded-3xl border border-slate-800/80 p-6 sm:p-10 space-y-4">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No courses match your criteria</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            We couldn't find any courses matching your current search or active filters. Try searching for different keywords or clearing applied filters.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleResetFilters}
          >
            Reset All Filters
          </Button>
        </div>
      )}
    </div>
  );
};
