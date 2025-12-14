import { useState } from 'react';
import { Header } from '@/components/Header';
import { SweetCard } from '@/components/SweetCard';
import { SweetForm } from '@/components/SweetForm';
import { SearchFilters } from '@/components/SearchFilters';
import { useSweets } from '@/hooks/useSweets';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Sweet, SweetFormData } from '@/types/sweet';
import { Plus, Package, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { sweets, loading, filters, setFilters, addSweet, updateSweet, deleteSweet, purchaseSweet, restockSweet } = useSweets();
  const { isAdmin } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);

  const handleAddSweet = async (data: SweetFormData) => {
    return await addSweet(data);
  };

  const handleUpdateSweet = async (data: SweetFormData) => {
    if (!editingSweet) return { success: false };
    return await updateSweet(editingSweet.id, data);
  };

  const handleEdit = (sweet: Sweet) => {
    setEditingSweet(sweet);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingSweet(null);
  };

  const totalItems = sweets.reduce((sum, s) => sum + s.quantity, 0);
  const lowStockCount = sweets.filter(s => s.quantity <= 5 && s.quantity > 0).length;
  const outOfStockCount = sweets.filter(s => s.quantity === 0).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
          <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
            <div className="text-3xl font-display font-bold text-primary">{sweets.length}</div>
            <div className="text-sm text-muted-foreground">Total Products</div>
          </div>
          <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
            <div className="text-3xl font-display font-bold text-sweet-chocolate">{totalItems}</div>
            <div className="text-sm text-muted-foreground">Items in Stock</div>
          </div>
          <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
            <div className="text-3xl font-display font-bold text-sweet-caramel">{lowStockCount}</div>
            <div className="text-sm text-muted-foreground">Low Stock</div>
          </div>
          <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
            <div className="text-3xl font-display font-bold text-destructive">{outOfStockCount}</div>
            <div className="text-sm text-muted-foreground">Out of Stock</div>
          </div>
        </div>

        {/* Search and Add */}
        <div className="space-y-6 mb-8">
          <SearchFilters filters={filters} onFiltersChange={setFilters} />
          
          <div className="flex justify-between items-center">
            <h2 className="font-display font-bold text-2xl">
              Sweets Inventory
            </h2>
            <Button variant="candy" onClick={() => setFormOpen(true)}>
              <Plus className="w-5 h-5 mr-2" />
              Add Sweet
            </Button>
          </div>
        </div>

        {/* Sweet Cards */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : sweets.length === 0 ? (
          <div className="text-center py-20 animate-slide-up">
            <Package className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-display font-semibold text-xl text-muted-foreground mb-2">
              No sweets found
            </h3>
            <p className="text-muted-foreground mb-6">
              {filters.name || filters.category !== 'all' || filters.minPrice || filters.maxPrice
                ? 'Try adjusting your filters'
                : 'Add your first sweet to get started'}
            </p>
            {!filters.name && filters.category === 'all' && !filters.minPrice && !filters.maxPrice && (
              <Button variant="candy" onClick={() => setFormOpen(true)}>
                <Plus className="w-5 h-5 mr-2" />
                Add Your First Sweet
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sweets.map((sweet) => (
              <SweetCard
                key={sweet.id}
                sweet={sweet}
                onEdit={handleEdit}
                onDelete={deleteSweet}
                onPurchase={purchaseSweet}
                onRestock={restockSweet}
              />
            ))}
          </div>
        )}
      </main>

      {/* Sweet Form Modal */}
      <SweetForm
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={editingSweet ? handleUpdateSweet : handleAddSweet}
        sweet={editingSweet}
      />
    </div>
  );
}
