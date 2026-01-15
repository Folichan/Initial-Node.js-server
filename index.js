const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (pathname === '/static') {
    res.writeHead(200);
    res.end(JSON.stringify({
      header: "Hello.",
      body: "Octagon NodeJS Test"
    }));
    return;
  }

  // http://localhost:3000/dynamic?a=1&b=2&c=3
  if (pathname === '/dynamic') {
    const a = Number(query.a);
    const b = Number(query.b);
    const c = Number(query.c);

    if (!a || !b || !c) {
      res.writeHead(400);
      res.end(JSON.stringify({
        header: "Error"
      }));
      return;
    }

    const result = (a * b * c) / 3;

    res.writeHead(200);
    res.end(JSON.stringify({
      header: "Calculated",
      body: String(result)
    }));
    return;
  }

  // Всё остальное
  res.writeHead(404);
  res.end(JSON.stringify({
    header: "Not Found"
  }));
});

server.listen(3000, () => {
  console.log('Сервер запущен. Адрес: http://localhost:3000/');
});
