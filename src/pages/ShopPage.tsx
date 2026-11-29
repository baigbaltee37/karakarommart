import React, { useState, useMemo } from 'react';
import { Search, Filter, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const ShopPage: React.FC = () => {
  const { products, categories, selectedCategory, setSelectedCategory, searchQuery, setSearchQuery } = useStore();
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'bestseller'>('featured');
  const [priceMax, setPriceMax] = useState<number>(12000);

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Exclude archived
      if (product.archived) return false;

      // Category check
      if (selectedCategory && !product.categories.includes(selectedCategory)) {
        return false;
      }

      // Search query check
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesUrdu = product.urduName?.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesOrigin = product.origin.toLowerCase().includes(query);
        const matchesTaste = product.tasteProfile?.toLowerCase().includes(query);
        const matchesCat = product.categories.some((c) => c.toLowerCase().includes(query));
        if (!matchesName && !matchesUrdu && !matchesDesc && !matchesOrigin && !matchesTaste && !matchesCat) {
          return false;
        }
      }

      // Price check (minimum variant price)
      const lowestPrice = Math.min(...product.variants.map((v) => v.price));
      if (lowestPrice > priceMax) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = Math.min(...a.variants.map((v) => v.price));
      const priceB = Math.min(...b.variants.map((v) => v.price));

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'bestseller') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
      return 0; // default featured
    });
  }, [products, selectedCategory, searchQuery, priceMax, sortBy]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#FAF7F2] border border-[#E8E2D5] rounded-2xl p-6 sm:p-10">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
            Direct From Mountain Orchards
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
            {activeCategoryObj ? activeCategoryObj.name : 'All Mountain Dry Fruits & Nuts'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Pure, chemical-free dry fruits, mountain botanicals, Shilajit, cold-pressed oils, and jams harvested from Hunza, Gilgit, Skardu, and Chitral. Select tailored pack sizes from 5g jars to 1 kg packs.'}
          </p>
        </div>
      </div>

      {/* Filter and Controls Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between pb-4 border-b border-slate-200">
        {/* Category Horizontal Pills (Functional Button Selectors) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
              selectedCategory === null
                ? 'bg-[#0D3022] text-[#FAF7F2] shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#0D3022] text-[#FAF7F2] shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search, Sort, and Counter */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <input
              type="text"
              placeholder="Filter by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bestseller">Sort: Best Sellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Indicators */}
      {(selectedCategory || searchQuery) && (
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span>Active Filters:</span>
          {selectedCategory && (
            <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded flex items-center gap-1">
              Category: {categories.find((c) => c.id === selectedCategory)?.name}
              <button onClick={() => setSelectedCategory(null)} className="hover:text-black">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchQuery && (
            <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded flex items-center gap-1">
              Search: "{searchQuery}"
              <button onClick={() => setSearchQuery('')} className="hover:text-black">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <button
            onClick={() => {
              setSelectedCategory(null);
              setSearchQuery('');
            }}
            className="text-xs text-[#0D3022] font-semibold hover:underline ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8 space-y-3">
          <p className="font-serif text-lg text-slate-700">No products match your current filters</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try choosing a different category or clearing your search term to view our full mountain collection.
          </p>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-lg hover:bg-[#114232] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div>
          <div className="text-xs text-slate-500 mb-4">
            Showing <strong>{filteredProducts.length}</strong> items in Pakistani Rupees (PKR)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
