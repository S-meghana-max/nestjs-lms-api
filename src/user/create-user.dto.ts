import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateUserDto {
    @ApiProperty({
        example:1,
        description:"id number",
        type:'integer',
        minimum:1
    })
    @IsInt()
    @Min(1)
    id: number;
    @ApiProperty({
        example:"meghana",
        description:"name to be entered",
        minLength:2
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    name: string;
    @ApiProperty({
        example:"meghana@gmail.com",
        description:"email to be entered",
        format:'email'
    })
    @IsEmail()
    @IsNotEmpty()
    email: string;
     @ApiProperty({
        example:23,
        description:"age to be entered",
        type:'integer',
        minimum:0
    })
    @IsInt()
    @Min(0)
    age: number;

    @ApiPropertyOptional({ example: 'Bengaluru', description: 'User city' })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    city?: string;
}
