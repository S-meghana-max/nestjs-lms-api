import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Backend Development', minLength: 1 })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Node.js and NestJS technologies', minLength: 1 })
  @IsString()
  @IsNotEmpty()
  description: string;
}
