<script>
	const serviceName = 'Dexter';
</script>

<svelte:head>
	<title>Inicio — {serviceName}</title>
</svelte:head>

<div class="mx-auto max-w-2xl space-y-6">
	<h1 class="text-balance text-2xl font-semibold leading-snug text-gray-800 dark:text-gray-100 sm:text-3xl">
		¡Bienvenido a{' '}
		<span
			class="bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-sm dark:from-emerald-400 dark:via-teal-400 dark:to-sky-400 sm:text-4xl"
		>
			{serviceName}
		</span>
		{' '}
	</h1>

	<div
		class="space-y-4 rounded-xl border border-gray-200 bg-white p-6 text-gray-700 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
	>
		<p class="leading-relaxed">
			Nuestra infraestructura de llamadas ya es totalmente operativa, aunque todavía estamos retocando la
			interfaz. Al estar en fase de construcción, es posible que encuentres algún pequeño error visual o
			técnico. Si algo no va perfecto, ¡tu feedback es nuestro mejor aliado para mejorar!
		</p>
	</div>
</div>
