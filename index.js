const http = require('http');
const url = require('url');
const db = require('./db');

function sendJSON(res, data) {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // HELP
  if (pathname === '/help'){{
    res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'});
    res.end(JSON.stringify({
      header: "МНЕ НУЖНА ПОМОЩЬ",
      body: "Если у вас возникли проблемы с работой, то объясню: операции CRUD выполняются через метод POST, поэтому их нельзя просто вставить в адресную строку (они не дойдут до базы). Для решения этой проблемы используйте или Postman, или curl (например: curl -X POST 'http://localhost:3000/addItem?name=Test&desc=Hello'). К getAllItems это не относится, он выполняется через GET."
    }));
    return;
  }}

  // GET ALL ITEMS
  if (pathname === '/getAllItems' && req.method === 'GET') {
    db.query('SELECT * FROM items', (err, results) => {
      if (err) return sendJSON(res, null);
      sendJSON(res, results);
    });
    return;
  }

  // ADD ITEM
  if (pathname === '/addItem' && req.method === 'POST') {
    const { name, desc } = query;

    if (!name || !desc) {
      sendJSON(res, null);
      return;
    }

    db.query(
      'INSERT INTO items (`name`, `desc`) VALUES (?, ?)',
      [name, desc],
      (err, result) => {
        if (err) return sendJSON(res, null);

        db.query(
          'SELECT * FROM items WHERE id = ?',
          [result.insertId],
          (err, rows) => {
            if (err || rows.length === 0) return sendJSON(res, {});
            sendJSON(res, rows[0]);
          }
        );
      }
    );
    return;
  }

  // DELETE ITEM
  if (pathname === '/deleteItem' && req.method === 'POST') {
    const id = Number(query.id);
    if (!id) {
      sendJSON(res, null);
      return;
    }

    db.query(
      'SELECT * FROM items WHERE id = ?',
      [id],
      (err, rows) => {
        if (err || rows.length === 0) {
          sendJSON(res, {});
          return;
        }

        db.query(
          'DELETE FROM items WHERE id = ?',
          [id],
          err => {
            if (err) return sendJSON(res, null);
            sendJSON(res, rows[0]);
          }
        );
      }
    );
    return;
  }

  // UPDATE ITEM
  if (pathname === '/updateItem' && req.method === 'POST') {
    const id = Number(query.id);
    const { name, desc } = query;

    if (!id || !name || !desc) {
      sendJSON(res, null);
      return;
    }

    db.query(
      'SELECT * FROM items WHERE id = ?',
      [id],
      (err, rows) => {
        if (err || rows.length === 0) {
          sendJSON(res, {});
          return;
        }

        db.query(
          'UPDATE items SET `name` = ?, `desc` = ? WHERE id = ?',
          [name, desc, id],
          err => {
            if (err) return sendJSON(res, null);

            db.query(
              'SELECT * FROM items WHERE id = ?',
              [id],
              (err, updated) => {
                if (err || updated.length === 0) return sendJSON(res, {});
                sendJSON(res, updated[0]);
              }
            );
          }
        );
      }
    );
    return;
  }

  sendJSON(res, { error: 'Не найдено?' });
});

server.listen(3000, () => {
  console.log('Сервер запущен. Адрес: http://localhost:3000/');
});
