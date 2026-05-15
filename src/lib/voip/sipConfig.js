/**
 * Configuración interna SIP/WebRTC.
 * websocketUrl apunta al proxy /sip-ws tanto en desarrollo como en producción.
 */
export const SIP_CONFIG = {
	websocketUrl: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sip-ws`,
	domain: 'connect.skytelecom.io',
	username: import.meta.env.VITE_SIP_USERNAME ?? 'CAMBIAR_EN_ENV',
	password: import.meta.env.VITE_SIP_PASSWORD ?? 'CAMBIAR_EN_ENV'
};
