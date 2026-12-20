import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const tooLong = (label: string, max: number) => ({
  message: `${label} must be at most ${max} characters`,
});

/**
 * One data row of a customer import, validated with the rules of
 * RegisterCustomerDto and the customers column lengths. Unlike registering,
 * Last Name may be empty: public booking saves customers without one, and an
 * export of them must import back.
 */
export class ImportCustomerRowDto {
  @IsString()
  @IsNotEmpty({ message: 'First Name is required' })
  @MaxLength(255, tooLong('First Name', 255))
  firstName: string;

  @IsString()
  @MaxLength(255, tooLong('Last Name', 255))
  lastName: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email is not a valid email address' })
  @MaxLength(255, tooLong('Email', 255))
  email: string | null;

  @IsOptional()
  @IsEmail({}, { message: 'Additional Email is not a valid email address' })
  @MaxLength(255, tooLong('Additional Email', 255))
  additionalEmail: string | null;

  @IsOptional()
  @MaxLength(50, tooLong('Primary Phone', 50))
  primaryPhone: string | null;

  @IsOptional()
  @MaxLength(50, tooLong('Additional Phone', 50))
  additionalPhone: string | null;

  @IsOptional()
  @MaxLength(255, tooLong('Company', 255))
  company: string | null;

  @IsOptional()
  @MaxLength(100, tooLong('Country', 100))
  country: string | null;

  @IsOptional()
  @MaxLength(500, tooLong('Address', 500))
  address: string | null;

  @IsOptional()
  @MaxLength(100, tooLong('City', 100))
  city: string | null;

  @IsOptional()
  @MaxLength(100, tooLong('State', 100))
  state: string | null;

  @IsOptional()
  @MaxLength(20, tooLong('Zip Code', 20))
  zipCode: string | null;

  @IsOptional()
  @MaxLength(255, tooLong('Notes', 255))
  notes: string | null;
}
