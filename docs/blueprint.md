# **App Name**: ByteBazaar

## Core Features:

- User Authentication & Authorization: Secure user registration and login for both customers and administrators, including JWT-based sessions and role-based access control for protected routes.
- Admin Product Management: Full CRUD functionality for products, enabling administrators to add, view, update, and delete product details, pricing, stock, and upload multiple images with preview and reordering capabilities.
- Admin Order Management: Admin dashboard view to display and manage all incoming customer orders.
- Customer Product Catalog: Browse active products through a responsive storefront, with options to filter by category, search by name, and sort by price or new arrivals.
- Product Detail Pages: Dedicated pages for each product, featuring image galleries, detailed descriptions, stock-aware quantity selection, and 'Add to Cart'/'Buy Now' buttons.
- Shopping Cart Management: Persistent shopping cart functionality for both guest users (using local storage) and logged-in customers (merged with server data), allowing real-time quantity updates and item removal.
- Basic Checkout Flow: Streamlined checkout process including a shipping address form and order summary, culminating in order placement and automatic stock decrement (without payment gateway integration in MVP).

## Style Guidelines:

- Primary Color: A modern, professional blue (#2D66D3) to convey trust and digital efficiency, suitable for primary actions and branding elements in a light scheme.
- Background Color: A subtle, light blue-grey (#F0F3F7) derived from the primary hue but heavily desaturated to provide a clean and calm canvas for content.
- Accent Color: A vibrant, analogous cyan-blue (#14BBDA) selected to offer a contrasting visual pop for secondary interactive elements or highlighted information, creating good visual hierarchy.
- Headline and Body Font: 'Inter' (sans-serif) for its clean, objective, and highly readable characteristics, suitable for both short headlines and longer product descriptions, maintaining a modern and efficient aesthetic.
- Use a consistent set of clean, minimalist line-based icons for navigation, user actions (e.g., cart, profile), and administrative tools, enhancing clarity and a modern feel.
- Embrace a mobile-first, responsive design approach with adaptable grid layouts for product listings, intuitive navigation, and clear content separation; incorporating a collapsible sidebar for the admin dashboard as required.
- Implement smooth page transitions (e.g., fades or slides), provide loading skeletons for API calls to prevent blank states, and incorporate subtle animations for form success/error toasts and product image uploads to enhance user feedback and perceived performance.