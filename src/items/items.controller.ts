import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CreateItemDto } from './dto/create-item.dto';
import type { ListItemsResponse } from './dto/list-items-response.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import type { ClothingItem } from './entities/clothing-item.entity';
import { ItemsService } from './items.service';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  create(@Body() createItemDto: CreateItemDto, @Res({ passthrough: true }) response: Response): ClothingItem {
    const item = this.itemsService.create(createItemDto);
    response.setHeader('Location', `/items/${item.id}`);
    return item;
  }

  @Get()
  findAll(): ListItemsResponse {
    const data = this.itemsService.findAll();
    return { data, count: data.length };
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): ClothingItem {
    return this.itemsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateItemDto: UpdateItemDto): ClothingItem {
    return this.itemsService.update(id, updateItemDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): void {
    this.itemsService.remove(id);
  }
}
