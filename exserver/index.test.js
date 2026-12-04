const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = require('./index');

describe('exserver Express 라우트 테스트', () => {
    let server;
    let baseUrl;

    before(async () => {
        await new Promise((resolve) => {
            server = app.listen(0, '127.0.0.1', () => {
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
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.equal(body, expected);
    });

    it('GET /home 는 HOME을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/home`);
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.equal(body, 'HOME');
    });

    it('GET /about 는 ABOUT을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/about`);
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.equal(body, 'ABOUT');
    });

    it('POST /about 는 ABOUT - POST를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/about`, { method: 'POST' });
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.equal(body, 'ABOUT - POST');
    });

    it('GET /users?keyword=apple 는 쿼리를 포함한 JSON을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/users?keyword=apple`);
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^application\/json/i);
        assert.deepEqual(body, {
            message: 'Get all users',
            query: { keyword: 'apple' },
        });
    });

    it('POST /users 는 Create user를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/users`, { method: 'POST' });
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.equal(body, 'Create user');
    });

    it('GET /users/:id 는 사용자 정보 JSON을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/users/apple`);
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^application\/json/i);
        assert.deepEqual(body, {
            id: 'apple',
            message: 'apple 사용자 정보 요청',
        });
    });

    it('GET /user/:id 는 사용자 정보 JSON을 반환한다', async () => {
        const res = await fetch(`${baseUrl}/user/42`);
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^application\/json/i);
        assert.deepEqual(body, {
            id: '42',
            message: '42 사용자 정보 요청',
        });
    });

    it('PUT /users/:id 는 text/plain으로 수정 메시지를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/users/42`, { method: 'PUT' });
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/plain/i);
        assert.equal(body, '42 사용자 정보 수정 요청');
    });

    it('DELETE /users/:id 는 text/plain으로 삭제 메시지를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/users/42`, { method: 'DELETE' });
        const body = await res.text();

        assert.equal(res.status, 200);
        assert.match(res.headers.get('content-type') || '', /^text\/plain/i);
        assert.equal(body, '42 사용자 정보 삭제 요청');
    });

    it('정의되지 않은 경로는 404를 반환한다', async () => {
        const res = await fetch(`${baseUrl}/unknown`);
        const body = await res.text();

        assert.equal(res.status, 404);
        assert.match(res.headers.get('content-type') || '', /^text\/html/i);
        assert.match(body, /Cannot GET \/unknown/);
    });
});
