import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { getProducts } from '../services/productService.js';
import { getMainCategories } from '../services/categoryService.js';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { formatNumber } from '../utils/formatPrice.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { ProductsFilterSidebar } from '../components/sections/products/ProductsFilterSidebar.jsx';
import { ProductsToolbar } from '../components/sections/products/ProductsToolbar.jsx';

export function Products() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedGovernorate, setSelectedGovernorate] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const pageSize = 6;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMainCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, selectedCategories, selectedGovernorate, minPrice, maxPrice, inStockOnly, sortBy]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProducts({
      query,
      categoryIds: selectedCategories,
      governorate: selectedGovernorate,
      minPrice: minPrice !== '' ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
      inStockOnly,
      sortBy,
    })
      .then((data) => {
        if (active) setProducts(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, selectedCategories, selectedGovernorate, minPrice, maxPrice, inStockOnly, sortBy]);

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedGovernorate('all');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
  };

  const activeChips = [
    ...selectedCategories.map((id) => {
      const found = categories.find((c) => c.id === id);
      return { id: `cat_${id}`, type: 'category', value: id, label: found?.name || id };
    }),
    ...(selectedGovernorate !== 'all'
      ? [{ id: `gov_${selectedGovernorate}`, type: 'governorate', value: selectedGovernorate, label: `محافظة: ${selectedGovernorate}` }]
      : []),
    ...(inStockOnly
      ? [{ id: 'stock', type: 'stock', label: ar.pages.products.inStockOnly }]
      : []),
  ];

  const handleRemoveChip = (chip) => {
    if (chip.type === 'category') toggleCategory(chip.value);
    if (chip.type === 'governorate') setSelectedGovernorate('all');
    if (chip.type === 'stock') setInStockOnly(false);
  };

  const sidebarProps = {
    categories,
    selectedCategories,
    onToggleCategory: toggleCategory,
    governorates: ['all', 'أسيوط', 'القاهرة', 'الإسكندرية', 'الفيوم', 'أسوان', 'الجيزة'],
    selectedGovernorate,
    onGovernorateChange: setSelectedGovernorate,
    minPrice,
    maxPrice,
    onMinPriceChange: setMinPrice,
    onMaxPriceChange: setMaxPrice,
    inStockOnly,
    onToggleInStock: () => setInStockOnly((prev) => !prev),
    onClearAll: clearAllFilters,
    inStockCount: products.filter((p) => p.stock > 0).length,
  };

  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.products.breadcrumbCurrent },
        ]}
      />

      <SectionHeading
        as="h1"
        eyebrow={ar.pages.products.eyebrow}
        title={ar.pages.products.title}
        subtitle={
          query
            ? `${ar.pages.products.subtitle} (${query})`
            : ar.pages.products.subtitle
        }
        className="mb-6"
        rightSlot={
          <span className="text-xs font-bold text-brand-muted shrink-0 animate-text-up delay-150">
            {formatNumber(products.length)} {ar.pages.products.countSuffix}
          </span>
        }
      />

      <ProductsToolbar
        activeChips={activeChips}
        onRemoveChip={handleRemoveChip}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onOpenMobileFilter={() => setMobileFilterOpen(true)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="hidden lg:block lg:col-span-3">
          <ProductsFilterSidebar {...sidebarProps} />
        </div>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-page-fade">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="animate-page-enter">
              <EmptyState
                icon={PackageSearch}
                title={ar.pages.products.emptyFiltered}
                subtitle={ar.pages.products.emptyFilteredSub}
                actionLabel={ar.common.backHome}
                actionTo={routes.HOME}
              />
            </div>
          ) : (
            <>
              <div
                key={`page-${currentPage}-${sortBy}-${selectedCategories.join(',')}`}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {products
                  .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                  .map((product, idx) => (
                    <div
                      key={product.id}
                      className="animate-card-in"
                      style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(products.length / pageSize)}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      <Modal
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title={ar.pages.products.filterTitle}
      >
        <ProductsFilterSidebar {...sidebarProps} />
      </Modal>
    </div>
  );
}

export default Products;
