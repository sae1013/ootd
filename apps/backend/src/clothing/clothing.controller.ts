import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Category } from '@prisma/client';
import { ClothingService } from './clothing.service';
import { CreateClothingDto } from './dto/create-clothing.dto';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('clothing')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('clothing')
export class ClothingController {
  constructor(private readonly clothing: ClothingService) {}

  @Get()
  list(@CurrentUser() user: { id: string }, @Query('category') category?: Category) {
    return this.clothing.list(user.id, category);
  }

  @Get(':id')
  findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.clothing.findOne(user.id, id);
  }

  @Post('upload-url')
  createUploadUrl(@Body() dto: CreateUploadUrlDto) {
    return this.clothing.createUploadUrl(dto);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateClothingDto) {
    return this.clothing.create(user.id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.clothing.remove(user.id, id);
  }
}
