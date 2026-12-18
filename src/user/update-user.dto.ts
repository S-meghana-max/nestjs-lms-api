import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['id'] as const),
) {}

export class ReplaceUserDto extends OmitType(CreateUserDto, ['id'] as const) {}
