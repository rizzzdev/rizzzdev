<script lang="ts">
	let { slug }: { slug: string } = $props();
</script>

<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
	{#if slug === 'aurora-commerce'}
		<path
			d="M400 40 V560 M40 300 H760"
			stroke="currentColor"
			stroke-opacity=".06"
			stroke-width="1"
		/>
		<circle
			cx="400"
			cy="300"
			r="220"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".18"
			stroke-width="1"
		/>
		<circle
			cx="400"
			cy="300"
			r="150"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".32"
			stroke-width="1"
		/>
		<circle
			cx="400"
			cy="300"
			r="80"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".5"
			stroke-width="1"
		/>
		<circle cx="400" cy="300" r="4" fill="currentColor" />
		<circle cx="620" cy="300" r="5" fill="currentColor" />
	{:else if slug === 'kinetic-dashboard'}
		<path d="M120 480 H680" stroke="currentColor" stroke-opacity=".2" stroke-width="1" />
		<path d="M120 480 V120" stroke="currentColor" stroke-opacity=".2" stroke-width="1" />
		<rect x="180" y="340" width="48" height="140" fill="currentColor" fill-opacity=".35" />
		<rect x="260" y="280" width="48" height="200" fill="currentColor" fill-opacity=".5" />
		<rect x="340" y="360" width="48" height="120" fill="currentColor" fill-opacity=".3" />
		<rect x="420" y="200" width="48" height="280" fill="currentColor" fill-opacity=".65" />
		<rect x="500" y="300" width="48" height="180" fill="currentColor" fill-opacity=".4" />
		<rect x="580" y="240" width="48" height="240" fill="currentColor" fill-opacity=".55" />
		<path
			d="M180 340 L260 280 L340 360 L420 200 L500 300 L580 240"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
		/>
	{:else if slug === 'monolith-cms'}
		<path
			d="M400 40 V560 M40 300 H760"
			stroke="currentColor"
			stroke-opacity=".06"
			stroke-width="1"
		/>
		<rect
			x="260"
			y="140"
			width="280"
			height="72"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".55"
			stroke-width="1"
		/>
		<rect
			x="300"
			y="252"
			width="200"
			height="72"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".4"
			stroke-width="1"
		/>
		<rect
			x="340"
			y="364"
			width="120"
			height="72"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".25"
			stroke-width="1"
		/>
		<circle cx="400" cy="176" r="4" fill="currentColor" />
		<circle cx="400" cy="288" r="4" fill="currentColor" />
		<circle cx="400" cy="400" r="4" fill="currentColor" />
	{:else if slug === 'studio-archive'}
		<path
			d="M400 40 V560 M40 300 H760"
			stroke="currentColor"
			stroke-opacity=".06"
			stroke-width="1"
		/>
		<g fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="1">
			<rect x="160" y="140" width="80" height="80" />
			<rect x="360" y="140" width="80" height="80" />
			<rect x="560" y="140" width="80" height="80" />
			<rect x="160" y="340" width="80" height="80" />
			<rect x="360" y="340" width="80" height="80" />
			<rect x="560" y="340" width="80" height="80" />
		</g>
		<rect x="360" y="340" width="80" height="80" fill="currentColor" />
		<circle cx="200" cy="180" r="4" fill="currentColor" fill-opacity=".6" />
		<circle cx="600" cy="180" r="4" fill="currentColor" fill-opacity=".6" />
		<circle cx="200" cy="380" r="4" fill="currentColor" fill-opacity=".6" />
		<circle cx="600" cy="380" r="4" fill="currentColor" fill-opacity=".6" />
	{:else if slug === 'edge-cdn-gateway'}
		<path
			d="M400 300 L180 160 M400 300 L620 160 M400 300 L140 300 M400 300 L660 300 M400 300 L180 440 M400 300 L620 440"
			stroke="currentColor"
			stroke-opacity=".18"
			stroke-width="1"
		/>
		<circle cx="400" cy="300" r="36" fill="none" stroke="currentColor" stroke-width="1.5" />
		<circle cx="400" cy="300" r="6" fill="currentColor" />
		<g fill="currentColor">
			<circle cx="180" cy="160" r="4" />
			<circle cx="620" cy="160" r="4" />
			<circle cx="140" cy="300" r="4" />
			<circle cx="660" cy="300" r="4" />
			<circle cx="180" cy="440" r="4" />
			<circle cx="620" cy="440" r="4" />
		</g>
	{:else if slug === 'event-bus-system'}
		<path
			d="M400 40 V560 M40 300 H760"
			stroke="currentColor"
			stroke-opacity=".06"
			stroke-width="1"
		/>
		<path
			d="M120 220 L260 380 L400 220 L540 380 L680 220"
			fill="none"
			stroke="currentColor"
			stroke-opacity=".5"
			stroke-width="1.5"
		/>
		<circle cx="120" cy="220" r="5" fill="currentColor" />
		<circle cx="260" cy="380" r="5" fill="currentColor" />
		<circle cx="400" cy="220" r="5" fill="currentColor" />
		<circle cx="540" cy="380" r="5" fill="currentColor" />
		<circle cx="680" cy="220" r="5" fill="currentColor" />
	{/if}
</svg>
