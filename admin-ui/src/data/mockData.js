export const mockProducts = [
  { id: '1', name: 'Onyx Horizon Watch', category: 'Accessories', brand: 'Luminous', price: 299.00, stock: 124, status: 'Active', image: 'https://i.pravatar.cc/150?img=33', date: 'Oct 24, 2023' },
  { id: '2', name: 'Crimson Velocity Run', category: 'Apparel', brand: 'Executive', price: 145.00, stock: 8, status: 'Low Stock', image: 'https://i.pravatar.cc/150?img=31', date: 'Oct 21, 2023' },
  { id: '3', name: 'Aura Wireless Pods', category: 'Tech', brand: 'Luminous', price: 599.00, stock: 42, status: 'Active', image: 'https://i.pravatar.cc/150?img=12', date: 'Oct 18, 2023' },
  { id: '4', name: 'Luminous Glow Serum', category: 'Skincare', brand: 'Luminous', price: 85.00, stock: 0, status: 'Out of Stock', image: 'https://i.pravatar.cc/150?img=5', date: 'Oct 15, 2023' },
  { id: '5', name: 'Velvet Matte Lipstick', category: 'Makeup', brand: 'Luminous', price: 45.00, stock: 200, status: 'Active', image: 'https://i.pravatar.cc/150?img=9', date: 'Oct 10, 2023' },
  { id: '6', name: 'Hydrating Night Cream', category: 'Skincare', brand: 'Executive', price: 120.00, stock: 15, status: 'Active', image: 'https://i.pravatar.cc/150?img=10', date: 'Oct 05, 2023' },
  { id: '7', name: 'Precision Liquid Liner', category: 'Makeup', brand: 'Luminous', price: 25.00, stock: 500, status: 'Active', image: 'https://i.pravatar.cc/150?img=11', date: 'Oct 01, 2023' }
];

export const mockOrders = [
  { id: '#ORD-9921', customer: 'Julianne Moore', date: 'Oct 24, 2023', amount: 1204.00, status: 'Paid', avatar: 'https://i.pravatar.cc/150?img=41' },
  { id: '#ORD-9845', customer: 'Tom Hardy', date: 'Oct 23, 2023', amount: 499.50, status: 'Pending', avatar: 'https://i.pravatar.cc/150?img=42' },
  { id: '#ORD-9812', customer: 'Maisie Williams', date: 'Oct 23, 2023', amount: 2840.00, status: 'Shipped', avatar: 'https://i.pravatar.cc/150?img=43' },
  { id: '#ORD-9776', customer: 'Benedict Cumberbatch', date: 'Oct 22, 2023', amount: 125.00, status: 'Paid', avatar: 'https://i.pravatar.cc/150?img=44' },
];

export const mockCategories = [
  { id: '1', name: 'Skincare', productCount: 145 },
  { id: '2', name: 'Makeup', productCount: 232 },
  { id: '3', name: 'Haircare', productCount: 89 },
  { id: '4', name: 'Accessories', productCount: 56 },
  { id: '5', name: 'Tech', productCount: 12 },
];

export const mockCustomers = [
  { id: '1', name: 'Julianne Moore', email: 'julie@example.com', orders: 12, totalSpent: 4500, status: 'Active', avatar: 'https://i.pravatar.cc/150?img=41' },
  { id: '2', name: 'Tom Hardy', email: 'tom@example.com', orders: 3, totalSpent: 850, status: 'Active', avatar: 'https://i.pravatar.cc/150?img=42' },
];
