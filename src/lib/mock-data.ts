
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
    description: 'Experience silence with our industry-leading noise cancellation technology. Perfect for travelers and focus seekers alike.',
    category: 'Electronics',
    price: 15999,
    weight: 250,
    weightUnit: 'grams',
    stock: 12,
    images: [getPlaceholderImage('electronics-1')],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p2',
    name: 'Minimalist Cloud Walkers',
    description: 'Ultra-lightweight white sneakers designed for all-day comfort. Breathable mesh and responsive cushioning.',
    category: 'Fashion',
    price: 4999,
    weight: 0.8,
    weightUnit: 'kg',
    stock: 25,
    images: [getPlaceholderImage('fashion-1')],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p3',
    name: 'Nordic Oak Table Lamp',
    description: 'A touch of elegance for your workspace. Handmade oak base with a soft linen shade.',
    category: 'Home & Living',
    price: 2499,
    weight: 1.2,
    weightUnit: 'kg',
    stock: 8,
    images: [getPlaceholderImage('home-1')],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p4',
    name: 'Hydrating Botanical Elixir',
    description: 'Pure plant-based hydration for all skin types. Enriched with chamomile and lavender extracts.',
    category: 'Beauty',
    price: 1299,
    weight: 50,
    weightUnit: 'grams',
    stock: 50,
    images: [getPlaceholderImage('beauty-1')],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p5',
    name: 'Smart Connect Watch v2',
    description: 'Stay connected on the go. GPS tracking, heart rate monitoring, and 10-day battery life.',
    category: 'Gadgets',
    price: 8999,
    weight: 45,
    weightUnit: 'grams',
    stock: 15,
    images: [getPlaceholderImage('gadget-1')],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
