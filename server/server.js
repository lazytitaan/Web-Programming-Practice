const http = require("http");
const fs = require("fs");
const parsedPort = Number(process.env.PORT);
const port = process.env.PORT !== undefined && process.env.PORT !== '' && !Number.isNaN(parsedPort)
    ? parsedPort
    : 3000;

const server = http.createServer((req, res) => {
    console.log('요청 생성');
    console.log(req.method);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');

    const method = req.method;
    const url = req.url.split('?')[0];

    if (method === 'GET' && url === '/') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        const readStream = fs.createReadStream(__dirname + '/index.html');
        readStream.on('error', () => {
            res.statusCode = 500;
            res.end('파일을 읽을 수 없습니다.');
        });
        readStream.pipe(res);
    } else if (method === 'GET' && url === '/home') {
        res.statusCode = 200;
        res.end('HOME');
    } else if (method === 'GET' && url === '/about') {
        res.statusCode = 200;
        res.end('ABOUT');
    } else {
        res.statusCode = 404;
        res.end('not found');
    }
});

if (require.main === module) {
    server.listen(port, "0.0.0.0", () => {
        console.log(`${port}번 포트에서 서버 실행 중`);
    });
}

module.exports = server;
