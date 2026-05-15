<script>
	import { enhance } from '$app/forms';
	import { Alert, Button } from 'flowbite-svelte';

	/** @type {import('./$types').ActionData} */
	export let form;
</script>

<svelte:head>
	<title>Iniciar sesión</title>
</svelte:head>

<div class="flex min-h-[60vh] items-center justify-center">
	<div class="w-full max-w-sm space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
		<h1 class="text-center text-xl font-bold text-gray-900 dark:text-white">Iniciar sesión</h1>

		{#if form?.error}
			<Alert color="red">{form.error}</Alert>
		{/if}

		<form method="POST" use:enhance class="space-y-4">
			<div>
				<label for="username" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
					Usuario
				</label>
				<input
					id="username"
					name="username"
					type="text"
					autocomplete="username"
					value={form?.username ?? ''}
					required
					class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-600 focus:ring-primary-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500"
				/>
			</div>

			<div>
				<label for="password" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
					Contraseña
				</label>
				<input
					id="password"
					name="password"
					type="password"
					autocomplete="current-password"
					required
					class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-600 focus:ring-primary-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500"
				/>
			</div>

			<Button type="submit" color="blue" class="w-full">Entrar</Button>
		</form>
	</div>
</div>
