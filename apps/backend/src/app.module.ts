import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ClothingModule } from './clothing/clothing.module';
import { OutfitsModule } from './outfits/outfits.module';
import { RecommendModule } from './recommend/recommend.module';
import { OpenAIModule } from './openai/openai.module';
import { StorageModule } from './storage/storage.module';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    StorageModule,
    OpenAIModule,
    AuthModule,
    UsersModule,
    ClothingModule,
    OutfitsModule,
    RecommendModule,
  ],
})
export class AppModule {}
