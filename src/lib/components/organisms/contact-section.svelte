<script lang="ts">
	import {
		SectionHeader,
		SocialLink,
		CopyText,
		FormField,
		Button,
		requestConfirm
	} from '$lib/components';
	import { content, lang } from '$lib/features/cms';
	import { apiBaseUrl } from '$lib/features/api';
	import { submitMessage, type ContactPayload } from '$lib/features/contact';
	import { fieldErrorsOf, inquirySchema } from '$lib/features/validation';
	import { resolve } from '$app/paths';
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';

	let form = $state<ContactPayload>({ name: '', email: '', subject: '', message: '' });
	let status = $state('');
	let statusOk = $state(false);
	let fieldErrors = $state<Record<string, string>>({});

	/** Form punya isi yang belum terkirim — pemicu konfirmasi sebelum pindah halaman. */
	const isDirty = $derived(
		form.name.trim() !== '' ||
			form.email.trim() !== '' ||
			form.subject.trim() !== '' ||
			form.message.trim() !== ''
	);

	// Izin keluar setelah konfirmasi (mencegah loop guard saat goto ulang).
	let allowLeave = $state(false);

	// Guard navigasi SPA: form terisi belum terkirim → konfirmasi lewat modal
	// (navigasi dibatalkan sinkron, lalu dijalankan ulang setelah konfirmasi).
	beforeNavigate((navigation) => {
		if (!isDirty || allowLeave || !navigation.to) return;
		navigation.cancel();
		void requestConfirm({
			title: 'Tinggalkan pesan yang belum terkirim?',
			message: 'Isi form kontak akan hilang jika Anda pindah halaman.',
			confirmLabel: 'Leave page'
		}).then((leave) => {
			if (!leave || !navigation.to) return;
			allowLeave = true;
			const { pathname, search, hash } = navigation.to.url;
			goto(resolve(`${pathname}${search}${hash}`));
		});
	});

	// Reset izin keluar setelah navigasi selesai (komponen bisa tetap ter-mount
	// saat navigasi ke halaman yang sama, mis. ganti bahasa EN/ID).
	afterNavigate(() => {
		allowLeave = false;
	});

	// Guard reload/tutup tab — prompt native browser (tidak bisa diganti modal).
	$effect(() => {
		const handler = (event: BeforeUnloadEvent) => {
			if (isDirty) {
				event.preventDefault();
				event.returnValue = '';
			}
		};
		window.addEventListener('beforeunload', handler);
		return () => window.removeEventListener('beforeunload', handler);
	});

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		const validation = inquirySchema.safeParse(form);
		if (!validation.success) {
			fieldErrors = fieldErrorsOf(validation.error.issues);
			status = '';
			statusOk = false;
			return;
		}
		fieldErrors = {};
		const result = await submitMessage(form, {
			apiBaseUrl: apiBaseUrl(),
			formspreeId: content.site.formspreeId,
			contactEmail: content.site.email,
			lang: lang.value
		});
		status = result.message;
		statusOk = result.ok;
		if (result.ok) {
			form = { name: '', email: '', subject: '', message: '' };
		}
	}
</script>

<section id="contact" class="section section-alt section-bordered-top">
	<div class="container-lux">
		<div data-reveal>
			<SectionHeader eyebrow={content.copy.eyebrowContact}>
				<CopyText text={content.copy.titleContact} />
			</SectionHeader>
		</div>

		<div class="mt-16 grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
			<div data-reveal data-reveal-delay={200}>
				<h3 class="font-serif text-intro">
					<CopyText text={content.copy.contactIntro} />
				</h3>
				<p class="mt-4 max-w-md text-ink-mute lg:max-w-xl">{content.copy.contactIntroBody}</p>

				<a
					href={`mailto:${content.site.email}`}
					class="mt-8 inline-block border-b border-line-strong pb-1 font-mono text-email font-semibold text-ink transition-all duration-300 hover:border-ink hover:tracking-wide"
				>
					{content.site.email}
				</a>

				<div class="mt-8 flex flex-col">
					{#each content.site.socials as social (social.label)}
						<SocialLink label={social.label} href={social.href} icon={social.icon} />
					{/each}
				</div>
			</div>

			<form
				class="flex flex-col gap-6"
				novalidate
				onsubmit={onSubmit}
				data-reveal
				data-reveal-delay={280}
			>
				<div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
					<FormField
						id="name"
						label={content.ui.formNameLabel}
						name="name"
						placeholder={content.ui.formNamePlaceholder}
						autocomplete="name"
						required
						error={fieldErrors.name}
						bind:value={form.name}
					/>
					<FormField
						id="email"
						label={content.ui.formEmailLabel}
						name="email"
						type="email"
						placeholder={content.ui.formEmailPlaceholder}
						autocomplete="email"
						required
						error={fieldErrors.email}
						bind:value={form.email}
					/>
				</div>
				<FormField
					id="subject"
					label={content.ui.formSubjectLabel}
					name="subject"
					placeholder={content.ui.formSubjectPlaceholder}
					required
					error={fieldErrors.subject}
					bind:value={form.subject}
				/>
				<FormField
					id="message"
					label={content.ui.formMessageLabel}
					name="message"
					textarea
					placeholder={content.ui.formMessagePlaceholder}
					required
					error={fieldErrors.message}
					bind:value={form.message}
				/>
				<Button type="submit" icon="send" class="self-start">{content.ui.formSubmit}</Button>
				<p
					role="status"
					aria-live="polite"
					class="min-h-6 pt-1 font-mono text-btn tracking-hairline {statusOk
						? 'text-ink'
						: 'text-ink-soft'}"
				>
					{status}
				</p>
			</form>
		</div>
	</div>
</section>
