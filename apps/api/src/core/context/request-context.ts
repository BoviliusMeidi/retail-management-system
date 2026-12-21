import { AsyncLocalStorage } from "async_hooks";

export interface ErrorOriginContext {
    origin: string;
    input: unknown;
    durationMs: number;
}

export interface RequestContextStore {
    traceId: string;
    errorOrigin?: ErrorOriginContext;
}

export class RequestContext {
    private static readonly storage = new AsyncLocalStorage<RequestContextStore>();

    static run<T>(store: RequestContextStore, callback: () => T): T {
        return this.storage.run(store, callback);
    }

    static getStore(): RequestContextStore | undefined {
        return this.storage.getStore();
    }

    static getTraceId(): string {
        return this.storage.getStore()?.traceId ?? "SYSTEM";
    }

    static setErrorOrigin(context: ErrorOriginContext): void {
        const store = this.storage.getStore();
        if(store && !store.errorOrigin) {
            store.errorOrigin = context;
        }
    }

    static getErrorOrigin(): ErrorOriginContext | undefined {
        return this.storage.getStore()?.errorOrigin;
    }
}