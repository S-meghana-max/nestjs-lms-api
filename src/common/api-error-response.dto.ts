import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success: false;

  @ApiProperty({ example: 400, type: 'integer' })
  statusCode: number;

  @ApiProperty({
    oneOf: [
      { type: 'string', example: 'Course with ID 999 not found' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['title must be a string'],
      },
    ],
  })
  message: string | string[];

  @ApiProperty({
    type: 'string',
    example: 'Bad Request',
    nullable: true,
  })
  error: string | null;

  @ApiProperty({ example: '2026-12-18T10:00:00.000Z', format: 'date-time' })
  timestamp: string;

  @ApiProperty({ example: '/courses/999' })
  path: string;
}
