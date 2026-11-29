import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { routes } from '../../config/routes.js';
import { Input } from '../ui/Input.jsx';
import { cn } from '../../utils/cn.js';

export function SearchBar({ className = '', onSearchComplete }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(
      trimmed
        ? `${routes.PRODUCTS}?q=${encodeURIComponent(trimmed)}`
        : routes.PRODUCTS
    );
    if (onSearchComplete) onSearchComplete();
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn('w-full', className)}
    >
      <Input
        type="search"
        shape="pill"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ar.header.searchPlaceholder}
        aria-label={ar.header.searchPlaceholder}
        rightIcon={<Search className="w-4 h-4" />}
        className="h-10 bg-brand-cream border-brand-border/80 focus:border-brand-primary"
      />
    </form>
  );
}

export default SearchBar;
