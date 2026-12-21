import { Injectable, NestMiddleware } from "@nestjs/common";
import { TRACE_ID_HEADER } from "@repo/shared";
import { randomUUID } from "crypto";
import { Request, Response, NextFunction } from "express";
import { RequestContext } from "../context/request-context.js";

@Injectable()
export class TraceMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction): void {
        const incomingTraceId = req.headers[TRACE_ID_HEADER];
        const traceId = typeof incomingTraceId === 'string' && incomingTraceId.trim().length > 0 ? incomingTraceId.trim() : randomUUID();

        res.setHeader(TRACE_ID_HEADER, traceId);

        RequestContext.run({traceId}, () => {
            next();
        });
    }
}