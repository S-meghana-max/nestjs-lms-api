import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class UpdateUserCourseTransactionDto {
  @ApiProperty({ example: 1, description: 'Existing user ID' })
  @IsInt()
  @Min(1)
  userId: number;

  @ApiProperty({ example: 'Updated User Name' })
  @IsString()
  @IsNotEmpty()
  newName: string;

  @ApiProperty({ example: 1, description: 'Existing course ID' })
  @IsInt()
  @Min(1)
  courseId: number;

  @ApiProperty({ example: 'Updated Course Title' })
  @IsString()
  @IsNotEmpty()
  newTitle: string;
}
