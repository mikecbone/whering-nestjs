import type { ClothingItem } from './entities/clothing-item.entity';

export abstract class ItemsRepository {
  abstract create(data: Omit<ClothingItem, 'id'>): ClothingItem;
  abstract findAll(): ClothingItem[];
  abstract findById(id: string): ClothingItem | undefined;
  abstract update(item: ClothingItem): ClothingItem;
  abstract delete(id: string): boolean;
}
