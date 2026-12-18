import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    console.log("before controller");
    const startTime=Date.now();
    console.log("Request started")
    return next.handle().pipe(
      // tap(()=>{
      //   console.log("After controller");
      //   const endTime=Date.now();
      //   console.log( `Request completed in ${endTime-startTime}ms`)
      // })
      map((data)=>{
        return {
          data,
          message:"after controller transfromation using intervceptor"
        }
      })
    );
  }
}
