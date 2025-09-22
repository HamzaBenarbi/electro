// product.model.ts
export interface Product {
  id?: string;
  name?: string;
  category?: string;
  price?: number;
  oldPrice?: number;
  isNew?: boolean;
  isSale?: boolean;
  imagePath?: string; 
  reviews?: string[];
  description?: string;
  rating?: number;
}

