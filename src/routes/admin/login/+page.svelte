<script lang="ts">
	import { AdminField, Button } from '$lib/components';
	import { content } from '$lib/features/cms';
	import {
		loginAdmin,
		getAdminSession,
		apiBaseUrl,
		AdminApiError,
		type AdminSession
	} from '$lib/features/api';
	import { fieldErrorsOf, loginSchema } from '$lib/features/validation';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';

	let username = $state('');
	let password = $state('');
	let busy = $state(false);
	let error = $state('');
	let fieldErrors = $state<Record<string, string>>({});

	// Sudah login → langsung ke halaman admin (proteksi halaman login).
	let session = $state<AdminSession | null>(getAdminSession());
	$effect(() => {
		if (session) goto(resolve('/admin'), { replaceState: true });
	});

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		const validation = loginSchema.safeParse({ username, password });
		if (!validation.success) {
			fieldErrors = fieldErrorsOf(validation.error.issues);
			return;
		}
		fieldErrors = {};
		busy = true;
		error = '';
		try {
			await loginAdmin(username.trim(), password);
			goto(resolve('/admin'), { replaceState: true });
		} catch (loginError) {
			error = loginError instanceof AdminApiError ? loginError.message : 'Login gagal.';
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Admin Login — {content.site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="section min-h-svh">
	<div class="container-lux">
		{#if !session}
			<div class="mx-auto mt-16 max-w-xl lg:mt-24">
				<div class="card p-8" data-reveal>
					<span class="eyebrow">Admin — CMS</span>
					<h1 class="section-title mt-4">
						Admin <em>Login</em>
					</h1>
					<p class="mt-4 text-note text-ink-mute">
						Masuk untuk mengelola konten situs. Perubahan disimpan ke API CMS dan tampil untuk semua
						pengunjung.
					</p>

					<form class="mt-8 flex flex-col gap-6" onsubmit={onSubmit}>
						<AdminField
							label="Username"
							bind:value={username}
							placeholder="rizzzdev"
							error={fieldErrors.username}
						/>
						<AdminField
							label="Password"
							type="password"
							bind:value={password}
							error={fieldErrors.password}
						/>

						{#if error}
							<p role="status" class="text-note text-ink-soft">{error}</p>
						{/if}

						<Button type="submit" disabled={busy}>
							{busy ? 'Logging in…' : 'Login to CMS'}
						</Button>
					</form>
				</div>

				<div
					class="mt-6 flex flex-wrap items-center justify-between gap-4 px-2"
					data-reveal
					data-reveal-delay={120}
				>
					<a
						href={resolve('/')}
						class="font-mono text-micro tracking-hairline text-ink-soft hover:text-ink"
					>
						← Back to site
					</a>
					<span class="font-mono text-micro tracking-hairline text-ink-soft">
						API: {apiBaseUrl()}
					</span>
				</div>
			</div>
		{/if}
	</div>
</section>
