import { SWEET_CATEGORIES, SweetCategory } from '@/types/sweet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X } from 'lucide-react';
import { Button } from './ui/button';

interface SearchFiltersProps {
  filters: {
    name: string;
    category: SweetCategory | 'all';
    minPrice: number | null;
    maxPrice: number | null;
  };
  onFiltersChange: (filters: {
    name: string;
    category: SweetCategory | 'all';
    minPrice: number | null;
    maxPrice: number | null;
  }) => void;
}

export function SearchFilters({ filters, onFiltersChange }: SearchFiltersProps) {
  const handleReset = () => {
    onFiltersChange({
      name: '',
      category: 'all',
      minPrice: null,
      maxPrice: null,
    });
  };

  const hasActiveFilters = filters.name || filters.category !== 'all' || filters.minPrice || filters.maxPrice;

  return (
    <div className="bg-card rounded-2xl p-4 md:p-6 shadow-card border border-border/50 space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-lg flex items-center gap-2">
          <Search className="w-5 h-5 text-primary" />
          Search & Filter
        </h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="search-name" className="text-sm text-muted-foreground">
            Search by name
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="search-name"
              placeholder="Chocolate..."
              value={filters.name}
              onChange={(e) => onFiltersChange({ ...filters, name: e.target.value })}
              className="input-sweet pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="category" className="text-sm text-muted-foreground">
            Category
          </Label>
          <Select
            value={filters.category}
            onValueChange={(value) => onFiltersChange({ ...filters, category: value as SweetCategory | 'all' })}
          >
            <SelectTrigger className="input-sweet">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">🍭 All Categories</SelectItem>
              {SWEET_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.emoji} {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="min-price" className="text-sm text-muted-foreground">
            Min Price ($)
          </Label>
          <Input
            id="min-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={filters.minPrice ?? ''}
            onChange={(e) => onFiltersChange({ 
              ...filters, 
              minPrice: e.target.value ? parseFloat(e.target.value) : null 
            })}
            className="input-sweet"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max-price" className="text-sm text-muted-foreground">
            Max Price ($)
          </Label>
          <Input
            id="max-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="100.00"
            value={filters.maxPrice ?? ''}
            onChange={(e) => onFiltersChange({ 
              ...filters, 
              maxPrice: e.target.value ? parseFloat(e.target.value) : null 
            })}
            className="input-sweet"
          />
        </div>
      </div>
    </div>
  );
}
