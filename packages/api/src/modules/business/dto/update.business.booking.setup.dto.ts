import { ApiProperty } from '@nestjs/swagger';
import type {
  CustomContactFieldType,
  UpdateBusinessBookingSetupInput,
} from '@pikslots/shared';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const CUSTOM_CONTACT_FIELD_TYPES: CustomContactFieldType[] = [
  'text',
  'textarea',
  'checkbox',
  'switch',
  'select',
];

export class CustomFieldDto {
  @ApiProperty({
    example: 'Phone Number',
  })
  @IsString()
  label: string;

  @ApiProperty({
    example: true,
  })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({
    example: false,
  })
  @IsBoolean()
  required: boolean;

  @ApiProperty({
    enum: CUSTOM_CONTACT_FIELD_TYPES,
    example: 'select',
    description: 'The component the customer sees on the public booking page',
  })
  @IsIn(CUSTOM_CONTACT_FIELD_TYPES)
  type: CustomContactFieldType;

  @ApiProperty({
    type: [String],
    required: false,
    example: ['Small', 'Medium', 'Large'],
    description:
      'The choices of a select field, in display order. Ignored for other types.',
  })
  @ValidateIf((field: CustomFieldDto) => field.type === 'select')
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  options?: string[];
}

export class UpdateBusinessBookingSetupDto implements UpdateBusinessBookingSetupInput {
  @ApiProperty() @IsBoolean() bookAppointmentSectionVisible: boolean;
  @ApiProperty() @IsBoolean() bookClassSectionVisible: boolean;
  @ApiProperty() @IsBoolean() aboutUsSectionVisible: boolean;
  @ApiProperty() @IsBoolean() ourTeamSectionVisible: boolean;
  @ApiProperty() @IsBoolean() servicesSectionVisible: boolean;
  @ApiProperty() @IsBoolean() classesSectionVisible: boolean;
  @ApiProperty() @IsBoolean() showFirstAvailable: boolean;
  @ApiProperty() @IsBoolean() skipTeamSelection: boolean;
  @ApiProperty() @IsBoolean() allowToBookMultipleServices: boolean;
  @ApiProperty() @IsBoolean() bypassTeamMemberSelection: boolean;
  @ApiProperty() @IsBoolean() customerLoginEnabled: boolean;
  @ApiProperty() @IsBoolean() customerLoginRequired: boolean;
  @ApiProperty() @IsBoolean() hidePikslotsBranding: boolean;
  @ApiProperty() @IsBoolean() accordionView: boolean;
  @ApiProperty() @IsBoolean() allowRescheduling: boolean;
  @ApiProperty() @IsBoolean() allowCancellations: boolean;
  @ApiProperty() @IsBoolean() showBookNewButton: boolean;
  @ApiProperty() @IsBoolean() nameEnabled: boolean;
  @ApiProperty() @IsBoolean() nameRequired: boolean;
  @ApiProperty() @IsBoolean() emailEnabled: boolean;
  @ApiProperty() @IsBoolean() emailRequired: boolean;
  @ApiProperty() @IsBoolean() phoneEnabled: boolean;
  @ApiProperty() @IsBoolean() phoneRequired: boolean;
  @ApiProperty() @IsBoolean() addressEnabled: boolean;
  @ApiProperty() @IsBoolean() addressRequired: boolean;
  @ApiProperty({ type: [CustomFieldDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldDto)
  customFields: CustomFieldDto[];
}
