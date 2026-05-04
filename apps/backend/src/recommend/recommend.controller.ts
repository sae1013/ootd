import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RecommendService } from './recommend.service';
import { RecommendDto } from './dto/recommend.dto';
import { GenerateImageDto } from './dto/generate-image.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('recommend')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('recommend')
export class RecommendController {
  constructor(private readonly recommend: RecommendService) {}

  @Post()
  suggest(@CurrentUser() user: { id: string }, @Body() dto: RecommendDto) {
    return this.recommend.recommend(user.id, dto);
  }

  @Post('image')
  image(@CurrentUser() user: { id: string }, @Body() dto: GenerateImageDto) {
    return this.recommend.generateOutfitImage(user.id, dto.itemIds);
  }
}
