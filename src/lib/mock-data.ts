
import type { Product } from './types';
import placeholderData from '@/app/lib/placeholder-images.json';

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Gadgets'
];

const getPlaceholderImage = (id: string) => {
  return placeholderData.placeholderImages.find(img => img.id === id)?.imageUrl || 'https://placehold.co/600x400';
};

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Acoustic Noise Cancelling Headphones',
    description: 'Experience silence with our industry-leading noise cancellation technology.',
    categoryId: 'electronics',
    price: 15999,
    weight: 250,
    weightUnit: 'grams',
    stockQuantity: 12,
    imageUrls: [getPlaceholderImage('electronics-1')],
    isActive: true,
    adminId: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p2',
    name: 'Minimalist Cloud Walkers',
    description: 'Ultra-lightweight white sneakers designed for all-day comfort.',
    categoryId: 'fashion',
    price: 4999,
    weight: 0.8,
    weightUnit: 'kg',
    stockQuantity: 25,
    imageUrls: [getPlaceholderImage('fashion-1')],
    isActive: true,
    adminId: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p3',
    name: 'Nordic Oak Table Lamp',
    description: 'A touch of elegance for your workspace.',
    categoryId: 'home & living',
    price: 2499,
    weight: 1.2,
    weightUnit: 'kg',
    stockQuantity: 8,
    imageUrls: [getPlaceholderImage('home-1')],
    isActive: true,
    adminId: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
