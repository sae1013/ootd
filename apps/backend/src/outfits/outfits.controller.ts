import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OutfitsService } from './outfits.service';
import { CreateOutfitDto } from './dto/create-outfit.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('outfits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('outfits')
export class OutfitsController {
  constructor(private readonly outfits: OutfitsService) {}

  @Get()
  list(@CurrentUser() user: { id: string }) {
    return this.outfits.list(user.id);
  }

  @Get('calendar')
  byDateRange(
    @CurrentUser() user: { id: string },
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.outfits.byDateRange(user.id, new Date(from), new Date(to));
  }

  @Get('weekly')
  getWeekly(@CurrentUser() user: { id: string }, @Query('date') date?: string) {
    return this.outfits.getWeekly(user.id, date ? new Date(date) : new Date());
  }

  @Get('weekly/job')
  getActiveJob(@CurrentUser() user: { id: string }) {
    return this.outfits.getActiveJob(user.id);
  }

  /** 즉시 202 응답 + 백그라운드에서 5장 생성. 클라는 jobId로 polling. */
  @Post('weekly')
  @HttpCode(HttpStatus.ACCEPTED)
  startWeekly(@CurrentUser() user: { id: string }) {
    return this.outfits.startWeekly(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.outfits.findOne(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateOutfitDto) {
    return this.outfits.create(user.id, dto);
  }

  @Patch(':id/bookmark')
  toggleBookmark(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.outfits.toggleBookmark(user.id, id);
  }

  @Patch(':id/wear')
  wear(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.outfits.wear(user.id, id);
  }
}
