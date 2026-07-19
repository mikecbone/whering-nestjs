import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { ClothingItem } from './entities/clothing-item.entity';
import { ItemsRepository } from './items.repository';

@Injectable()
export class InMemoryItemsRepository implements ItemsRepository {
  private readonly items = new Map<string, ClothingItem>();

  create(data: Omit<ClothingItem, 'id'>): ClothingItem {
    const item: ClothingItem = { id: randomUUID(), ...data };
    this.items.set(item.id, item);
    return { ...item };
  }

  findAll(): ClothingItem[] {
    return [...this.items.values()].map((item) => ({ ...item }));
  }

  findById(id: string): ClothingItem | undefined {
    const item = this.items.get(id);
    return item ? { ...item } : undefined;
  }

  update(item: ClothingItem): ClothingItem {
    this.items.set(item.id, { ...item });
    return { ...item };
  }

  delete(id: string): boolean {
    return this.items.delete(id);
  }
}
