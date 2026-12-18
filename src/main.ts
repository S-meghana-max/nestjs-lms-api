import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {ValidationPipe} from "@nestjs/common";
import { HttpExceptionFilter } from './common/filter/http-exception/http-exception.filter.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  //swagger api
  const config= new DocumentBuilder().setTitle("Swagger API implementation")
  .setDescription("First API docs")
  .setVersion("1.0")
  .build();
  const document= SwaggerModule.createDocument(app,config)
  SwaggerModule.setup("api-docs",app,document)

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true
  }));
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
