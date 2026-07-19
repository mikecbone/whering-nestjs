import type { ClothingItem } from '../entities/clothing-item.entity';

export interface ListItemsResponse {
  data: ClothingItem[];
  count: number;
}
