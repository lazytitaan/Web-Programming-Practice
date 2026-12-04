const express = require('express');
const path = require('path');
const app = express();
const parsedPort = Number(process.env.PORT);
const PORT = process.env.PORT !== undefined && process.env.PORT !== '' && !Number.isNaN(parsedPort)
    ? parsedPort
    : 3000;

// HTML 파일 전송
app.get('/', (req, res) => {
    res.status(200);
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 요청 주소와 메서드에 따라 다른 응답 전송
app.get('/home', (req, res) => {
    res.status(200);
    res.send('HOME');
});

app.get('/about', (req, res) => {
    res.status(200);
    res.send('ABOUT');
});

app.post('/about', (req, res) => {
    res.status(200);
    res.send('ABOUT - POST');
});

// GET 폼의 검색어는 req.query로 확인
app.get('/users', (req, res) => {
    res.status(200);
    res.json({ message: 'Get all users', query: req.query });
});

app.post('/users', (req, res) => {
    res.status(200);
    res.send('Create user');
});

// URL의 id 부분은 req.params로 확인
app.get(['/users/:id', '/user/:id'], (req, res) => {
    const userId = req.params.id;
    res.status(200);
    res.json({ id: userId, message: `${userId} 사용자 정보 요청` });
});

app.put('/users/:id', (req, res) => {
    res.status(200);
    res.type('text/plain');
    res.send(`${req.params.id} 사용자 정보 수정 요청`);
});

app.delete('/users/:id', (req, res) => {
    res.status(200);
    res.type('text/plain');
    res.send(`${req.params.id} 사용자 정보 삭제 요청`);
});

if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`${PORT} 포트로 서버 실행`);
    });
}

module.exports = app;
