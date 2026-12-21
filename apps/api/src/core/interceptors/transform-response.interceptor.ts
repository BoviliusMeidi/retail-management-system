import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { ApiSuccessResponse, APP_CODES } from "@repo/shared";
import { map, Observable } from "rxjs";
import { RequestContext } from "../context/request-context.js";
import { APP_MESSAGES } from "../constants/app-messages.js";

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<T, ApiSuccessResponse<T>> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiSuccessResponse<T>> {
        if(context.getType() !== 'http') return next.handle() as unknown as Observable<ApiSuccessResponse<T>>;
        return next.handle().pipe(map((data) => ({
            meta: {
                success: true,
                message: APP_MESSAGES.COMMON_SUCCESS,
                code: APP_CODES.SUCCESS,
                timestamp: new Date().toISOString(),
                traceId: RequestContext.getTraceId(),
            },
            data: (data === undefined ? null : data) as T,
            error: null,
        })));
    }
}