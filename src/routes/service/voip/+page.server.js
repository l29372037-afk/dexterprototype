import { fail } from '@sveltejs/kit';
import { apiGet, apiPost, ApiError } from '$lib/server/apiClient.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ url }) {
	const page = Number(url.searchParams.get('page')) || 1;
	const limit = Number(url.searchParams.get('limit')) || 10;
	const search = url.searchParams.get('search') ?? '';
	const from = url.searchParams.get('from') ?? '';
	const to = url.searchParams.get('to') ?? '';

	const params = new URLSearchParams();
	params.set('page', String(page));
	params.set('limit', String(limit));
	if (search) params.set('search', search);
	if (from) params.set('from', from);
	if (to) params.set('to', to);

	try {
		const result = /** @type {{
			data: Array<{
				date: string,
				from: string,
				to: string,
				direction: string,
				duration: number,
				cost: string,
				status: string
			}>,
			page: number,
			limit: number,
			has_more: boolean
		}} */ (await apiGet(`usage?${params.toString()}`));

		return {
			callLogs: result.data,
			callLogPage: result.page,
			callLogLimit: result.limit,
			callLogHasMore: result.has_more,
			callLogSearch: search,
			callLogFrom: from,
			callLogTo: to,
			callLogError: null
		};
	} catch (e) {
		const msg = e instanceof ApiError ? e.message : 'Error al cargar el historial';
		return {
			callLogs: [],
			callLogPage: page,
			callLogLimit: limit,
			callLogHasMore: false,
			callLogSearch: search,
			callLogFrom: from,
			callLogTo: to,
			callLogError: msg
		};
	}
}

/** @type {import('./$types').Actions} */
export const actions = {
	updateCallerId: async ({ request }) => {
		const fd = await request.formData();
		const sipCallerid = String(fd.get('sip_callerid') ?? '').trim();

		if (!sipCallerid || sipCallerid.length < 3) {
			return fail(400, { callerIdError: 'Introduce un Caller ID válido.', callerIdOk: false });
		}

		try {
			const result = /** @type {{ status: string, sip_callerid: string }} */ (
				await apiPost('voip/account/update', { sip_callerid: sipCallerid })
			);
			return { callerIdOk: true, callerIdValue: result.sip_callerid, callerIdError: null };
		} catch (e) {
			const msg = e instanceof ApiError ? e.message : 'Error al actualizar Caller ID';
			return fail(500, { callerIdError: msg, callerIdOk: false });
		}
	}
};
