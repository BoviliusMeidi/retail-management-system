import { Global, Module } from "@nestjs/common";
import { AppLoggerService } from "./logger/app-logger.service.js";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { LoggingInterceptor } from "./interceptors/logging.interceptor.js";
import { TransformResponseInterceptor } from "./interceptors/transform-response.interceptor.js";
import { HttpExceptionFilter } from "./filters/http-exception.filter.js";

@Global()
@Module({
    providers: [
        AppLoggerService,
        {
            provide: APP_INTERCEPTOR,
            useClass: LoggingInterceptor,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: TransformResponseInterceptor,
        },
        {
            provide: APP_FILTER,
            useClass: HttpExceptionFilter,
        },
    ],
    exports: [AppLoggerService],
})
export class CoreModule {}