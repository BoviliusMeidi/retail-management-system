import { AppCode } from "../constants/app-codes.js";

export interface ApiMeta {
    success: boolean;
    message: string;
    code: AppCode | (string & {});
    timestamp: string;
    traceId: string;
}

export interface ApiErrorDetail {
    name: string;
    details?: unknown;
}

export interface ApiSuccessResponse<T = unknown> {
    meta: ApiMeta & {success: true};
    data: T;
    error: null;
}

export interface ApiErrorResponse {
    meta: ApiMeta & {success: false};
    data: null;
    error: ApiErrorDetail;
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;