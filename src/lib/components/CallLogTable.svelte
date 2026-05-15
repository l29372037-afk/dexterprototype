<script>
	import { page } from '$app/stores';

	/** @type {{ date: string, from: string, to: string, direction: string, duration: number, cost: string, status: string }[]} */
	export let logs = [];

	export let currentPage = 1;
	export let hasMore = false;
	export let search = '';
	export let from = '';
	export let to = '';
	/** @type {string | null} */
	export let error = null;

	let searchInput = search;
	let fromInput = from;
	let toInput = to;

	/**
	 * @param {Record<string, string | number>} params
	 */
	function buildHref(params) {
		const u = new URL($page.url);
		for (const [k, v] of Object.entries(params)) {
			if (v) u.searchParams.set(k, String(v));
			else u.searchParams.delete(k);
		}
		return u.pathname + u.search;
	}

	$: prevHref = currentPage > 1 ? buildHref({ page: currentPage - 1 }) : '';
	$: nextHref = hasMore ? buildHref({ page: currentPage + 1 }) : '';

	$: filterHref = buildHref({
		page: 1,
		search: searchInput,
		from: fromInput,
		to: toInput
	});

	/** @param {number} seconds */
	function fmtDuration(seconds) {
		const m = Math.floor(seconds / 60);
		const s = seconds % 60;
		return m > 0 ? `${m}m ${s}s` : `${s}s`;
	}

	/** @param {string} raw */
	function fmtStatus(raw) {
		if (raw.includes('ANSWER')) return 'Contestada';
		if (raw.includes('NOANSWER') || raw.includes('NO_ANSWER')) return 'Sin respuesta';
		if (raw.includes('BUSY')) return 'Ocupado';
		if (raw.includes('CANCEL')) return 'Cancelada';
		if (raw.includes('FAIL') || raw.includes('CONGESTION')) return 'Fallida';
		return raw;
	}

	/** @param {string} raw */
	function statusColor(raw) {
		if (raw.includes('ANSWER')) return 'text-emerald-400';
		if (raw.includes('BUSY')) return 'text-yellow-400';
		if (raw.includes('CANCEL')) return 'text-gray-400';
		return 'text-red-400';
	}
</script>

<div class="w-full rounded-2xl border border-[#1a2030] bg-[#0b1018] shadow-2xl">
	<!-- Header -->
	<div class="space-y-1 px-6 pt-5 pb-4">
		<p class="text-[11px] font-semibold uppercase tracking-widest text-gray-500">Historial</p>
		<h2 class="text-lg font-bold text-gray-100">Registro de llamadas</h2>
	</div>

	<hr class="border-[#1e2a3a]" />

	<!-- Filtros -->
	<form method="get" class="flex flex-wrap items-end gap-3 px-6 pt-4 pb-2">
		<div class="flex flex-col gap-1">
			<label for="cl-search" class="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Buscar</label>
			<input
				id="cl-search"
				type="text"
				bind:value={searchInput}
				placeholder="Número…"
				class="rounded-lg border border-[#1e2a3a] bg-[#111824] px-3 py-2 font-mono text-xs text-gray-100 placeholder-gray-600 outline-none focus:border-[#2a3a50]"
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="cl-from" class="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Desde</label>
			<input
				id="cl-from"
				type="date"
				bind:value={fromInput}
				class="rounded-lg border border-[#1e2a3a] bg-[#111824] px-3 py-2 text-xs text-gray-100 outline-none focus:border-[#2a3a50]"
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="cl-to" class="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Hasta</label>
			<input
				id="cl-to"
				type="date"
				bind:value={toInput}
				class="rounded-lg border border-[#1e2a3a] bg-[#111824] px-3 py-2 text-xs text-gray-100 outline-none focus:border-[#2a3a50]"
			/>
		</div>
		<a
			href={filterHref}
			data-sveltekit-noscroll
			class="rounded-lg border border-[#1e2a3a] bg-[#151d2a] px-4 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-[#1c2738]"
		>
			Filtrar
		</a>
	</form>

	<hr class="border-[#1e2a3a]" />

	<!-- Error -->
	{#if error}
		<div class="px-6 py-3">
			<p class="rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">{error}</p>
		</div>
	{/if}

	<!-- Tabla -->
	<div class="overflow-x-auto">
		<table class="w-full text-left text-xs text-gray-300">
			<thead>
				<tr class="border-b border-[#1e2a3a] text-[10px] font-semibold uppercase tracking-widest text-gray-500">
					<th class="px-6 py-3">Fecha</th>
					<th class="px-4 py-3">Origen</th>
					<th class="px-4 py-3">Destino</th>
					<th class="px-4 py-3">Dirección</th>
					<th class="px-4 py-3 text-right">Duración</th>
					<th class="px-4 py-3 text-right">Coste</th>
					<th class="px-4 py-3">Estado</th>
				</tr>
			</thead>
			<tbody>
				{#if logs.length === 0}
					<tr>
						<td colspan="7" class="px-6 py-8 text-center text-gray-600">Sin registros.</td>
					</tr>
				{:else}
					{#each logs as log}
						<tr class="border-b border-[#1e2a3a]/40 transition-colors hover:bg-[#111824]">
							<td class="whitespace-nowrap px-6 py-3 font-mono text-gray-400">{log.date}</td>
							<td class="whitespace-nowrap px-4 py-3 font-mono">{log.from}</td>
							<td class="whitespace-nowrap px-4 py-3 font-mono">{log.to}</td>
							<td class="px-4 py-3">{log.direction}</td>
							<td class="whitespace-nowrap px-4 py-3 text-right font-mono">{fmtDuration(log.duration)}</td>
							<td class="whitespace-nowrap px-4 py-3 text-right font-mono">{log.cost}€</td>
							<td class="px-4 py-3">
								<span class="font-medium {statusColor(log.status)}">{fmtStatus(log.status)}</span>
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<!-- Paginación -->
	<div class="flex items-center justify-between border-t border-[#1e2a3a] px-6 py-3">
		<span class="text-xs text-gray-500">Página {currentPage}</span>
		<div class="flex gap-2">
			{#if prevHref}
				<a
					href={prevHref}
					data-sveltekit-noscroll
					class="rounded-lg border border-[#1e2a3a] bg-[#151d2a] px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-[#1c2738]"
				>
					← Anterior
				</a>
			{/if}
			{#if nextHref}
				<a
					href={nextHref}
					data-sveltekit-noscroll
					class="rounded-lg border border-[#1e2a3a] bg-[#151d2a] px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-[#1c2738]"
				>
					Siguiente →
				</a>
			{/if}
		</div>
	</div>
</div>
