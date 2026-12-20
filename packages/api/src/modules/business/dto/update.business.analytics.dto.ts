import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDefined,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import type { UpdateBusinessAnalyticsInput } from '@pikslots/shared';

class UmamiAnalyticsDto {
  @ApiProperty({
    example: '94db1cb1-74f4-4a40-ad6c-962362670409',
    description:
      'Umami website ID (a UUID). Empty turns analytics off for the booking page.',
  })
  @IsString()
  @MaxLength(64)
  websiteId: string;

  @ApiProperty({
    example: '',
    description:
      'Umami tracker script. Empty means Umami Cloud; otherwise an https URL on a host listed in UMAMI_SCRIPT_HOSTS.',
  })
  @IsString()
  @MaxLength(2048)
  scriptUrl: string;
}

export class UpdateBusinessAnalyticsDto implements UpdateBusinessAnalyticsInput {
  @ApiProperty({ type: UmamiAnalyticsDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => UmamiAnalyticsDto)
  umami: UmamiAnalyticsDto;
}
