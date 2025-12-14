export type SweetCategory = 'chocolates' | 'candies' | 'pastries' | 'cookies' | 'cakes' | 'other';

export interface Sweet {
  id: string;
  name: string;
  description: string | null;
  category: SweetCategory;
  price: number;
  quantity: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SweetFormData {
  name: string;
  description: string;
  category: SweetCategory;
  price: number;
  quantity: number;
  image_url: string;
}

export const SWEET_CATEGORIES: { value: SweetCategory; label: string; emoji: string }[] = [
  { value: 'chocolates', label: 'Chocolates', emoji: '🍫' },
  { value: 'candies', label: 'Candies', emoji: '🍬' },
  { value: 'pastries', label: 'Pastries', emoji: '🥐' },
  { value: 'cookies', label: 'Cookies', emoji: '🍪' },
  { value: 'cakes', label: 'Cakes', emoji: '🎂' },
  { value: 'other', label: 'Other', emoji: '🍭' },
];
