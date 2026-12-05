<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, FormField, Icon, Input, Spinner } from '$lib/components/atoms';

	interface QuickLoginFormProperties {
		errorMessage?: string | null;
	}

	let { errorMessage = null }: QuickLoginFormProperties = $props();

	let usernameInput = $state('');
	let passwordInput = $state('');
	let isSubmitting = $state(false);
</script>

<div class="flex flex-col gap-4">

	{#if errorMessage}
		<div
			role="alert"
			class="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 border p-3 text-xs"
		>
			<Icon name="error" size={16} />
			<span>{errorMessage}</span>
		</div>
	{/if}

	<form
		method="POST"
		action="?/login"
		use:enhance={() => {
			isSubmitting = true;
			return async ({ update }) => {
				await update();
				isSubmitting = false;
			};
		}}
		class="flex flex-col gap-4"
	>
		<FormField id="username" label="Username" name="username" required>
			<Input
				id="username"
				name="username"
				type="text"
				placeholder="Masukkan username admin"
				bind:value={usernameInput}
				required
				autocomplete="username"
			/>
		</FormField>

		<FormField id="password" label="Password" name="password" required>
			<Input
				id="password"
				name="password"
				type="password"
				placeholder="••••••••"
				bind:value={passwordInput}
				required
				autocomplete="current-password"
			/>
		</FormField>

		<Button
			type="submit"
			disabled={isSubmitting ||
				usernameInput.trim().length === 0 ||
				passwordInput.trim().length === 0}
			class="mt-2 w-full justify-center disabled:opacity-50"
		>
			{#if isSubmitting}
				<Spinner size={16} class="mr-2" />
				<span>Memverifikasi Sesi...</span>
			{:else}
				<Icon name="login" size={16} class="mr-1.5" />
				<span>Masuk ke Admin CMS</span>
			{/if}
		</Button>
	</form>
</div>
