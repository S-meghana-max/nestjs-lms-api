import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ example: 1, type: 'integer', minimum: 1 })
  id: number;

  @ApiProperty({ example: 'Backend Development', minLength: 1 })
  name: string;

  @ApiProperty({ example: 'Node.js and NestJS technologies', minLength: 1 })
  description: string;
}
