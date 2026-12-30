export function createBulkSelection() {
	let selectedIds = $state<string[]>([]);

	function has(id: string): boolean {
		return selectedIds.includes(id);
	}

	function toggleOne(id: string): void {
		if (selectedIds.includes(id)) {
			selectedIds = selectedIds.filter((existingId) => existingId !== id);
		} else {
			selectedIds = [...selectedIds, id];
		}
	}

	function isAllVisibleSelected(visibleIds: string[]): boolean {
		return visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
	}

	function isSomeVisibleSelected(visibleIds: string[]): boolean {
		if (visibleIds.length === 0) {
			return false;
		}
		const selectedCount = visibleIds.filter((id) => selectedIds.includes(id)).length;
		return selectedCount > 0 && selectedCount < visibleIds.length;
	}

	function toggleAllVisible(visibleIds: string[]): void {
		if (visibleIds.length === 0) {
			return;
		}
		if (isAllVisibleSelected(visibleIds)) {
			selectedIds = selectedIds.filter((id) => !visibleIds.includes(id));
		} else {
			selectedIds = [
				...selectedIds,
				...visibleIds.filter((id) => !selectedIds.includes(id))
			];
		}
	}

	function clear(): void {
		selectedIds = [];
	}

	return {
		get selectedIds() {
			return selectedIds;
		},
		get count() {
			return selectedIds.length;
		},
		has,
		toggleOne,
		isAllVisibleSelected,
		isSomeVisibleSelected,
		toggleAllVisible,
		clear
	};
}

export interface BulkDeleteApiResult {
	ok: boolean;
	status: number;
	message?: string;
	deletedCount?: number;
	code?: string;
	blockedAssets?: Array<{
		id: string;
		filename: string;
		url: string;
		usageCount: number;
		usages: string[];
	}>;
}

export async function executeBulkDeleteRequest(
	endpoint: string,
	payload: Record<string, unknown>
): Promise<BulkDeleteApiResult> {
	const response = await fetch(endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload)
	});

	const body = (await response.json().catch(() => ({}))) as {
		success?: boolean;
		message?: string;
		deletedCount?: number;
		code?: string;
		blockedAssets?: BulkDeleteApiResult['blockedAssets'];
	};

	return {
		ok: response.ok,
		status: response.status,
		message: body.message,
		deletedCount: body.deletedCount,
		code: body.code,
		blockedAssets: body.blockedAssets
	};
}
