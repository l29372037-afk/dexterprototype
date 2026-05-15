<script>
	import { onMount, onDestroy } from 'svelte';
	import VoipDialer from '$lib/components/VoipDialer.svelte';
	import SipPlanPanel from '$lib/components/SipPlanPanel.svelte';
	import VoipCallEventLog from '$lib/components/VoipCallEventLog.svelte';
	import CallLogTable from '$lib/components/CallLogTable.svelte';
	import {
		sipState,
		sipDetail,
		dialerLineStatus,
		dialerSessionStatus,
		callLogEntries,
		attachAudioElement,
		detachAudioElement,
		call as sipCall,
		hangup as sipHangup,
		clearLog
	} from '$lib/voip/sipRuntime.js';

	/** @type {import('./$types').PageData} */
	export let data;

	let callerId = '';
	let callerIdConfirmed = false;

	/** @type {HTMLAudioElement} */
	let remoteAudio;

	onMount(() => {
		if (remoteAudio) attachAudioElement(remoteAudio);

		try {
			const stored = localStorage.getItem('sip_callerid');
			if (stored && stored.length > 2) {
				callerId = stored;
				callerIdConfirmed = true;
			}
		} catch {}
	});

	onDestroy(() => {
		detachAudioElement();
	});

	/** @param {CustomEvent<{ destination: string }>} e */
	function handleCall(e) {
		sipCall(e.detail.destination);
	}

	function handleHangup() {
		sipHangup();
	}
</script>

<svelte:head>
	<title>VOIP — Servicio</title>
</svelte:head>

<audio bind:this={remoteAudio} autoplay playsinline class="hidden" />

<div class="space-y-6">
	<h1 class="text-2xl font-bold text-gray-900 dark:text-white">VOIP</h1>

	{#if $sipDetail && ['reg_failed', 'failed'].includes($sipState)}
		<div class="mx-auto max-w-[360px] rounded-lg border border-red-900/40 bg-red-950/30 px-4 py-2 text-sm text-red-300">
			{$sipDetail}
		</div>
	{/if}

	<div
		class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_1fr_2fr] lg:gap-6 xl:gap-8 2xl:gap-10"
	>
		<!-- Columna 1: dialer -->
		<div class="flex min-w-0 w-full justify-center lg:block">
			<VoipDialer
				{callerId}
				{callerIdConfirmed}
				lineStatus={$dialerLineStatus}
				sessionStatus={$dialerSessionStatus}
				on:call={handleCall}
				on:hangup={handleHangup}
			/>
		</div>

		<!-- Columna 2: plan SIP + registro de eventos en vivo -->
		<div class="flex min-w-0 w-full max-w-[460px] flex-col space-y-4 lg:max-w-none">
			<SipPlanPanel bind:callerId bind:callerIdConfirmed />
			<VoipCallEventLog entries={$callLogEntries} on:clear={clearLog} />
		</div>

		<!-- Columna 3: historial API -->
		<div class="min-w-0 w-full lg:col-span-1">
			<CallLogTable
				logs={data.callLogs}
				currentPage={data.callLogPage}
				hasMore={data.callLogHasMore}
				search={data.callLogSearch}
				from={data.callLogFrom}
				to={data.callLogTo}
				error={data.callLogError}
			/>
		</div>
	</div>
</div>
