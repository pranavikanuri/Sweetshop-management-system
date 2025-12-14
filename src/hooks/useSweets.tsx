import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Sweet, SweetFormData, SweetCategory } from '@/types/sweet';
import { toast } from 'sonner';

interface SearchFilters {
  name: string;
  category: SweetCategory | 'all';
  minPrice: number | null;
  maxPrice: number | null;
}

export function useSweets() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({
    name: '',
    category: 'all',
    minPrice: null,
    maxPrice: null,
  });

  const fetchSweets = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('sweets')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters.name) {
        query = query.ilike('name', `%${filters.name}%`);
      }

      if (filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }

      if (filters.minPrice !== null) {
        query = query.gte('price', filters.minPrice);
      }

      if (filters.maxPrice !== null) {
        query = query.lte('price', filters.maxPrice);
      }

      const { data, error } = await query;

      if (error) throw error;
      setSweets(data as Sweet[]);
    } catch (error) {
      console.error('Error fetching sweets:', error);
      toast.error('Failed to load sweets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSweets();
  }, [filters]);

  const addSweet = async (sweetData: SweetFormData) => {
    try {
      const { data, error } = await supabase
        .from('sweets')
        .insert([{
          name: sweetData.name,
          description: sweetData.description || null,
          category: sweetData.category,
          price: sweetData.price,
          quantity: sweetData.quantity,
          image_url: sweetData.image_url || null,
        }])
        .select()
        .single();

      if (error) throw error;
      
      setSweets(prev => [data as Sweet, ...prev]);
      toast.success('Sweet added successfully!');
      return { success: true };
    } catch (error) {
      console.error('Error adding sweet:', error);
      toast.error('Failed to add sweet');
      return { success: false };
    }
  };

  const updateSweet = async (id: string, sweetData: Partial<SweetFormData>) => {
    try {
      const { data, error } = await supabase
        .from('sweets')
        .update({
          name: sweetData.name,
          description: sweetData.description || null,
          category: sweetData.category,
          price: sweetData.price,
          quantity: sweetData.quantity,
          image_url: sweetData.image_url || null,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setSweets(prev => prev.map(s => s.id === id ? data as Sweet : s));
      toast.success('Sweet updated successfully!');
      return { success: true };
    } catch (error) {
      console.error('Error updating sweet:', error);
      toast.error('Failed to update sweet');
      return { success: false };
    }
  };

  const deleteSweet = async (id: string) => {
    try {
      const { error } = await supabase
        .from('sweets')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setSweets(prev => prev.filter(s => s.id !== id));
      toast.success('Sweet deleted successfully!');
      return { success: true };
    } catch (error) {
      console.error('Error deleting sweet:', error);
      toast.error('Failed to delete sweet. Admin access required.');
      return { success: false };
    }
  };

  const purchaseSweet = async (id: string, quantity: number) => {
    try {
      const sweet = sweets.find(s => s.id === id);
      if (!sweet) throw new Error('Sweet not found');
      
      if (sweet.quantity < quantity) {
        toast.error('Not enough stock available');
        return { success: false };
      }

      const newQuantity = sweet.quantity - quantity;
      const totalPrice = sweet.price * quantity;

      const { error: updateError } = await supabase
        .from('sweets')
        .update({ quantity: newQuantity })
        .eq('id', id);

      if (updateError) throw updateError;

      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: logError } = await supabase
        .from('purchase_logs')
        .insert([{
          sweet_id: id,
          user_id: user?.id,
          quantity,
          total_price: totalPrice,
        }]);

      if (logError) throw logError;

      setSweets(prev => prev.map(s => 
        s.id === id ? { ...s, quantity: newQuantity } : s
      ));
      
      toast.success(`Purchased ${quantity} ${sweet.name}!`);
      return { success: true };
    } catch (error) {
      console.error('Error purchasing sweet:', error);
      toast.error('Failed to complete purchase');
      return { success: false };
    }
  };

  const restockSweet = async (id: string, quantity: number) => {
    try {
      const sweet = sweets.find(s => s.id === id);
      if (!sweet) throw new Error('Sweet not found');

      const newQuantity = sweet.quantity + quantity;

      const { error } = await supabase
        .from('sweets')
        .update({ quantity: newQuantity })
        .eq('id', id);

      if (error) throw error;

      setSweets(prev => prev.map(s => 
        s.id === id ? { ...s, quantity: newQuantity } : s
      ));
      
      toast.success(`Restocked ${quantity} ${sweet.name}!`);
      return { success: true };
    } catch (error) {
      console.error('Error restocking sweet:', error);
      toast.error('Failed to restock. Admin access required.');
      return { success: false };
    }
  };

  return {
    sweets,
    loading,
    filters,
    setFilters,
    fetchSweets,
    addSweet,
    updateSweet,
    deleteSweet,
    purchaseSweet,
    restockSweet,
  };
}
