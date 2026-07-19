import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty, IsNumber, IsString, IsUrl, Min } from 'class-validator';
import { Category } from '../entities/clothing-item.entity';

export class CreateItemDto {
  @IsEnum(Category)
  readonly category!: Category;

  @IsString()
  @IsNotEmpty()
  readonly colour!: string;

  @IsString()
  @IsNotEmpty()
  readonly user_id!: string;

  @IsString()
  @IsNotEmpty()
  readonly brand!: string;

  @IsString()
  @IsNotEmpty()
  readonly size!: string;

  @IsUrl()
  readonly image_url!: string;

  @IsDate()
  @Type(() => Date)
  readonly purchase_date!: Date;

  @IsNumber()
  @Min(0)
  readonly purchase_price!: number;
}
