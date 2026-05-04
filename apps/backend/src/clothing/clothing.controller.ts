import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Category } from '@prisma/client';
import { ClothingService } from './clothing.service';
import { CreateClothingDto } from './dto/create-clothing.dto';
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

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  create(
    @CurrentUser() user: { id: string },
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateClothingDto,
  ) {
    return this.clothing.create(user.id, file, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.clothing.remove(user.id, id);
  }
}
