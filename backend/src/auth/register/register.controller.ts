import {
  Body,
  Controller,
  Post,
  Res,
} from '@nestjs/common';

import type { Response } from 'express';

import { RegisterService } from './register.service';
import { RegisterDto } from './register.dto';

@Controller('auth')
export class RegisterController {
  constructor(
    private readonly registerService: RegisterService,
  ) {}

  @Post('register')
  register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true })
    response: Response,
  ) {
    return this.registerService.register(
      registerDto,
      response,
    );
  }
}