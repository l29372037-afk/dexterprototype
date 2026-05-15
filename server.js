import { handler } from './build/handler.js';
import { createServer } from 'node:http';
import httpProxy from 'http-proxy';

const port = process.env.PORT || 3000;
const sipTarget = process.env.SIP_WS_TARGET || 'wss://localhost';

const proxy = httpProxy.createProxyServer({
	target: sipTarget,
	ws: true,
	changeOrigin: true,
	secure: true
});

proxy.on('error', (err) => {
	console.error('[sip-ws proxy]', err.message);
});

const server = createServer((req, res) => {
	handler(req, res);
});

server.on('upgrade', (req, socket, head) => {
	if (req.url === '/sip-ws') {
		req.url = '/ws';
		proxy.ws(req, socket, head);
	} else {
		socket.destroy();
	}
});

server.listen(port, () => {
	console.log(`Listening on http://localhost:${port}`);
});
