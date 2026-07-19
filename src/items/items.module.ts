import { Module } from '@nestjs/common';
import { InMemoryItemsRepository } from './in-memory-items.repository';
import { ItemsController } from './items.controller';
import { ItemsRepository } from './items.repository';
import { ItemsService } from './items.service';

@Module({
  controllers: [ItemsController],
  providers: [ItemsService, { provide: ItemsRepository, useClass: InMemoryItemsRepository }],
})
export class ItemsModule {}
