import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { AppLoggerService } from "../logger/app-logger.service.js";
import { Request, Response } from "express";
import { RequestContext } from "../context/request-context.js";
import { ApiErrorResponse, APP_CODES, AppCode } from "@repo/shared";
import { sanitizePayload } from "../logger/log-sanitizer.js";
import { appConfig } from "../config/app.config.js";
import { APP_MESSAGES } from "../constants/app-messages.js";

const STATUS_MAP: Partial<Record<number, { code: AppCode, message: string }>> = {
    [HttpStatus.BAD_REQUEST]: {
        code: APP_CODES.BAD_REQUEST,
        message: 'Invalid request parameters.',
    },
    [HttpStatus.UNAUTHORIZED]: {
        code: APP_CODES.UNAUTHORIZED,
        message: 'Authentication is required to access this resource.',
    },
    [HttpStatus.FORBIDDEN]: {
        code: APP_CODES.FORBIDDEN,
        message: 'You do not have permission to perform this action.',
    },
    [HttpStatus.NOT_FOUND]: {
        code: APP_CODES.NOT_FOUND,
        message: 'The requested resource was not found.',
    },
    [HttpStatus.CONFLICT]: {
        code: APP_CODES.CONFLICT,
        message: 'The request conflicts with existing data.'
    },
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    constructor(
        private readonly logger: AppLoggerService,
    ) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const req = ctx.getRequest<Request>();
        const res = ctx.getResponse<Response>();

        const traceId = RequestContext.getTraceId();
        const errorOrigin = RequestContext.getErrorOrigin();

        const {statusCode, code, message, errorName, details, stack} = this.extractExceptionInfo(exception);
        const logMeta = {
            method: req.method,
            path: req.originalUrl,
            statusCode,
            code,
            ...(errorOrigin ? { errorOrigin } : {}),
            input: sanitizePayload({
                params: req.params,
                query: req.query,
                body: req.body,
            }),
        };

        const logContext = errorOrigin?.origin ?? 'HttpExceptionFilter';

        if (statusCode >= 500) {
        this.logger.error(
            `${req.method} ${req.originalUrl} ${statusCode} - ${message}`,
            stack,
            logMeta,
            logContext,
        );
        } else {
        this.logger.warn(
            `${req.method} ${req.originalUrl} ${statusCode} - ${message}`,
            logMeta,
            logContext,
        );
        }

        const responseBody: ApiErrorResponse = {
            meta: {
                success: false,
                message: statusCode >= 500 && appConfig.isProd? APP_MESSAGES.COMMON_INTERNAL_ERROR : message,
                code,
                timestamp: new Date().toISOString(),
                traceId,
            },
            data: null,
            error: {
                name: errorName,
                ...(details !== undefined ? { details } : {}),
            },
        };

        res.status(statusCode).json(responseBody);
    }

    private extractExceptionInfo(exception: unknown): {
        statusCode: number;
        code: AppCode;
        message: string;
        errorName: string;
        details?: unknown;
        stack?: string;
    } {
        if (exception instanceof HttpException) {
        const statusCode = exception.getStatus();
        const response = exception.getResponse();
        const mapped = STATUS_MAP[statusCode];

        if (typeof response === 'string') {
            return {
            statusCode,
            code: mapped?.code ?? APP_CODES.INTERNAL_ERROR,
            message: response,
            errorName: exception.name,
            stack: exception.stack,
            };
        }

        const resObj = response as Record<string, unknown>;
        const rawMessage = resObj.message;
        const isValidationArray = Array.isArray(rawMessage);

        return {
            statusCode,
            code: isValidationArray
            ? APP_CODES.VALIDATION_ERROR
            : (mapped?.code ?? APP_CODES.INTERNAL_ERROR),
            message: isValidationArray
            ? APP_MESSAGES.COMMON_BAD_REQUEST
            : typeof rawMessage === 'string'
                ? rawMessage
                : mapped?.message ?? APP_MESSAGES.COMMON_INTERNAL_ERROR,
            errorName:
            typeof resObj.error === 'string' ? resObj.error : exception.name,
            details: isValidationArray ? rawMessage : undefined,
            stack: exception.stack,
        };
        }

        if (exception instanceof Error) {
        return {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            code: APP_CODES.INTERNAL_ERROR,
            message: exception.message || APP_MESSAGES.COMMON_INTERNAL_ERROR,
            errorName: 'InternalServerError',
            stack: exception.stack,
        };
        }

        return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        code: APP_CODES.INTERNAL_ERROR,
        message: APP_MESSAGES.COMMON_INTERNAL_ERROR,
        errorName: 'InternalServerError',
        };
    }
}