import GeotabApi, { AuthResult, GeotabApiOptions } from '../../index.js';

const opts: GeotabApiOptions = {
    rememberMe: false,
    timeout: 60
};

const api = new GeotabApi(
    {
        credentials: {
            database: 'demo',
            userName: 'user@example.com',
            password: 'secret'
        }
    },
    opts
);

async function checkEsm(): Promise<AuthResult> {
    return api.authenticate();
}
void checkEsm;
