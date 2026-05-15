import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const sipWsTarget = env.SIP_WS_TARGET || 'wss://localhost';

	return {
		plugins: [sveltekit()],
		server: {
			proxy: {
				'/sip-ws': {
					target: sipWsTarget,
					ws: true,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/sip-ws/, '/ws'),
					secure: true
				}
			}
		}
	};
});

