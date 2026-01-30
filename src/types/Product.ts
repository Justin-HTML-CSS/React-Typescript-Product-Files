export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  date: string;
  timestamp: number;
}

export type SortOption = 
  | 'RECENT' 
  | 'PRICE_LOW_HIGH' 
  | 'PRICE_HIGH_LOW' 
  | 'BRAND_A_Z' 
  | 'BRAND_Z_A';