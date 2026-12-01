import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { getFrontendOrigin } from '../../../common/security/frontend-origin.js';

@Injectable()
export class FrontendOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: { origin?: string } }>();
    if (request.headers.origin !== getFrontendOrigin()) {
      throw new ForbiddenException('Request origin is not allowed.');
    }
    return true;
  }
}
