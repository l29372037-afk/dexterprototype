<script>
	import { createEventDispatcher } from 'svelte';

	const dispatch = createEventDispatcher();

	/** @type {{ id: string, time: string, state: string, detail?: string }[]} */
	export let entries = [];

	function clear() {
		dispatch('clear');
	}
</script>

<div class="flex w-full flex-col rounded-2xl border border-[#1a2030] bg-[#0b1018] shadow-2xl">
	<div class="flex items-start justify-between gap-3 px-6 pt-5 pb-4">
		<div class="space-y-1">
			<p class="text-[11px] font-semibold uppercase tracking-widest text-gray-500">Registro</p>
			<h2 class="text-lg font-bold text-gray-100">Eventos de llamada</h2>
			<p class="text-sm text-gray-500">Estados SIP y sesión (más recientes arriba)</p>
		</div>
		<button
			type="button"
			on:click={clear}
			disabled={entries.length === 0}
			class="shrink-0 rounded-lg border border-[#1e2a3a] bg-[#111824] px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:border-[#2a3a50] hover:bg-[#151d2a] disabled:cursor-not-allowed disabled:opacity-40"
		>
			Limpiar
		</button>
	</div>

	<hr class="border-[#1e2a3a]" />

	<div class="max-h-64 overflow-y-auto px-6 py-4">
		{#if entries.length === 0}
			<p class="font-mono text-xs text-gray-600">Sin eventos todavía.</p>
		{:else}
			<ul class="space-y-2">
				{#each entries as entry (entry.id)}
					<li class="border-b border-[#1e2a3a]/60 pb-2 font-mono text-[11px] leading-relaxed text-gray-400 last:border-0 last:pb-0">
						<span class="text-gray-500">{entry.time}</span>
						<span class="ml-2 text-emerald-400/90">{entry.state}</span>
						{#if entry.detail}
							<span class="ml-2 text-gray-500">{entry.detail}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</div>
