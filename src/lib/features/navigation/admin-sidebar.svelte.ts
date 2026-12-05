export const adminSidebarState = $state({
	isMobileSidebarOpen: false
});

export function toggleAdminSidebar(): void {
	adminSidebarState.isMobileSidebarOpen = !adminSidebarState.isMobileSidebarOpen;
}

export function closeAdminSidebar(): void {
	adminSidebarState.isMobileSidebarOpen = false;
}

export function openAdminSidebar(): void {
	adminSidebarState.isMobileSidebarOpen = true;
}
