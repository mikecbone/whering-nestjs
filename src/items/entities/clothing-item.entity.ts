export enum Category {
  Tops = 'tops',
  Bottoms = 'bottoms',
  Dresses = 'dresses',
  Outerwear = 'outerwear',
  Shoes = 'shoes',
  Accessories = 'accessories',
}

export interface ClothingItem {
  id: string;
  category: Category;
  colour: string;
  user_id: string;
  brand: string;
  size: string;
  image_url: string;
  purchase_date: Date;
  purchase_price: number;
}
