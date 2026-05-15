<script>
	import { enhance } from '$app/forms';
	import { PREFIX, sanitizeSuffix } from '$lib/phonePrefix.js';

	export let callerId = '';

	/** @type {boolean} */
	export let callerIdConfirmed = false;

	/** @type {string | null} */
	let error = null;
	let saving = false;

	$: callerSuffix = callerId.startsWith(PREFIX) ? callerId.slice(PREFIX.length) : '';

	/** @param {Event} e */
	function onCallerIdInput(e) {
		const el = /** @type {HTMLInputElement} */ (e.currentTarget);
		callerId = PREFIX + sanitizeSuffix(el.value);
	}
</script>

<div class="flex w-full flex-col rounded-2xl border border-[#1a2030] bg-[#0b1018] shadow-2xl">
	<!-- Header -->
	<div class="space-y-1 px-6 pt-5 pb-4">
		<p class="text-[11px] font-semibold uppercase tracking-widest text-gray-500">Plan SIP (Ruta)</p>
		<h2 class="text-lg font-bold text-gray-100">Spain CLI</h2>
		<p class="text-sm text-gray-500">Determines call rates and destinations</p>
	</div>

	<hr class="border-[#1e2a3a]" />

	<!-- Settings -->
	<form
		method="POST"
		action="?/updateCallerId"
		use:enhance={() => {
			saving = true;
			error = null;
			return async ({ result, update }) => {
				saving = false;
				if (result.type === 'success' && result.data) {
					const d = /** @type {{ callerIdOk?: boolean, callerIdValue?: string }} */ (result.data);
					if (d.callerIdOk && d.callerIdValue) {
						callerId = d.callerIdValue;
						callerIdConfirmed = true;
						try { localStorage.setItem('sip_callerid', d.callerIdValue); } catch {}
					}
				} else if (result.type === 'failure' && result.data) {
					const d = /** @type {{ callerIdError?: string }} */ (result.data);
					error = d.callerIdError ?? 'Error desconocido';
				}
				await update({ reset: false });
			};
		}}
		class="space-y-4 px-6 pt-5 pb-6"
	>
		<p class="text-xs font-semibold uppercase tracking-widest text-gray-400">Settings</p>

		<div class="space-y-1.5">
			<label for="sip-caller-id" class="block text-sm text-gray-400">Caller ID</label>
			<div class="flex items-center rounded-lg border border-[#1e2a3a] bg-[#111824] focus-within:border-[#2a3a50]">
				<span class="pointer-events-none select-none pl-4 font-mono text-sm text-gray-100">{PREFIX}</span>
				<input
					id="sip-caller-id"
					name="sip_callerid_suffix"
					value={callerSuffix}
					on:input={onCallerIdInput}
					placeholder=" Número"
					class="w-full bg-transparent py-3 pr-4 font-mono text-sm text-gray-100 outline-none placeholder-gray-600"
				/>
			</div>
			<input type="hidden" name="sip_callerid" value={callerId} />
		</div>

		{#if error}
			<p class="rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">{error}</p>
		{/if}

		{#if callerIdConfirmed}
			<p class="flex items-center gap-1.5 text-xs text-emerald-400">
				<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
				Caller ID configurado
			</p>
		{/if}

		<button
			type="submit"
			disabled={saving || callerSuffix.length === 0}
			class="w-full rounded-lg border border-[#1e2a3a] bg-[#151d2a] px-4 py-2.5 text-sm font-medium text-gray-200 transition-colors hover:bg-[#1c2738] disabled:cursor-not-allowed disabled:opacity-40"
		>
			{saving ? 'Guardando…' : 'Guardar Caller ID'}
		</button>
	</form>
</div>
