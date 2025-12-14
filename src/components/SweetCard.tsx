import { useState } from 'react';
import { Sweet, SWEET_CATEGORIES } from '@/types/sweet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit2, Trash2, ShoppingCart, Package, Minus, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SweetCardProps {
  sweet: Sweet;
  onEdit: (sweet: Sweet) => void;
  onDelete: (id: string) => void;
  onPurchase: (id: string, quantity: number) => void;
  onRestock: (id: string, quantity: number) => void;
}

export function SweetCard({ sweet, onEdit, onDelete, onPurchase, onRestock }: SweetCardProps) {
  const { isAdmin } = useAuth();
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [restockDialogOpen, setRestockDialogOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const category = SWEET_CATEGORIES.find(c => c.value === sweet.category);
  const isLowStock = sweet.quantity <= 5;
  const isOutOfStock = sweet.quantity === 0;

  const handlePurchase = () => {
    onPurchase(sweet.id, quantity);
    setPurchaseDialogOpen(false);
    setQuantity(1);
  };

  const handleRestock = () => {
    onRestock(sweet.id, quantity);
    setRestockDialogOpen(false);
    setQuantity(1);
  };

  return (
    <>
      <Card className="sweet-card group animate-scale-in">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-secondary to-muted">
          {sweet.image_url ? (
            <img
              src={sweet.image_url}
              alt={sweet.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {category?.emoji || '🍬'}
            </div>
          )}
          
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="bg-card/90 backdrop-blur-sm font-medium">
              {category?.emoji} {category?.label}
            </Badge>
          </div>

          {isOutOfStock && (
            <div className="absolute inset-0 bg-foreground/60 flex items-center justify-center">
              <span className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg font-bold text-lg">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-semibold text-lg leading-tight line-clamp-1">
              {sweet.name}
            </h3>
            <span className="font-display font-bold text-xl text-primary shrink-0">
              ${sweet.price.toFixed(2)}
            </span>
          </div>

          {sweet.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {sweet.description}
            </p>
          )}

          <div className="flex items-center gap-2">
            <Badge 
              variant={isOutOfStock ? 'destructive' : isLowStock ? 'secondary' : 'outline'}
              className={isLowStock && !isOutOfStock ? 'bg-sweet-peach text-foreground' : ''}
            >
              <Package className="w-3 h-3 mr-1" />
              {sweet.quantity} in stock
            </Badge>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex gap-2 flex-wrap">
          <Button
            variant="candy"
            size="sm"
            className="flex-1"
            disabled={isOutOfStock}
            onClick={() => setPurchaseDialogOpen(true)}
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Buy
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => onEdit(sweet)}
          >
            <Edit2 className="w-4 h-4" />
          </Button>

          {isAdmin && (
            <>
              <Button
                variant="mint"
                size="sm"
                onClick={() => setRestockDialogOpen(true)}
              >
                <Package className="w-4 h-4 mr-1" />
                Restock
              </Button>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => onDelete(sweet.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </CardFooter>
      </Card>

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Purchase {sweet.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <div className="w-20">
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(sweet.quantity, parseInt(e.target.value) || 1)))}
                  className="text-center font-bold text-lg"
                  min={1}
                  max={sweet.quantity}
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(sweet.quantity, quantity + 1))}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Available: {sweet.quantity}</p>
              <p className="text-2xl font-display font-bold text-primary mt-2">
                Total: ${(sweet.price * quantity).toFixed(2)}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="candy" onClick={handlePurchase}>
              Confirm Purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restock Dialog */}
      <Dialog open={restockDialogOpen} onOpenChange={setRestockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Restock {sweet.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Label>Quantity to add</Label>
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <div className="w-20">
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="text-center font-bold text-lg"
                  min={1}
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Current stock: {sweet.quantity} → New stock: {sweet.quantity + quantity}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestockDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="mint" onClick={handleRestock}>
              Confirm Restock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
