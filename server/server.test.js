const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const server = require('./server');

describe('server 기본 HTTP 라우트 테스트', () => {
    let baseUrl;

    before(async () => {
        await new Promise((resolve) => {
            server.listen(0, '127.0.0.1', () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        await new Promise((resolve, reject) => {
            server.close((err) => (err ? reject(err) : resolve()));
        });
    });

    it('GET / 는 index.html을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/`);
        const body = await res.text();
        const expected = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

        assert.equal(res.status, 200);
        assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
        assert.equal(body, expected);
    });

    it('GET /home 는 HOME을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/home`);
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
        assert.equal(body, 'HOME');
    });

    it('GET /home?foo=bar 는 쿼리를 무시하고 HOME을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/home?foo=bar`);
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
        assert.equal(body, 'HOME');
    });

    it('GET /about 는 ABOUT을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/about`);
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
        assert.equal(body, 'ABOUT');
    });

    it('정의되지 않은 경로는 404와 not found를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/unknown`);
        const body = await res.text();

        assert.equal(res.status, 404);
        assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
        assert.equal(body, 'not found');
    });

    it('POST /home 는 404와 not found를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/home`, { method: 'POST' });
        const body = await res.text();

        assert.equal(res.status, 404);
        assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
        assert.equal(body, 'not found');
    });
});
