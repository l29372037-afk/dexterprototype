import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ cookies }) {
	cookies.delete('session', { path: '/' });
	throw redirect(303, '/login');
}
