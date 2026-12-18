import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty({ example: 'NestJS Fundamentals', minLength: 1 })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: 'Learn the fundamentals of NestJS',
    minLength: 1,
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 12, type: 'integer', minimum: 1 })
  @IsInt()
  @Min(1)
  duration: number;

  @ApiProperty({ example: 2, type: 'integer', minimum: 1 })
  @IsInt()
  @Min(1)
  categoryId: number;
}
