import { Injectable, Logger, NestMiddleware } from '@nestjs/common';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    console.log(`Middleware implememnted ${req.method} ${req.originalUrl} ${new Date().toISOString()}`)
    next();
  }
}
