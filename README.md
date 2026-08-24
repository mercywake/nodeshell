# WebShell

A minimal Linux Web Terminal built with **Node.js, Express, WebSocket, node-pty, and xterm.js**.

WebShell provides a real interactive Bash terminal directly in your browser.

## Features

* 🌐 Access a Linux terminal from your browser
* 🖥️ Terminal UI powered by `xterm.js`
* 🔌 Real-time communication over WebSocket
* 🐚 Real PTY support via `node-pty`
* 🐧 Native Linux Bash shell
* ⌨️ Interactive terminal applications
* Supports `vim`, `top`, `htop`, `python`, `ssh`, and more
* Supports terminal control characters such as `Ctrl+C`, `Ctrl+Z`, and `Ctrl+D`
* 🚀 Can be deployed behind Nginx

## Architecture

```text
                    Browser
                       │
                       │ HTTP
                       ▼
                  ┌──────────┐
                  │  Nginx   │
                  └────┬─────┘
                       │
                       ▼
                ┌──────────────┐
                │   Node.js    │
                │              │
                │   Express    │
                │      │       │
                │      └── ws  │
                └──────┬───────┘
                       │
                       ▼
                  ┌──────────┐
                  │ node-pty │
                  └────┬─────┘
                       │
                       ▼
                    /bin/bash
```

The browser-side communication looks like:

```text
xterm.js
    │
    │ WebSocket
    ▼
Node.js
    │
    ▼
node-pty
    │
    ▼
/bin/bash
```

## Requirements

* Debian / Linux
* Node.js 20+
* npm
* Python 3
* `build-essential`

Check your Node.js installation:

```bash
node -v
npm -v
```

## Installation

### 1. Install system dependencies

On Debian:

```bash
sudo apt update
sudo apt install -y build-essential python3
```

### 2. Clone the repository

```bash
git clone https://github.com/<your-username>/webshell.git
cd webshell
```

### 3. Install Node.js dependencies

```bash
npm install
```

The main dependencies are:

| Package    | Purpose                              |
| ---------- | ------------------------------------ |
| `express`  | HTTP web server                      |
| `ws`       | WebSocket server                     |
| `node-pty` | Creates and manages pseudo-terminals |
| `xterm.js` | Browser-based terminal emulator      |

## Run

Start the server:

```bash
node server.js
```

By default, WebShell listens on:

```text
0.0.0.0:3000
```

Open the following URL in your browser:

```text
http://<server-ip>:3000
```

For example:

```text
http://192.168.1.100:3000
```

You should now see a Linux terminal in your browser.

## Interactive Shell

WebShell provides a real interactive Bash session.

For example:

```bash
$ pwd
/home/debian

$ ls
webshell

$ cd /tmp

$ echo "Hello from WebShell"
Hello from WebShell
```

Interactive applications should also work:

```bash
vim
top
htop
python3
ssh
```

For example:

```bash
$ python3

>>> print("Hello")
Hello
```

## PTY

WebShell uses `node-pty` to create a real pseudo-terminal instead of simply executing commands with `exec()`.

A simple command execution model looks like:

```text
Node.js
   │
   ├── exec("ls")
   │
   └── stdout
```

This is not sufficient for a real interactive terminal.

WebShell instead creates:

```text
PTY
 │
 └── /bin/bash
      │
      ├── stdin
      ├── stdout
      ├── stderr
      └── terminal state
```

You can verify the PTY from the Web Terminal:

```bash
tty
```

Example:

```text
/dev/pts/0
```

You can also inspect the terminal configuration:

```bash
stty -a
```

For example:

```text
speed 38400 baud;
rows 24;
columns 80;
```

This confirms that the browser terminal is connected to a real Linux pseudo-terminal.

## WebSocket

The terminal uses WebSocket for bidirectional communication.

```text
Browser
   │
   │ keyboard input
   ▼
WebSocket
   │
   ▼
node-pty
   │
   ▼
Bash
```

Shell output travels in the opposite direction:

```text
Bash
   │
   ▼
node-pty
   │
   ▼
WebSocket
   │
   ▼
xterm.js
```

This allows the terminal to behave like a normal interactive shell rather than a collection of HTTP command requests.

## Nginx

WebShell can be deployed behind Nginx as a reverse proxy.

Node.js can continue listening on port `3000`:

```text
127.0.0.1:3000
```

Example Nginx configuration:

```nginx
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;

        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /terminal {
        proxy_pass http://127.0.0.1:3000;

        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

The `/terminal` endpoint is used for the WebSocket connection.

## Project Structure

```text
webshell/
├── package.json
├── package-lock.json
├── server.js
└── public/
    └── index.html
```

## Security

> ⚠️ **WebShell currently has no authentication or access control.**

Anyone who can access the WebShell endpoint can potentially obtain a shell with the privileges of the Node.js process.

The current version is intended for:

* Local development
* LAN environments
* Trusted networks
* Learning and experimentation

**Do not expose the current version directly to the public Internet.**

For a production deployment, consider adding:

* Authentication
* HTTPS / WSS
* Access control
* Session management
* Rate limiting
* Audit logging
* Restricted service users
* Process isolation

## Why WebSocket?

A terminal is a persistent, bidirectional communication channel.

```text
Browser ─────────────────────→ Shell
         keyboard input

Browser ←───────────────────── Shell
         terminal output
```

WebSocket is a natural fit for this communication model because both sides can send data at any time without repeatedly creating HTTP requests.

## Why PTY?

A normal command execution API is designed for short-lived commands:

```js
exec("ls");
```

A terminal requires a persistent interactive process:

```text
PTY
 │
 └── Bash
      │
      ├── stdin
      ├── stdout
      ├── stderr
      └── terminal state
```

PTY support is what allows applications such as `vim`, `top`, `ssh`, and Python's interactive interpreter to behave correctly.

## Roadmap

WebShell is intentionally minimal at the moment.

Possible future improvements:

* [ ] Terminal resize
* [ ] Automatic terminal size synchronization
* [ ] Local xterm.js assets instead of CDN
* [ ] systemd service
* [ ] Multiple terminal sessions
* [ ] Authentication
* [ ] HTTPS / WSS
* [ ] SSH terminal
* [ ] Docker container terminal
* [ ] Session management
* [ ] File manager

## License

MIT
