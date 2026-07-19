import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { CreateItemDto } from './dto/create-item.dto';
import { Category } from './entities/clothing-item.entity';
import { InMemoryItemsRepository } from './in-memory-items.repository';
import { ItemsRepository } from './items.repository';
import { ItemsService } from './items.service';

const createDto: CreateItemDto = {
  category: Category.Tops,
  colour: 'blue',
  user_id: 'user-123',
  brand: 'Brooks Brothers',
  size: 'M',
  image_url: 'https://example.com/shirt.jpg',
  purchase_date: new Date('2024-01-15'),
  purchase_price: 89.99,
};

describe('ItemsService', () => {
  let service: ItemsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ItemsService, { provide: ItemsRepository, useClass: InMemoryItemsRepository }],
    }).compile();

    service = module.get(ItemsService);
  });

  describe('create', () => {
    it('returns the item with a generated id', () => {
      const item = service.create(createDto);

      expect(item.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(item).toMatchObject({ colour: 'blue', brand: 'Brooks Brothers' });
    });
  });

  describe('findAll', () => {
    it('returns empty when nothing created', () => {
      expect(service.findAll()).toEqual([]);
    });

    it('returns all created items', () => {
      const a = service.create(createDto);
      const b = service.create(createDto);

      expect(service.findAll().map((i) => i.id)).toEqual([a.id, b.id]);
    });
  });

  describe('findOne', () => {
    it('returns the item', () => {
      const created = service.create(createDto);

      expect(service.findOne(created.id)).toEqual(created);
    });

    it('throws NotFoundException for an unknown id', () => {
      expect(() => service.findOne('missing')).toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('merges only the provided fields', () => {
      const created = service.create(createDto);

      const updated = service.update(created.id, { colour: 'red' });

      expect(updated).toEqual({ ...created, colour: 'red' });
    });

    it('throws NotFoundException for an unknown id', () => {
      expect(() => service.update('missing', { colour: 'red' })).toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes the item', () => {
      const created = service.create(createDto);

      service.remove(created.id);

      expect(() => service.findOne(created.id)).toThrow(NotFoundException);
    });

    it('throws NotFoundException for an unknown id', () => {
      expect(() => {
        service.remove('missing');
      }).toThrow(NotFoundException);
    });
  });

  it('returns copies - mutating a result does not corrupt the store', () => {
    const created = service.create(createDto);

    created.colour = 'mutated';
    created.purchase_date.setFullYear(1999);

    const stored = service.findOne(created.id);
    expect(stored.colour).toBe('blue');
    expect(stored.purchase_date.getFullYear()).toBe(2024);
  });
});
