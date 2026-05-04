import { Global, Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { StorageService } from './storage.service';

@Global()
@Module({
  // Note: install @nestjs/serve-static to enable static serving for local uploads.
  // imports: [
  //   ServeStaticModule.forRoot({
  //     rootPath: join(process.cwd(), 'uploads'),
  //     serveRoot: '/uploads',
  //   }),
  // ],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
