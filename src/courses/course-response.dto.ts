import { ApiProperty } from '@nestjs/swagger';

export class CourseResponseDto {
  @ApiProperty({ example: 1, type: 'integer', minimum: 1 })
  id: number;

  @ApiProperty({ example: 'NestJS Fundamentals', minLength: 1 })
  title: string;

  @ApiProperty({ example: 'Learn the fundamentals of NestJS', minLength: 1 })
  description: string;

  @ApiProperty({ example: 12, type: 'integer', minimum: 1 })
  duration: number;

  @ApiProperty({ example: 2, type: 'integer', minimum: 1 })
  categoryId: number;
}
