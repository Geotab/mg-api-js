declare class GeotabApi<TFullResponse extends boolean = false> {
    /**
     * Creates a new GeotabApi instance.
     *
     * @param authentication Credentials and optional server path (path is required when authenticating with a sessionId).
     * @param options Optional wrapper configuration.
     */
    constructor(authentication: GeotabApi.GeotabAuthentication, options?: GeotabApi.GeotabApiOptions<TFullResponse>);

    /**
     * Authenticates the user against the server and returns session credentials and server path.
     */
    authenticate<T = GeotabApi.AuthResult>(): Promise<
        TFullResponse extends true ? GeotabApi.FullResponse<T> : T
    >;
    authenticate<T = GeotabApi.AuthResult>(
        callbackSuccess: GeotabApi.SuccessCallback<T>,
        callbackError: GeotabApi.ErrorCallback
    ): Promise<void>;

    /**
     * Executes a single MyGeotab API call.
     *
     * @param method MyGeotab API method name (for example, `'Get'`, `'Add'`, `'Set'`, `'Remove'`, `'GetCountOf'`).
     * @param params Parameters for the API method (pass `{}` when the method takes no parameters).
     */
    call<T = unknown>(
        method: string,
        params: GeotabApi.CallParams
    ): Promise<TFullResponse extends true ? GeotabApi.FullResponse<T> : T>;
    call<T = unknown>(
        method: string,
        params: GeotabApi.CallParams,
        callbackSuccess: GeotabApi.SuccessCallback<T>,
        callbackError: GeotabApi.ErrorCallback
    ): Promise<void>;

    /**
     * Executes multiple MyGeotab API calls in a single HTTP request.
     *
     * @param calls Array of `[method, params]` tuples to execute.
     */
    multiCall<T = unknown[]>(
        calls: ReadonlyArray<GeotabApi.MultiCallEntry>
    ): Promise<TFullResponse extends true ? GeotabApi.FullResponse<T> : T>;
    multiCall<T = unknown[]>(
        calls: ReadonlyArray<GeotabApi.MultiCallEntry>,
        callbackSuccess: GeotabApi.SuccessCallback<T>,
        callbackError: GeotabApi.ErrorCallback
    ): Promise<void>;

    /**
     * Gets a stored session or authenticates to obtain a new session.
     */
    getSession<T = GeotabApi.AuthResult>(): Promise<
        TFullResponse extends true ? GeotabApi.FullResponse<T> : T
    >;
    getSession<T = GeotabApi.AuthResult>(
        callbackSuccess: undefined,
        newSession: boolean
    ): Promise<TFullResponse extends true ? GeotabApi.FullResponse<T> : T>;
    getSession(
        callbackSuccess: GeotabApi.SessionCallback<
            TFullResponse extends true ? GeotabApi.FullResponse<GeotabApi.AuthResult> : GeotabApi.AuthResult
        >,
        newSession?: boolean
    ): Promise<void>;
    getSession(callbackSuccess: GeotabApi.LegacySessionCallback, newSession?: boolean): Promise<void>;

    /**
     * Clears stored credentials and authenticates again using the configured credentials.
     */
    forget<T = GeotabApi.AuthResult>(): Promise<
        TFullResponse extends true ? GeotabApi.FullResponse<T> : T
    >;
}

declare namespace GeotabApi {
    export interface PasswordCredentials {
        database?: string;
        userName: string;
        password: string;
        sessionId?: never;
    }

    export interface SessionCredentials {
        database: string;
        userName: string;
        sessionId: string;
        password?: string;
    }

    export interface Credentials {
        database: string;
        userName: string;
        sessionId: string;
    }

    export interface PasswordAuthentication {
        credentials: PasswordCredentials;
        path?: string;
    }

    export interface SessionAuthentication {
        credentials: SessionCredentials;
        path: string;
    }

    export type GeotabAuthentication = PasswordAuthentication | SessionAuthentication;

    export interface StoredCredentials {
        credentials: Credentials;
        server: string;
    }

    export interface CredentialStore {
        get(): StoredCredentials | false | null | undefined;
        set(credentials: Credentials, server: string): void;
        clear(): void;
    }

    export interface GeotabApiOptions<TFullResponse extends boolean = false> {
        /**
         * Determines whether authenticated credentials are persisted in the credential store.
         * @default true
         */
        rememberMe?: boolean;
        /**
         * Request timeout in seconds.
         * @default 180
         */
        timeout?: number;
        /**
         * Custom synchronous credential store replacing the default store.
         * @default false
         */
        newCredentialStore?: CredentialStore | false;
        /**
         * Disables wrapper error handling and returns the full HTTP response object
         * (`http.IncomingMessage` in Node.js or `Response` in browsers) with a `.data` property.
         * @default false
         */
        fullResponse?: TFullResponse;
    }

    export interface AuthResult {
        credentials: Credentials;
        path: string;
        securityToken?: string;
    }

    export interface GeotabApiErrorData {
        id?: string;
        index?: number;
        name?: string;
        type: string;
        requestIndex?: number;
    }

    export interface GeotabApiInnerError {
        name?: string;
        message: string;
        data?: GeotabApiErrorData;
    }

    export interface GeotabApiError {
        name?: string;
        message: string;
        code?: number;
        data: GeotabApiErrorData;
        errors?: GeotabApiInnerError[];
    }

    export interface JsonRpcResponse<T = unknown> {
        result?: T;
        error?: GeotabApiError;
        jsonrpc?: string;
    }

    export interface FullResponse<T = unknown> {
        data: JsonRpcResponse<T>;
        status?: number;
        statusText?: string;
        statusCode?: number;
        statusMessage?: string;
        [key: string]: unknown;
    }

    export type CallParams = object;

    export type MultiCallEntry = readonly [method: string, params?: CallParams];

    export type SuccessCallback<T = unknown> = (result: T) => void;

    export type ErrorCallback = (message: string, error: GeotabApiError | Error) => void;

    export type SessionCallback<T = AuthResult> = (result: T) => void;

    export type LegacySessionCallback = (credentials: Credentials, server: string) => void;
}

export = GeotabApi;
export as namespace GeotabApi;
