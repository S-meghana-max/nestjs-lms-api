import { CanActivate, ExecutionContext, HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request=context.switchToHttp().getRequest();
    const authenticate=request.headers['x-authenticated'];

    if(authenticate!=="true"){
      throw new UnauthorizedException("You are not authorized Please login")
    }
    return true;

  }
}
