import { ApiProperty } from '@nestjs/swagger';
import type { CreateCustomerImportInput } from '@pikslots/shared';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateCustomerImportDto implements CreateCustomerImportInput {
  @ApiProperty({
    example: 'customers.csv',
    description: 'Name of the CSV file, shown in the result',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1024)
  fileName: string;

  @ApiProperty({
    example: 52_480,
    description: 'Size of the file in bytes (at most 20 MB)',
  })
  @IsInt()
  @Min(1)
  size: number;
}
