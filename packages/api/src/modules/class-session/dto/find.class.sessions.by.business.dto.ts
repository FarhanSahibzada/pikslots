import { ApiProperty } from '@nestjs/swagger';
import type { FindClassSessionsByBusinessQuery } from '@pikslots/shared';
import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class FindClassSessionsByBusinessDto implements FindClassSessionsByBusinessQuery {
  @ApiProperty({
    example: '2026-12-14T00:00:00.000Z',
    description:
      'Range start (ISO 8601). Sessions ending after it are included.',
  })
  @IsDateString()
  startDateTime: string;

  @ApiProperty({
    example: '2026-12-21T00:00:00.000Z',
    description:
      'Range end (ISO 8601). Sessions starting before it are included.',
  })
  @IsDateString()
  endDateTime: string;

  @ApiProperty({
    required: false,
    description:
      'Only sessions run by this team member. Required (as self) for Standard users.',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;
}
