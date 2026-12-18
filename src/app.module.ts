import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersController } from './user/users.controller.js';
import { UsersModule } from './user/users.module.js';
import { ProductModule } from './product/product.module.js';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { LoggerMiddleware } from './logger/logger.middleware.js';
import { ConfigModule } from '@nestjs/config';
import { CoursesModule } from './courses/courses.module.js';
import { CategoriesModule } from './categories/categories.module.js';

const environment= process.env.NODE_ENV || "local"

@Module({
  imports: [UsersModule, ProductModule,ServeStaticModule.forRoot({
    rootPath: join(import.meta.dirname, '..', 'public'),
  }),
ConfigModule.forRoot({
  isGlobal:true,
  envFilePath:[`.env.${environment}`,
  ".env"]
}),
CoursesModule,
CategoriesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer:MiddlewareConsumer){
    consumer
    .apply(LoggerMiddleware)
    // .forRoutes('users')
    .forRoutes({
      path:"users",
      method:RequestMethod.POST
    })
  }
}
