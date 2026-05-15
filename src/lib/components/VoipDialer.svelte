<script>
	import { createEventDispatcher } from 'svelte';
	import { PREFIX, sanitizeSuffix } from '$lib/phonePrefix.js';

	export let callerId = '';

	/** @type {boolean} */
	export let callerIdConfirmed = false;

	/** @type {import('$lib/voip/dialerStatus.js').DialerLineStatus} */
	export let lineStatus = 'offline';

	/** @type {import('$lib/voip/dialerStatus.js').DialerSessionStatus} */
	export let sessionStatus = 'idle';

	const dispatch = createEventDispatcher();

	let suffix = '';
	$: destination = PREFIX + suffix;
	$: inCall = sessionStatus === 'outgoing' || sessionStatus === 'active';
	$: lineReady = lineStatus === 'ready';
	$: canCall = lineReady && callerIdConfirmed && suffix.length > 0;

	/** @type {{ digit: string, sub?: string }[]} */
	const keys = [
		{ digit: '1' },
		{ digit: '2', sub: 'ABC' },
		{ digit: '3', sub: 'DEF' },
		{ digit: '4', sub: 'GHI' },
		{ digit: '5', sub: 'JKL' },
		{ digit: '6', sub: 'MNO' },
		{ digit: '7', sub: 'PQRS' },
		{ digit: '8', sub: 'TUV' },
		{ digit: '9', sub: 'WXYZ' },
		{ digit: '*' },
		{ digit: '0' },
		{ digit: '#' }
	];

	/** @param {string} digit */
	function press(digit) {
		if (!inCall) suffix = sanitizeSuffix(suffix + digit);
	}

	function backspace() {
		if (!inCall) suffix = suffix.slice(0, -1);
	}

	/** @param {Event} e */
	function onSuffixInput(e) {
		if (inCall) return;
		const el = /** @type {HTMLInputElement} */ (e.currentTarget);
		suffix = sanitizeSuffix(el.value);
	}

	function handleCall() {
		if (inCall) {
			dispatch('hangup');
		} else if (suffix.length > 0) {
			dispatch('call', { destination });
		}
	}

	/** @type {Record<import('$lib/voip/dialerStatus.js').DialerSessionStatus, { label: string, color: string }>} */
	const sessionDisplay = {
		idle: { label: '', color: '' },
		outgoing: { label: 'LLAMANDO…', color: 'bg-yellow-400' },
		active: { label: 'EN LLAMADA', color: 'bg-emerald-400' }
	};

	/** @type {Record<import('$lib/voip/dialerStatus.js').DialerLineStatus, { label: string, color: string }>} */
	const lineDisplay = {
		offline: { label: 'DESCONECTADO', color: 'bg-gray-500' },
		connecting: { label: 'CONECTANDO…', color: 'bg-yellow-500' },
		ready: { label: 'LISTO', color: 'bg-emerald-500' },
		error: { label: 'ERROR DE LÍNEA', color: 'bg-red-500' },
		disconnected: { label: 'DESCONECTADO', color: 'bg-gray-500' }
	};

	$: currentState =
		sessionStatus !== 'idle'
			? sessionDisplay[sessionStatus]
			: lineDisplay[lineStatus];
</script>

<div class="dialer mx-auto flex w-full max-w-[360px] flex-col gap-4 rounded-2xl border border-[#1a2030] bg-[#0b1018] p-5 shadow-2xl">
	<!-- Status -->
	<div class="flex items-center">
		<span class="inline-flex items-center gap-1.5 rounded-full border border-[#1e2a3a] bg-[#111824] px-3 py-1 text-xs font-medium tracking-wide text-gray-300">
			<span class="inline-block h-2 w-2 rounded-full {currentState.color}"></span>
			{currentState.label}
		</span>
	</div>

	<!-- Destination input -->
	<div class="relative flex items-center rounded-xl border border-[#1e2a3a] bg-[#111824] focus-within:border-[#2a3a50]">
		<span class="pointer-events-none select-none pl-4 font-mono text-2xl tracking-wider text-gray-100">{PREFIX}</span>
		<input
			value={suffix}
			on:input={onSuffixInput}
			placeholder=" Número"
			disabled={inCall}
			class="w-full bg-transparent py-4 pr-10 font-mono text-2xl tracking-wider text-gray-100 placeholder-gray-600 outline-none disabled:opacity-50"
		/>
		{#if suffix.length > 0 && !inCall}
			<button
				type="button"
				on:click={backspace}
				class="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-gray-300"
				title="Borrar"
			>
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l7-7h11a1 1 0 011 1v12a1 1 0 01-1 1H10l-7-7z" />
				</svg>
			</button>
		{/if}
	</div>

	<!-- Caller ID -->
	<div class="flex items-center gap-2 rounded-lg border border-[#1e2a3a] bg-[#111824] px-3 py-2 text-sm text-gray-400">
		<svg class="h-4 w-4 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
		</svg>
		<span class="text-xs font-semibold uppercase tracking-wider text-gray-500">Caller ID</span>
		<span class="font-mono text-gray-200">{callerId}</span>
	</div>

	<!-- Keypad -->
	<div class="grid grid-cols-3 gap-3">
		{#each keys as key}
			<button
				type="button"
				on:click={() => press(key.digit)}
				disabled={inCall}
				class="flex flex-col items-center justify-center rounded-xl border border-[#1e2a3a] bg-[#151d2a] py-4 transition-colors hover:bg-[#1c2738] active:bg-[#243040] disabled:opacity-40"
			>
				<span class="text-2xl font-semibold leading-none text-gray-100">{key.digit}</span>
				{#if key.sub}
					<span class="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-gray-500">{key.sub}</span>
				{/if}
			</button>
		{/each}
	</div>

	<!-- Call / Hangup button -->
	{#if inCall}
		<button
			type="button"
			on:click={handleCall}
			class="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-900/50 bg-gradient-to-r from-[#2a0a0a] to-[#351010] py-4 text-lg font-semibold text-red-300 transition-colors hover:from-[#351010] hover:to-[#401515]"
		>
			<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.516l2.257-1.13a1 1 0 00.502-1.21L8.228 3.684A1 1 0 007.28 3H5z" />
			</svg>
			Colgar
		</button>
	{:else}
		<button
			type="button"
			on:click={handleCall}
			disabled={!canCall}
			class="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-900/50 bg-gradient-to-r from-[#0a2a20] to-[#0d3528] py-4 text-lg font-semibold text-emerald-300 transition-colors hover:from-[#0d3528] hover:to-[#10402f] disabled:opacity-40 disabled:cursor-not-allowed"
		>
			<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
			</svg>
			Llamar
		</button>
		{#if !callerIdConfirmed && lineReady}
			<p class="text-center text-xs text-yellow-400/80">Configura un Caller ID para poder llamar</p>
		{/if}
	{/if}
</div>
