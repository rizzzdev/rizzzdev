export interface ValueLabelItem {
	value: string;
	label: string;
}

export interface ValueLabelListInputProperties {
	name: string;
	label: string;
	items?: ValueLabelItem[];
	valuePlaceholder?: string;
	labelPlaceholder?: string;
	addButtonLabel?: string;
	class?: string;
}
