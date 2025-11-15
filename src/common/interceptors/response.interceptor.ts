import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface IResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  errors?: Array<{ field: string; message: string }>;
}

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, IResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        // Jika response sudah punya pagination
        if (data?.pagination) {
          return {
            success: true,
            code: context.switchToHttp().getResponse().statusCode || 200,
            message: data.message || 'Success',
            data: data.data || [],
            pagination: data.pagination,
          };
        }

        // Response tanpa pagination
        return {
          success: true,
          code: context.switchToHttp().getResponse().statusCode || 200,
          message: data?.message || 'Success',
          data: data?.data || data || null,
        };
      }),
    );
  }
}
