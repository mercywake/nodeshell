const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const pty = require('node-pty');

const app = express();
const server = http.createServer(app);

const wss = new WebSocketServer({
  server,
  path: '/terminal'
});

app.use(express.static('public'));

wss.on('connection', ws => {
  console.log('WebSocket client connected');

  const shell = process.env.SHELL || '/bin/bash';

  const terminal = pty.spawn(shell, [], {
    name: 'xterm-color',
    cols: 80,
    rows: 24,
    cwd: process.env.HOME,
    env: process.env
  });

  // Shell → 浏览器
  terminal.onData(data => {
    ws.send(data);
  });

  // 浏览器 → Shell
  ws.on('message', data => {
    terminal.write(data.toString());
  });

  // 浏览器断开
  ws.on('close', () => {
    console.log('WebSocket client disconnected');
    terminal.kill();
  });

  // Shell 退出
  terminal.onExit(() => {
    if (ws.readyState === ws.OPEN) {
      ws.close();
    }
  });
});

server.listen(3000, '0.0.0.0', () => {
  console.log('Web Terminal running at http://0.0.0.0:3000');
});