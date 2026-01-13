const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>Привет, Октагон!</h1>');
  }
});

server.listen(3000, () => {
  console.log('Сервер запущен. Адрес: http://localhost:3000/');
});
