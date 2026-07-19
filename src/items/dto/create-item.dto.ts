import { Transform } from 'class-transformer';
import { IsDate, IsEnum, isISO8601, IsNotEmpty, IsNumber, isRFC3339, IsString, IsUrl, Min } from 'class-validator';
import { Category } from '../entities/clothing-item.entity';

const Trim = () => Transform(({ value }): unknown => (typeof value === 'string' ? value.trim() : value));

const IsPurchaseDate = () =>
  Transform(({ value }): unknown => {
    if (typeof value !== 'string') return value;

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const isZonedTimestamp = isRFC3339(value);
    const isValidDate = isISO8601(value, { strict: true, strictSeparator: true });

    return isValidDate && (isDateOnly || isZonedTimestamp) ? new Date(value) : value;
  });

export class CreateItemDto {
  @IsEnum(Category)
  readonly category!: Category;

  @Trim()
  @IsString()
  @IsNotEmpty()
  readonly colour!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  readonly user_id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  readonly brand!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  readonly size!: string;

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true })
  readonly image_url!: string;

  @IsPurchaseDate()
  @IsDate()
  readonly purchase_date!: Date;

  @IsNumber()
  @Min(0)
  readonly purchase_price!: number;
}
