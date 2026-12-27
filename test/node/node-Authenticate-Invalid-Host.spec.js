const assert = require('chai').assert;
const nock = require('nock');
const GeotabApi = require('../../dist/api.min.js');
const mocks = require('../mocks/mocks');
require('./nocks/nock');
require('source-map-support').install();

/**
 *  Tests the core functionality of failing cases
 *  Tests failures against call -> Call will be the failing point of most requests
 *  via bad args or credentials
 */
describe('User loads GeotabApi from bundle and triggers an error', async () => {
    it('Propagates exception from call that URL not found', async () => {
        const dnsError = Object.assign(new Error('getaddrinfo ENOTFOUND foo.bar.baz'), {
            code: 'ENOTFOUND',
            syscall: 'getaddrinfo',
            hostname: 'foo.bar.baz'
        });
        const scope = nock('https://foo.bar.baz/apiv1/')
            .post('/')
            .replyWithError(dnsError);

        let login = mocks.login;
        let api = new GeotabApi({
                credentials: {
                    database: login.credentials.database,
                    userName: login.credentials.userName,
                    password: login.credentials.password
                },
                path: "foo.bar.baz",
        }, {rememberMe: false})

        let result = await api.call('Get', {typeName: 'Device'})
            .then( result => result)
            .catch( err => err);
        assert.isTrue(scope.isDone(), 'Expected request to invalid host');
        assert.instanceOf(result, Error, 'Expected Error instance for invalid URL');
        assert.isTrue(result.message.includes('ENOTFOUND'), 'Expect error message for invalid URL');
    });
});
