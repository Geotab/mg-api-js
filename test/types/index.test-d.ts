import GeotabApi, {
    AuthResult,
    Credentials,
    CredentialStore,
    FullResponse,
    GeotabApiError,
    GeotabApiErrorData,
    GeotabApiInnerError,
    GeotabApiOptions,
    GeotabAuthentication,
    MultiCallEntry,
    StoredCredentials
} from '../../index';
import GeotabApiCjs = require('../../index');

// Verify CJS and ESM default import refer to the same constructor type
const sameCtor: typeof GeotabApi = GeotabApiCjs;
void sameCtor;

// Password authentication (with and without path)
const passwordAuthNoPath: GeotabAuthentication = {
    credentials: {
        database: 'demo',
        userName: 'user@example.com',
        password: 'secret'
    }
};

const passwordAuthWithPath: GeotabAuthentication = {
    credentials: {
        database: 'demo',
        userName: 'user@example.com',
        password: 'secret'
    },
    path: 'my.geotab.com'
};

// Session authentication requires path
const sessionAuth: GeotabAuthentication = {
    credentials: {
        database: 'demo',
        userName: 'user@example.com',
        sessionId: 'session-123'
    },
    path: 'my.geotab.com'
};

// @ts-expect-error sessionId authentication requires path
const invalidSessionAuth: GeotabAuthentication = {
    credentials: {
        database: 'demo',
        userName: 'user@example.com',
        sessionId: 'session-123'
    }
};
void invalidSessionAuth;

const mixedCredsNoPath = {
    credentials: {
        database: 'demo',
        userName: 'user@example.com',
        password: 'secret',
        sessionId: 'session-123'
    }
};
// @ts-expect-error PasswordCredentials rejects sessionId without path
const invalidMixedAuth: GeotabAuthentication = mixedCredsNoPath;
void invalidMixedAuth;

// Custom synchronous CredentialStore
let stored: StoredCredentials | false = false;
const customStore: CredentialStore = {
    get() {
        return stored;
    },
    set(credentials, server) {
        stored = { credentials, server };
    },
    clear() {
        stored = false;
    }
};

const options: GeotabApiOptions = {
    rememberMe: true,
    timeout: 30,
    newCredentialStore: customStore,
    fullResponse: false
};

const api1 = new GeotabApi(passwordAuthNoPath);
const api2 = new GeotabApi(passwordAuthWithPath, options);
const api3 = new GeotabApiCjs(sessionAuth, { rememberMe: false, fullResponse: true });
void api1;
void api2;

// authenticate: Promise and callback overloads
async function testAuthenticate(): Promise<void> {
    const auth: AuthResult = await api1.authenticate();
    const sessionId: string = auth.credentials.sessionId;
    const serverPath: string = auth.path;
    void sessionId;
    void serverPath;

    const fullAuth: FullResponse<AuthResult> = await api3.authenticate();
    void fullAuth.data.result?.credentials.sessionId;

    await api1.authenticate(
        (result) => {
            const id: string = result.credentials.sessionId;
            void id;
        },
        (message, error) => {
            const msg: string = message;
            const err: GeotabApiError | Error = error;
            void msg;
            void err;
        }
    );

    await api3.authenticate(
        (result) => {
            const id: string = result.credentials.sessionId;
            void id;
        },
        (message, error) => {
            void message;
            void error;
        }
    );

    // @ts-expect-error callbackSuccess requires callbackError
    await api1.authenticate((result) => {
        void result;
    });
}
void testAuthenticate;

// call: Promise and callback overloads (generic and untyped)
interface Device {
    id: string;
    name: string;
}

interface DeviceGetParams {
    typeName: 'Device';
    resultsLimit?: number;
}

async function testCall(): Promise<void> {
    const devices: Device[] = await api1.call<Device[]>('Get', {
        typeName: 'Device',
        resultsLimit: 10
    });
    void devices;

    const ifaceParams: DeviceGetParams = {
        typeName: 'Device',
        resultsLimit: 5
    };
    const ifaceDevices: Device[] = await api1.call<Device[]>('Get', ifaceParams);
    void ifaceDevices;

    const version: string = await api1.call<string>('GetVersion', {});
    void version;

    // @ts-expect-error call() requires params
    await api1.call('GetVersion');

    // @ts-expect-error call() callback overload rejects undefined params
    await api1.call('GetVersion', undefined, () => {}, () => {});

    const rawResponse: FullResponse<Device[]> = await api3.call<Device[]>('Get', {
        typeName: 'Device'
    });
    void rawResponse.data.result;

    await api1.call<Device[]>(
        'Get',
        { typeName: 'Device' },
        (result) => {
            const first: Device | undefined = result[0];
            void first;
        },
        (message, error) => {
            void message;
            void error;
        }
    );

    await api3.call<Device[]>(
        'Get',
        { typeName: 'Device' },
        (result) => {
            const first: Device | undefined = result[0];
            void first;
        },
        (message, error) => {
            void message;
            void error;
        }
    );

    // @ts-expect-error callbackSuccess requires callbackError
    await api1.call('Get', { typeName: 'Device' }, () => {});
}
void testCall;

// multiCall: Promise and callback overloads
async function testMultiCall(): Promise<void> {
    const ifaceParams: DeviceGetParams = {
        typeName: 'Device',
        resultsLimit: 5
    };
    const calls: MultiCallEntry[] = [
        ['GetCountOf', { typeName: 'Device' }],
        ['Get', ifaceParams]
    ];

    const counts: [number, number] = await api1.multiCall<[number, number]>(calls);
    void counts;

    const fullCounts: FullResponse<[number, number]> = await api3.multiCall<[number, number]>(calls);
    void fullCounts.data.result;

    const defaultResult: unknown[] = await api1.multiCall([
        ['Get', ifaceParams],
        ['GetVersion']
    ]);
    void defaultResult;

    await api1.multiCall<[number, number]>(
        calls,
        (result) => {
            const deviceCount: number = result[0];
            void deviceCount;
        },
        (message, error) => {
            void message;
            void error;
        }
    );

    await api3.multiCall<[number, number]>(
        calls,
        (result) => {
            const deviceCount: number = result[0];
            void deviceCount;
        },
        (message, error) => {
            void message;
            void error;
        }
    );

    // @ts-expect-error callbackSuccess requires callbackError
    await api1.multiCall(calls, () => {});
}
void testMultiCall;

// getSession: Promise, 1-arg callback, 2-arg legacy callback, newSession flag
async function testGetSession(): Promise<void> {
    const session: AuthResult = await api1.getSession();
    void session.credentials.database;

    const freshSession: AuthResult = await api1.getSession(undefined, true);
    void freshSession.path;

    await api1.getSession((result) => {
        const db: string = result.credentials.database;
        const p: string = result.path;
        void db;
        void p;
    });

    await api1.getSession((credentials: Credentials, server: string) => {
        const user: string = credentials.userName;
        const srv: string = server;
        void user;
        void srv;
    }, true);

    const fullSession: FullResponse<AuthResult> = await api3.getSession();
    void fullSession.data.result?.credentials.database;

    const fullFreshSession: FullResponse<AuthResult> = await api3.getSession(undefined, true);
    void fullFreshSession.data.result?.path;

    await api3.getSession((result: FullResponse<AuthResult>) => {
        const db: string | undefined = result.data.result?.credentials.database;
        void db;
    });
}
void testGetSession;

// forget
async function testForget(): Promise<void> {
    const refreshed: AuthResult = await api1.forget();
    void refreshed.credentials.sessionId;

    const fullRefreshed: FullResponse<AuthResult> = await api3.forget();
    void fullRefreshed.data.result?.credentials.sessionId;
}
void testForget;

// GeotabApiError inner errors have optional data
function testInnerErrors(): void {
    const innerWithoutData: GeotabApiInnerError = {
        name: 'InvalidUserException',
        message: 'Incorrect login credentials'
    };
    const innerWithData: GeotabApiInnerError = {
        name: 'DbUnavailableException',
        message: 'Database unavailable',
        data: { type: 'DbUnavailableException' }
    };
    const apiError: GeotabApiError = {
        name: 'JSONRPCError',
        message: 'Incorrect login credentials',
        code: -32000,
        data: { type: 'InvalidUserException' },
        errors: [innerWithoutData, innerWithData]
    };
    const maybeData: GeotabApiErrorData | undefined = apiError.errors?.[0].data;
    void maybeData;
    if (apiError.errors) {
        // @ts-expect-error inner error data is optional
        const unsafeType: string = apiError.errors[0].data.type;
        void unsafeType;
    }
}
void testInnerErrors;
