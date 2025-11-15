import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface PaginationQuery {
  page: number;
  limit: number;
}

export const Pagination = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): PaginationQuery => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const page = Math.max(1, parseInt(request.query.page as string) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(request.query.limit as string) || 10),
    );

    return { page, limit };
  },
);
