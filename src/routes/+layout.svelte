<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import favicon from '$lib/assets/favicon.svg';
	import {
		DarkMode,
		Footer,
		FooterCopyright,
		NavBrand,
		NavHamburger,
		NavLi,
		NavUl,
		Navbar
	} from 'flowbite-svelte';
	import { ensureStarted } from '$lib/voip/sipRuntime.js';

	/** @type {import('./$types').LayoutData} */
	export let data;

	const appName = 'Dexter';

	$: isLoginPage = $page.url.pathname === '/login';
	$: wideMain = $page.url.pathname.startsWith('/service/voip');

	onMount(() => {
		if (data.user) {
			ensureStarted();
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
	{#if !isLoginPage}
		<header class="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
			<Navbar let:hidden let:toggle fluid={false} class="border-0 bg-transparent py-0 dark:bg-transparent">
				<NavBrand href="/" class="gap-2 py-2">
					<img src={favicon} class="h-8 w-8" width="32" height="32" alt="" />
					<span class="self-center text-lg font-semibold tracking-tight text-gray-900 dark:text-white sm:text-xl">
						{appName}
					</span>
				</NavBrand>

				<div class="flex items-center gap-1 md:order-2">
					{#if data.user}
						<span class="hidden text-sm text-gray-600 dark:text-gray-400 sm:inline">{data.user}</span>
						<a
							href="/logout"
							class="rounded-lg p-2 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
							title="Cerrar sesión"
						>
							<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
							</svg>
						</a>
					{/if}
					<DarkMode ariaLabel="Cambiar tema claro u oscuro" />
					<NavHamburger title="Abrir menú principal" />
				</div>

				<NavUl {hidden} activeUrl={$page.url.pathname} divClass="w-full md:block md:w-auto md:order-1">
					<NavLi href="/">Inicio</NavLi>
					<NavLi href="/service/voip">VOIP</NavLi>
				</NavUl>
			</Navbar>
		</header>
	{/if}

	<main class="flex flex-1 flex-col">
		<div
			class="mx-auto w-full flex-1 py-8 {wideMain
				? 'max-w-none px-3 sm:px-4 lg:px-6 xl:px-8 2xl:px-10'
				: 'max-w-6xl px-4 sm:px-6 lg:px-8'}"
		>
			<slot />
		</div>
	</main>

	{#if !isLoginPage}
		<Footer
			class="mt-auto border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
			footerType="default"
		>
			<div class="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-3 sm:flex-row sm:px-6 lg:px-8">
				<FooterCopyright
					by={appName}
					href="/"
					year={new Date().getFullYear()}
					copyrightMessage=" · Prototipo local."
					aClass="hover:underline"
				/>
			</div>
		</Footer>
	{/if}
</div>
