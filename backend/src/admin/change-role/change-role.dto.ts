import { IsEnum } from 'class-validator';

import { UserRole } from '../../users/schemas/user.schema';

export class ChangeRoleDto {
  @IsEnum(UserRole, {
    message: 'Role must be either USER or ADMIN.',
  })
  role: UserRole;
}
