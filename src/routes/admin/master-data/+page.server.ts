import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { techStackService, postCategoryService, projectCategoryService } from '$lib/container';

export const load: PageServerLoad = async () => {
	const activeTechStacks = await techStackService.listActive();
	const activePostCategories = await postCategoryService.listActive();
	const activeProjectCategories = await projectCategoryService.listActive();

	return {
		techStacks: activeTechStacks,
		postCategories: activePostCategories,
		projectCategories: activeProjectCategories
	};
};

export const actions: Actions = {
	createTechStack: async ({ request }) => {
		const formData = await request.formData();
		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const roleValue = (formData.get('role') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama tech stack wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await techStackService.createTechStack(
				{ slug: slugValue, name: nameValue, role: roleValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: 'Tech Stack berhasil ditambahkan.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan tech stack.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	updateTechStack: async ({ request }) => {
		const formData = await request.formData();
		const techStackId = formData.get('techStackId')?.toString();
		if (!techStackId) {
			return fail(400, { errorMessage: 'ID Tech stack tidak valid.' });
		}

		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const roleValue = (formData.get('role') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama tech stack wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await techStackService.updateTechStack(
				techStackId,
				{ slug: slugValue, name: nameValue, role: roleValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: `Tech Stack "${nameValue}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui tech stack.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	deleteTechStack: async ({ request }) => {
		const formData = await request.formData();
		const techStackId = formData.get('techStackId')?.toString();
		if (!techStackId) {
			return fail(400, { errorMessage: 'ID Tech stack tidak valid.' });
		}

		try {
			const actorId = 'admin';
			await techStackService.deleteTechStack(techStackId, actorId);
			return { successMessage: 'Tech Stack berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus tech stack.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	createPostCategory: async ({ request }) => {
		const formData = await request.formData();
		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama kategori post wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await postCategoryService.createCategory(
				{ slug: slugValue, name: nameValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: 'Kategori Post berhasil ditambahkan.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan kategori post.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	updatePostCategory: async ({ request }) => {
		const formData = await request.formData();
		const postCategoryId = formData.get('postCategoryId')?.toString();
		if (!postCategoryId) {
			return fail(400, { errorMessage: 'ID Kategori post tidak valid.' });
		}

		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama kategori post wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await postCategoryService.updatePostCategory(
				postCategoryId,
				{ slug: slugValue, name: nameValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: `Kategori Post "${nameValue}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui kategori post.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	deletePostCategory: async ({ request }) => {
		const formData = await request.formData();
		const postCategoryId = formData.get('postCategoryId')?.toString();
		if (!postCategoryId) {
			return fail(400, { errorMessage: 'ID Kategori post tidak valid.' });
		}

		try {
			const actorId = 'admin';
			await postCategoryService.deleteCategory(postCategoryId, actorId);
			return { successMessage: 'Kategori Post berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus kategori post.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	createProjectCategory: async ({ request }) => {
		const formData = await request.formData();
		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama kategori project wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await projectCategoryService.createCategory(
				{ slug: slugValue, name: nameValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: 'Kategori Project berhasil ditambahkan.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error
					? errorInstance.message
					: 'Gagal menambahkan kategori project.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	updateProjectCategory: async ({ request }) => {
		const formData = await request.formData();
		const projectCategoryId = formData.get('projectCategoryId')?.toString();
		if (!projectCategoryId) {
			return fail(400, { errorMessage: 'ID Kategori project tidak valid.' });
		}

		const slugValue = (formData.get('slug') ?? '').toString().trim();
		const nameValue = (formData.get('name') ?? '').toString().trim();
		const sortOrderValue = Number(formData.get('sortOrder') ?? '0');

		if (!slugValue || !nameValue) {
			return fail(400, { errorMessage: 'Slug dan nama kategori project wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			await projectCategoryService.updateProjectCategory(
				projectCategoryId,
				{ slug: slugValue, name: nameValue, sortOrder: sortOrderValue },
				actorId
			);
			return { successMessage: `Kategori Project "${nameValue}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error
					? errorInstance.message
					: 'Gagal memperbarui kategori project.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	deleteProjectCategory: async ({ request }) => {
		const formData = await request.formData();
		const projectCategoryId = formData.get('projectCategoryId')?.toString();
		if (!projectCategoryId) {
			return fail(400, { errorMessage: 'ID Kategori project tidak valid.' });
		}

		try {
			const actorId = 'admin';
			await projectCategoryService.deleteCategory(projectCategoryId, actorId);
			return { successMessage: 'Kategori Project berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error
					? errorInstance.message
					: 'Gagal menghapus kategori project.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	}
};
