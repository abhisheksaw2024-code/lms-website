import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Gift, Search, Download, Loader2 } from 'lucide-react';
import { resourceApi } from '../../services/platformApi';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

const CATEGORIES = ['All', 'Cheat Sheets', 'Study Notes', 'Templates', 'Career Guides'];

export const FreeResources = () => {
  usePageTitle('Free Resources', 'Download free cheat sheets, study notes, templates, and career guides to accelerate your learning journey.');
  const toast = useToast();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    let mounted = true;
    const delay = searchQuery.trim() ? 200 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await resourceApi.getResources({ category: activeCategory, search: searchQuery.trim() });
        if (mounted && data.success) setResources(data.resources || []);
      } catch (err) {
        console.error('Failed to load free resources:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }, delay);
    return () => { mounted = false; clearTimeout(timer); };
  }, [activeCategory, searchQuery]);

  const handleDownload = async (res) => {
    setDownloadingId(res.id);
    try {
      const data = await resourceApi.recordDownload(res.id);
      const url = data.downloadUrl || res.downloadUrl;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
        toast.success(`Downloading ${res.title}`);
      }
    } catch {
      toast.error('Unable to start download.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-growNavy-950 via-growBlue-700/20 to-growNavy-900 py-16 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-5">
          <Badge variant="success" icon={Gift}>Free Resources Library</Badge>
          <h1 className="text-3xl sm:text-5xl font-black !text-white">
            Free Learning <span className="text-transparent bg-clip-text bg-brand-gradient">Resources</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
            Download free cheat sheets, study notes, templates, and career guides to accelerate your learning journey.
          </p>
          <div className="max-w-xl mx-auto">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur border border-white/20 focus-within:border-growBlue-400/60 transition">
              <Search className="w-5 h-5 text-white/60 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search free resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input-minimal bg-transparent flex-1 outline-none border-none !text-white placeholder-white/60 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
                activeCategory === cat
                  ? 'bg-growBlue-500 text-white border-growBlue-500'
                  : 'bg-white dark:bg-growNavy-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-growBlue-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-growBlue-500" />
            <span>Loading free resources...</span>
          </div>
        ) : resources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((res) => (
              <Card key={res.id} className="p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="primary" size="xs">{res.category}</Badge>
                    <span className="text-xs font-semibold text-slate-400">{res.fileType}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{res.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{res.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full justify-center"
                    icon={downloadingId === res.id ? Loader2 : Download}
                    disabled={downloadingId === res.id}
                    onClick={() => handleDownload(res)}
                  >
                    {downloadingId === res.id ? 'Starting Download...' : 'Download Free'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-3">
            <Gift className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-slate-500">No resources found</p>
          </div>
        )}
      </div>
    </div>
  );
};
