import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateItemDto } from './dto/create-item.dto';
import type { UpdateItemDto } from './dto/update-item.dto';
import type { ClothingItem } from './entities/clothing-item.entity';
import { ItemsRepository } from './items.repository';

@Injectable()
export class ItemsService {
  constructor(private readonly itemsRepository: ItemsRepository) {}

  create(createItemDto: CreateItemDto): ClothingItem {
    return this.itemsRepository.create(createItemDto);
  }

  findAll(): ClothingItem[] {
    return this.itemsRepository.findAll();
  }

  findOne(id: string): ClothingItem {
    const item = this.itemsRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`Item ${id} not found`);
    }
    return item;
  }

  update(id: string, updateItemDto: UpdateItemDto): ClothingItem {
    const existing = this.findOne(id);
    return this.itemsRepository.update(Object.assign({}, existing, updateItemDto));
  }

  remove(id: string): void {
    if (!this.itemsRepository.delete(id)) {
      throw new NotFoundException(`Item ${id} not found`);
    }
  }
}
