const assert = require('chai').assert;
const { EventEmitter } = require('events');
const https = require('https');
const HttpCall = require('../../lib/HttpCall.js').default;

function fakeRequest() {
    const req = new EventEmitter();
    req.write = () => {};
    req.end = () => {};
    req.destroy = (error) => {
        if (error) {
            req.emit('error', error);
        }
    };
    return req;
}

function stubHttpsRequest(handler) {
    const original = https.request;
    https.request = (options, callback) => {
        const req = fakeRequest();
        process.nextTick(() => handler(req, callback));
        return req;
    };
    return () => {
        https.request = original;
    };
}

describe('HttpCall Node transport', () => {
    it('decodes a multi-byte character split across two chunks', async () => {
        const restore = stubHttpsRequest((req, callback) => {
            const res = new EventEmitter();
            res.complete = true;
            callback(res);

            const payload = Buffer.from(JSON.stringify({ result: { name: 'Māori Ōtautahi José' } }), 'utf8');
            const splitAt = payload.indexOf(Buffer.from('ā')) + 1;
            res.emit('data', payload.subarray(0, splitAt));
            res.emit('data', payload.subarray(splitAt));
            res.emit('end');
        });

        try {
            const call = new HttpCall('Get', 'example.com', {});
            const response = await call.send(1);
            assert.equal(response.data.result.name, 'Māori Ōtautahi José');
        } finally {
            restore();
        }
    });

    it('rejects when the connection closes before the reply is complete', async () => {
        const restore = stubHttpsRequest((req, callback) => {
            const res = new EventEmitter();
            res.complete = false;
            callback(res);
            res.emit('data', Buffer.from('{"result":', 'utf8'));
            res.emit('close');
        });

        try {
            const call = new HttpCall('Get', 'example.com', {});
            let error;
            try {
                await call.send(1);
            } catch (e) {
                error = e;
            }
            assert.instanceOf(error, Error);
            assert.equal(error.code, 'ECONNRESET');
        } finally {
            restore();
        }
    });

    it('rejects a timeout with an ETIMEDOUT code', async () => {
        const restore = stubHttpsRequest((req) => {
            process.nextTick(() => req.emit('timeout'));
        });

        try {
            const call = new HttpCall('Get', 'example.com', {});
            let error;
            try {
                await call.send(1);
            } catch (e) {
                error = e;
            }
            assert.instanceOf(error, Error);
            assert.equal(error.code, 'ETIMEDOUT');
        } finally {
            restore();
        }
    });
});
