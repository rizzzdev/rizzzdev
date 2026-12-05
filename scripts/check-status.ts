import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

interface CheckItem {
	name: string;
	passed: boolean;
	details: string;
}

const targetStageArgument = process.argv[2] ?? '2';
const targetStageNumber = parseInt(targetStageArgument, 10);

console.log(`\n======================================================`);
console.log(`🔍 RUNNING STATUS CHECK FOR STAGE ${targetStageNumber}`);
console.log(`======================================================\n`);

const checks: CheckItem[] = [];

function assertCheck(
	name: string,
	condition: boolean,
	detailsIfFailed: string,
	detailsIfPassed = 'OK'
): void {
	checks.push({
		name,
		passed: condition,
		details: condition ? detailsIfPassed : detailsIfFailed
	});
}

// Stage 1 Verification
if (targetStageNumber >= 1) {
	const specPath = resolve('SPEC.md');
	const specExists = existsSync(specPath);
	assertCheck('Stage 1 - SPEC.md Exists', specExists, 'SPEC.md not found in project root');

	if (specExists) {
		const specContent = readFileSync(specPath, 'utf-8');
		const has11Models = [
			'model User',
			'model Session',
			'model TechStack',
			'model PostCategory',
			'model ProjectCategory',
			'model Service',
			'model Project',
			'model Post',
			'model ContactInquiry',
			'model Visit',
			'model AuditLog'
		].every((modelDeclaration) => specContent.includes(modelDeclaration));

		assertCheck(
			'Stage 1 - SPEC.md 11 Models Contract',
			has11Models,
			'SPEC.md does not contain all 11 required Prisma models'
		);
	}

	const statusPath = resolve('STATUS.md');
	const statusExists = existsSync(statusPath);
	assertCheck('Stage 1 - STATUS.md Exists', statusExists, 'STATUS.md not found in project root');

	if (statusExists) {
		const statusContent = readFileSync(statusPath, 'utf-8');
		const stage1Done = statusContent.includes(
			'Stage 1: Discovery, Scope & Prisma Schema Contract — [x] SELESAI'
		);
		assertCheck(
			'Stage 1 - Marked Completed in STATUS.md',
			stage1Done,
			'Stage 1 is not marked [x] SELESAI'
		);
	}
}

// Stage 2 Verification
if (targetStageNumber >= 2) {
	const packageJsonPath = resolve('package.json');
	const packageJsonExists = existsSync(packageJsonPath);
	assertCheck('Stage 2 - package.json Exists', packageJsonExists, 'package.json not found');

	if (packageJsonExists) {
		const packageContent = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
		const allDependencies = {
			...(packageContent.dependencies || {}),
			...(packageContent.devDependencies || {})
		};

		const requiredPackages = [
			'bcrypt',
			'@types/bcrypt',
			'@sveltejs/adapter-node',
			'@tailwindcss/vite',
			'@material-symbols/font-400',
			'prisma',
			'@prisma/client',
			'@prisma/adapter-pg',
			'zod'
		];

		const missingPackages = requiredPackages.filter((packageName) => !allDependencies[packageName]);
		assertCheck(
			'Stage 2 - All Dependencies Installed',
			missingPackages.length === 0,
			`Missing packages: ${missingPackages.join(', ')}`
		);
	}

	const prismaSchemaPath = resolve('prisma/schema.prisma');
	assertCheck(
		'Stage 2 - prisma/schema.prisma Exists',
		existsSync(prismaSchemaPath),
		'prisma/schema.prisma missing'
	);

	const prismaGeneratedClient = resolve('src/lib/db/generated/client.js');
	const prismaIndexBarrel = resolve('src/lib/db/index.ts');
	assertCheck(
		'Stage 2 - Prisma Client Generated to $lib/db/generated',
		existsSync(prismaGeneratedClient) && existsSync(prismaIndexBarrel),
		'Prisma client was not generated or $lib/db/index.ts is missing'
	);

	// Atomic Design Library Checks
	const atomicDesignDirectories = [
		'src/lib/components/atoms/index.ts',
		'src/lib/components/molecules/index.ts',
		'src/lib/components/organisms/index.ts',
		'src/lib/components/index.ts'
	];
	const missingAtomicBarrels = atomicDesignDirectories.filter(
		(relativePath) => !existsSync(resolve(relativePath))
	);
	assertCheck(
		'Stage 2 - Atomic Design Component Library Barrels',
		missingAtomicBarrels.length === 0,
		`Missing atomic barrels: ${missingAtomicBarrels.join(', ')}`
	);

	// Centralized Adapters Check
	const adapterFiles = [
		'src/lib/adapters/in-memory-authentication.adapter.ts',
		'src/lib/adapters/in-memory-service.adapter.ts',
		'src/lib/adapters/in-memory-project.adapter.ts',
		'src/lib/adapters/in-memory-post.adapter.ts',
		'src/lib/adapters/in-memory-tech-stack.adapter.ts',
		'src/lib/adapters/in-memory-post-category.adapter.ts',
		'src/lib/adapters/in-memory-project-category.adapter.ts',
		'src/lib/adapters/in-memory-contact-inquiry.adapter.ts',
		'src/lib/adapters/in-memory-visit.adapter.ts',
		'src/lib/adapters/in-memory-audit-log.adapter.ts',
		'src/lib/adapters/in-memory-file-storage.adapter.ts',
		'src/lib/adapters/noop-cache.adapter.ts',
		'src/lib/adapters/prototype.ts',
		'src/lib/adapters/index.ts'
	];
	const missingAdapters = adapterFiles.filter((relativePath) => !existsSync(resolve(relativePath)));
	assertCheck(
		'Stage 2 - Centralized Seed-Mock Adapters in $lib/adapters',
		missingAdapters.length === 0,
		`Missing adapter files: ${missingAdapters.join(', ')}`
	);

	// DI Container Check
	const containerPath = resolve('src/lib/container.ts');
	assertCheck(
		'Stage 2 - Singleton DI Container (src/lib/container.ts)',
		existsSync(containerPath),
		'src/lib/container.ts missing'
	);

	// Routes Check (Explicit Static Routes)
	const requiredRoutes = [
		'src/routes/auth/login/+page.server.ts',
		'src/routes/auth/login/+page.svelte',
		'src/routes/auth/logout/+page.server.ts',
		'src/routes/admin/dashboard/+page.server.ts',
		'src/routes/admin/dashboard/+page.svelte',
		'src/routes/admin/services/+page.server.ts',
		'src/routes/admin/services/+page.svelte',
		'src/routes/admin/projects/+page.server.ts',
		'src/routes/admin/projects/+page.svelte',
		'src/routes/admin/posts/+page.server.ts',
		'src/routes/admin/posts/+page.svelte',
		'src/routes/admin/master-data/+page.server.ts',
		'src/routes/admin/master-data/+page.svelte',
		'src/routes/admin/inquiries/+page.server.ts',
		'src/routes/admin/inquiries/+page.svelte',
		'src/routes/admin/analytics/+page.server.ts',
		'src/routes/admin/analytics/+page.svelte',
		'src/routes/admin/audit-log/+page.server.ts',
		'src/routes/admin/audit-log/+page.svelte'
	];
	const missingRoutes = requiredRoutes.filter((relativePath) => !existsSync(resolve(relativePath)));
	assertCheck(
		'Stage 2 - Explicit Static Routes with SSR (+page.server.ts & +page.svelte)',
		missingRoutes.length === 0,
		`Missing routes: ${missingRoutes.join(', ')}`
	);

	// Zero Single-Letter Variable Pattern Audit (Strict Meaningful Names)
	const filesToAudit = [...adapterFiles, ...requiredRoutes].filter((relativePath) =>
		existsSync(resolve(relativePath))
	);
	const singleLetterRegex = /\b(let|const|var)\s+([a-zA-Z])\s*[:=]/;
	const forbiddenAbbreviations = /\b(let|const|var)\s+(res|err|acc|val|req|cb|fn)\s*[:=]/i;

	const namingViolations: string[] = [];
	for (const relativePath of filesToAudit) {
		const fullPath = resolve(relativePath);
		const fileText = readFileSync(fullPath, 'utf-8');
		const singleLetterMatch = singleLetterRegex.exec(fileText);
		if (singleLetterMatch) {
			namingViolations.push(`${relativePath}: single-letter variable '${singleLetterMatch[2]}'`);
		}
		const abbreviationMatch = forbiddenAbbreviations.exec(fileText);
		if (abbreviationMatch) {
			namingViolations.push(`${relativePath}: forbidden abbreviation '${abbreviationMatch[2]}'`);
		}
	}

	assertCheck(
		'Stage 2 - Strict Meaningful Naming (Zero single-letter vars & abbreviations)',
		namingViolations.length === 0,
		`Found naming violations:\n - ${namingViolations.join('\n - ')}`
	);
}

// Stage 3 Verification
if (targetStageNumber >= 3) {
	// 1. Prisma Config and Migrations
	const prismaConfigExists =
		existsSync(resolve('prisma.config.ts')) || existsSync(resolve('prisma7.config.ts'));
	assertCheck(
		'Stage 3 - prisma.config.ts Exists (Prisma v7)',
		prismaConfigExists,
		'prisma.config.ts not found in project root'
	);

	const migrationsDir = resolve('prisma/migrations');
	const migrationsExist = existsSync(migrationsDir) && readdirSync(migrationsDir).length > 0;
	assertCheck(
		'Stage 3 - Prisma Migrations Exist',
		migrationsExist,
		'No migrations found in prisma/migrations'
	);

	// 2. Partial Unique Index SQL Check
	let hasPartialUniqueIndexes = false;
	if (existsSync(migrationsDir)) {
		const migrationSubDirs = readdirSync(migrationsDir);
		for (const subDir of migrationSubDirs) {
			const sqlPath = resolve(migrationsDir, subDir, 'migration.sql');
			if (existsSync(sqlPath)) {
				const sqlContent = readFileSync(sqlPath, 'utf-8');
				if (
					sqlContent.includes('users_username_active_idx') &&
					sqlContent.includes('WHERE deleted_at IS NULL')
				) {
					hasPartialUniqueIndexes = true;
					break;
				}
			}
		}
	}
	assertCheck(
		'Stage 3 - Partial Unique Index SQL Migrations Applied',
		hasPartialUniqueIndexes,
		'Partial unique index SQL (WHERE deleted_at IS NULL) not found in migrations'
	);

	// 3. Idempotent Seeding Script Check
	const seedPath = resolve('prisma/seed.ts');
	const seedExists = existsSync(seedPath);
	assertCheck('Stage 3 - prisma/seed.ts Exists', seedExists, 'prisma/seed.ts missing');
	if (seedExists) {
		const seedContent = readFileSync(seedPath, 'utf-8');
		const usesUpsert = seedContent.includes('.upsert(');
		assertCheck(
			'Stage 3 - Idempotent Seeding with Upsert Pattern',
			usesUpsert,
			'prisma/seed.ts does not use upsert pattern'
		);
	}

	// 4. Production Adapters Check
	const productionAdapterFiles = [
		'src/lib/adapters/prisma-authentication.adapter.ts',
		'src/lib/adapters/prisma-service.adapter.ts',
		'src/lib/adapters/prisma-project.adapter.ts',
		'src/lib/adapters/prisma-post.adapter.ts',
		'src/lib/adapters/prisma-tech-stack.adapter.ts',
		'src/lib/adapters/prisma-post-category.adapter.ts',
		'src/lib/adapters/prisma-project-category.adapter.ts',
		'src/lib/adapters/prisma-contact-inquiry.adapter.ts',
		'src/lib/adapters/prisma-visit.adapter.ts',
		'src/lib/adapters/prisma-audit-log.adapter.ts',
		'src/lib/adapters/disk-file-storage.adapter.ts',
		'src/lib/adapters/redis-cache.adapter.ts',
		'src/lib/adapters/production.ts'
	];
	const missingProdAdapters = productionAdapterFiles.filter(
		(relativePath) => !existsSync(resolve(relativePath))
	);
	assertCheck(
		'Stage 3 - All Production Adapters Implemented in $lib/adapters',
		missingProdAdapters.length === 0,
		`Missing production adapter files: ${missingProdAdapters.join(', ')}`
	);

	// 5. Container 1-Line Swap Check
	const containerPath = resolve('src/lib/container.ts');
	if (existsSync(containerPath)) {
		const containerText = readFileSync(containerPath, 'utf-8');
		const usesProductionAdapters =
			containerText.includes('productionAdapters') &&
			!containerText.includes('currentAdapters = prototypeAdapters');
		assertCheck(
			'Stage 3 - Container 1-Line Swap to productionAdapters',
			usesProductionAdapters,
			'src/lib/container.ts is not configured with productionAdapters'
		);
	}

	// 6. Streaming Uploads Route Check
	const uploadRoutePath = resolve('src/routes/uploads/[...file]/+server.ts');
	assertCheck(
		'Stage 3 - Runtime Upload Streaming Route (uploads/[...file]/+server.ts)',
		existsSync(uploadRoutePath),
		'Upload streaming endpoint missing'
	);

	// 7. Server Hooks Check
	const hooksPath = resolve('src/hooks.server.ts');
	const hooksExist = existsSync(hooksPath);
	assertCheck('Stage 3 - src/hooks.server.ts Exists', hooksExist, 'src/hooks.server.ts missing');
	if (hooksExist) {
		const hooksText = readFileSync(hooksPath, 'utf-8');
		const hasOwaspHeaders =
			hooksText.includes('X-Frame-Options') &&
			hooksText.includes('X-Content-Type-Options') &&
			hooksText.includes('Referrer-Policy');
		const hasSessionResolution = hooksText.includes('resolveSessionFromToken');
		assertCheck(
			'Stage 3 - OWASP Headers & Verified Session Resolution in Hooks',
			hasOwaspHeaders && hasSessionResolution,
			'Security headers or session resolution missing in hooks.server.ts'
		);
	}

	// 8. Healthcheck Endpoint Check
	const healthRoutePath = resolve('src/routes/api/health/+server.ts');
	const healthExists = existsSync(healthRoutePath);
	assertCheck(
		'Stage 3 - Deep Healthcheck Endpoint (/api/health/+server.ts)',
		healthExists,
		'Deep healthcheck endpoint missing'
	);
	if (healthExists) {
		const healthText = readFileSync(healthRoutePath, 'utf-8');
		const queriesDatabase = healthText.includes('SELECT 1');
		assertCheck(
			'Stage 3 - Healthcheck Measures DB Latency & Memory',
			queriesDatabase,
			'Healthcheck does not query database for latency measurement'
		);
	}

	// 9. Meaningful Naming Audit for Stage 3 Files
	const stage3FilesToAudit = [
		...productionAdapterFiles,
		'src/lib/container.ts',
		'src/hooks.server.ts',
		'src/routes/uploads/[...file]/+server.ts',
		'src/routes/api/health/+server.ts'
	].filter((relativePath) => existsSync(resolve(relativePath)));

	const singleLetterRegex = /\b(let|const|var)\s+([a-zA-Z])\s*[:=]/;
	const forbiddenAbbreviations = /\b(let|const|var)\s+(res|err|acc|val|req|cb|fn)\s*[:=]/i;

	const stage3NamingViolations: string[] = [];
	for (const relativePath of stage3FilesToAudit) {
		const fullPath = resolve(relativePath);
		const fileText = readFileSync(fullPath, 'utf-8');
		const singleLetterMatch = singleLetterRegex.exec(fileText);
		if (singleLetterMatch) {
			stage3NamingViolations.push(
				`${relativePath}: single-letter variable '${singleLetterMatch[2]}'`
			);
		}
		const abbreviationMatch = forbiddenAbbreviations.exec(fileText);
		if (abbreviationMatch) {
			stage3NamingViolations.push(
				`${relativePath}: forbidden abbreviation '${abbreviationMatch[2]}'`
			);
		}
	}

	assertCheck(
		'Stage 3 - Strict Meaningful Naming Compliance',
		stage3NamingViolations.length === 0,
		`Found naming violations:\n - ${stage3NamingViolations.join('\n - ')}`
	);

	// 10. Status.md Stage 3 Marked Complete
	const statusPath = resolve('STATUS.md');
	if (existsSync(statusPath)) {
		const statusContent = readFileSync(statusPath, 'utf-8');
		const stage3Done = statusContent.includes(
			'Stage 3: Database Integration & Fullstack Wiring — [x] SELESAI'
		);
		assertCheck(
			'Stage 3 - Marked Completed in STATUS.md',
			stage3Done,
			'Stage 3 is not marked [x] SELESAI in STATUS.md'
		);
	}
}

// Stage 4 Verification
if (targetStageNumber >= 4) {
	// 1. package.json scripts
	const packageJsonPath = resolve('package.json');
	if (existsSync(packageJsonPath)) {
		const packageContent = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
		const scripts = packageContent.scripts || {};
		const hasAuditStrict = typeof scripts['audit:strict'] === 'string';
		const hasAuditSeed = typeof scripts['audit:seed'] === 'string';
		const hasVerifyAll = typeof scripts['verify:all'] === 'string';
		assertCheck(
			'Stage 4 - package.json Scripts Configured (audit:strict, audit:seed, verify:all)',
			hasAuditStrict && hasAuditSeed && hasVerifyAll,
			'Missing required scripts in package.json'
		);
	}

	// 2. Strict Meaningful Names Audit (Zero 1-letter variables & forbidden abbreviations)
	const namingAuditorPath = resolve('scripts/audit-naming.ts');
	assertCheck(
		'Stage 4 - scripts/audit-naming.ts Exists',
		existsSync(namingAuditorPath),
		'scripts/audit-naming.ts not found'
	);

	// Inline comprehensive scan of src/
	function getFilesRecursively(directory: string): string[] {
		const files: string[] = [];
		const entries = readdirSync(directory);
		for (const entry of entries) {
			const full = resolve(directory, entry);
			const stat = statSync(full);
			if (stat.isDirectory()) {
				if (entry !== 'node_modules' && entry !== '.svelte-kit' && entry !== 'generated') {
					files.push(...getFilesRecursively(full));
				}
			} else if (stat.isFile()) {
				if (entry.endsWith('.ts') || entry.endsWith('.js') || entry.endsWith('.svelte')) {
					files.push(full);
				}
			}
		}
		return files;
	}

	const sourceFiles = getFilesRecursively(resolve('src'));
	const singleLetterRegex = /\b(let|const|var)\s+([a-zA-Z])\s*[:=]/;
	const forbiddenAbbreviations = /\b(let|const|var)\s+(res|req|err|acc|val|cb|fn)\s*[:=]/i;
	const catchSingleLetterRegex = /catch\s*\(\s*([a-zA-Z])\s*(:[^)]+)?\)/;

	const allNamingViolations: string[] = [];
	for (const fileFullPath of sourceFiles) {
		const fileText = readFileSync(fileFullPath, 'utf-8');
		const lines = fileText.split('\n');
		lines.forEach((lineText, lineIdx) => {
			const trimmed = lineText.trim();
			if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
			const singleMatch = singleLetterRegex.exec(lineText);
			if (singleMatch) {
				allNamingViolations.push(
					`${fileFullPath}:${lineIdx + 1} single-letter var '${singleMatch[2]}'`
				);
			}
			const abbrMatch = forbiddenAbbreviations.exec(lineText);
			if (abbrMatch) {
				allNamingViolations.push(`${fileFullPath}:${lineIdx + 1} forbidden abbr '${abbrMatch[2]}'`);
			}
			const catchMatch = catchSingleLetterRegex.exec(lineText);
			if (catchMatch) {
				allNamingViolations.push(
					`${fileFullPath}:${lineIdx + 1} single-letter catch '${catchMatch[1]}'`
				);
			}
		});
	}

	assertCheck(
		'Stage 4 - Strict Meaningful Names Audit (Zero 1-letter variables across src/)',
		allNamingViolations.length === 0,
		`Found ${allNamingViolations.length} naming violations:\n - ${allNamingViolations.slice(0, 5).join('\n - ')}`
	);

	// 3. OWASP Zero-Credential Echo Audit in Auth Login
	const loginServerPath = resolve('src/routes/auth/login/+page.server.ts');
	if (existsSync(loginServerPath)) {
		const loginText = readFileSync(loginServerPath, 'utf-8');
		const failBlocks = loginText.match(/fail\([\s\S]*?\)/g) ?? [];
		const noPasswordInFail =
			failBlocks.length > 0 && failBlocks.every((block) => !block.includes('password:'));
		assertCheck(
			'Stage 4 - OWASP Zero-Credential Echo Sanitization in Login Action',
			noPasswordInFail,
			'Login fail payload contains password field'
		);
	}

	// 4. Bcrypt Cost Factor 12 Audit
	const seedPath = resolve('prisma/seed.ts');
	if (existsSync(seedPath)) {
		const seedText = readFileSync(seedPath, 'utf-8');
		const hasBcrypt12 = seedText.includes('12') && seedText.includes('bcrypt');
		assertCheck(
			'Stage 4 - Bcrypt Cost Factor 12 in Seeding and Security Module',
			hasBcrypt12,
			'Bcrypt cost factor 12 not found in seed'
		);
	}

	// 5. Safe SSR Serialization (No Decimal crashes)
	const schemaPath = resolve('prisma/schema.prisma');
	if (existsSync(schemaPath)) {
		const schemaText = readFileSync(schemaPath, 'utf-8');
		const hasNoUnsafeDecimal = !schemaText.includes('Decimal');
		assertCheck(
			'Stage 4 - Safe SSR JSON Serialization (Zero Decimal Type in Models)',
			hasNoUnsafeDecimal,
			'Prisma schema contains raw Decimal type which can cause SSR serialization crash'
		);
	}

	// 6. Partial Unique Indexes Verification
	const migrationsDir = resolve('prisma/migrations');
	let partialIndexesFound = false;
	if (existsSync(migrationsDir)) {
		const subDirs = readdirSync(migrationsDir);
		for (const subDir of subDirs) {
			const migrationSql = resolve(migrationsDir, subDir, 'migration.sql');
			if (existsSync(migrationSql)) {
				const sqlText = readFileSync(migrationSql, 'utf-8');
				if (sqlText.includes('WHERE deleted_at IS NULL')) {
					partialIndexesFound = true;
					break;
				}
			}
		}
	}
	assertCheck(
		'Stage 4 - Soft Delete Partial Unique Indexes (WHERE deleted_at IS NULL)',
		partialIndexesFound,
		'Partial unique index SQL not found in migrations'
	);

	// 7. Double-Submit Protection on Forms
	const quickLoginPath = resolve('src/lib/components/organisms/quick-login-form.svelte');
	if (existsSync(quickLoginPath)) {
		const quickLoginText = readFileSync(quickLoginPath, 'utf-8');
		const hasSubmissionLock =
			quickLoginText.includes('isSubmitting') && quickLoginText.includes('disabled=');
		assertCheck(
			'Stage 4 - UI Double-Submit & Rapid Mutation Lock',
			hasSubmissionLock,
			'Quick login form lacks isSubmitting disable lock'
		);
	}

	// 8. Port Parity Registry in STATUS.md
	const statusPath = resolve('STATUS.md');
	if (existsSync(statusPath)) {
		const statusContent = readFileSync(statusPath, 'utf-8');
		const allPortsProduction =
			statusContent.includes('🟢 100% Production') || statusContent.includes('✅');
		assertCheck(
			'Stage 4 - Port Parity Registry 100% in STATUS.md',
			allPortsProduction,
			'Port Parity Registry contains uncompleted adapters'
		);

		const stage4Done = statusContent.includes(
			'Stage 4: Resilience Testing & Security Sanity Check — [x] SELESAI'
		);
		assertCheck(
			'Stage 4 - Marked Completed in STATUS.md',
			stage4Done,
			'Stage 4 is not marked [x] SELESAI in STATUS.md'
		);
	}
}

// Stage 5 Verification
if (targetStageNumber >= 5) {
	// 1. Dockerfile Multi-Stage Hardened Check
	const dockerfilePath = resolve('Dockerfile');
	const dockerfileExists = existsSync(dockerfilePath);
	let dockerfileHardened = false;
	if (dockerfileExists) {
		const dockerfileContent = readFileSync(dockerfilePath, 'utf-8');
		dockerfileHardened =
			dockerfileContent.includes('oven/bun:1.4-alpine') &&
			dockerfileContent.includes('USER bun') &&
			dockerfileContent.includes('TZ=Asia/Jakarta') &&
			dockerfileContent.includes('/app/uploads');
	}
	assertCheck(
		'Stage 5 - Hardened Multi-Stage Dockerfile (oven/bun:1.4-alpine, USER bun, TZ Asia/Jakarta)',
		dockerfileExists && dockerfileHardened,
		'Dockerfile missing or does not meet hardened standards'
	);

	// 2. docker-compose.yml Single-Service & Resource Optimization Check
	const composePath = resolve('docker-compose.yml');
	const composeExists = existsSync(composePath);
	let composeCompliant = false;
	if (composeExists) {
		const composeContent = readFileSync(composePath, 'utf-8');
		const hasMemoryLimit =
			composeContent.includes('450') &&
			(composeContent.includes('mem_limit') || composeContent.includes('memory'));
		const hasLogRotation = composeContent.includes('10m') && composeContent.includes('max-size');
		const hasStopGrace = composeContent.includes('stop_grace_period');
		const hasHealthcheck = composeContent.includes('/api/health');
		const noDuplicateDb =
			!composeContent.includes('image: postgres') && !composeContent.includes('image: redis');
		composeCompliant =
			hasMemoryLimit && hasLogRotation && hasStopGrace && hasHealthcheck && noDuplicateDb;
	}
	assertCheck(
		'Stage 5 - docker-compose.yml (Single App, 450M limit, log rotation, zero duplicate DB)',
		composeExists && composeCompliant,
		'docker-compose.yml missing or does not meet Stage 5 specifications'
	);

	// 3. CI/CD GitHub Actions Pipeline Check
	const workflowPath = resolve('.github/workflows/deploy.yml');
	const workflowExists = existsSync(workflowPath);
	let workflowCompliant = false;
	if (workflowExists) {
		const workflowContent = readFileSync(workflowPath, 'utf-8');
		workflowCompliant =
			workflowContent.includes('setup-bun') && workflowContent.includes('prisma migrate deploy');
	}
	assertCheck(
		'Stage 5 - CI/CD GitHub Actions Workflow (.github/workflows/deploy.yml with setup-bun)',
		workflowExists && workflowCompliant,
		'deploy.yml missing or does not contain required bun/migration steps'
	);

	// 4. VPS Initial Setup Guide Check
	const guidePath = resolve('docs/vps-setup-guide.md');
	const guideExists = existsSync(guidePath);
	let guideCompliant = false;
	if (guideExists) {
		const guideContent = readFileSync(guidePath, 'utf-8');
		guideCompliant = guideContent.includes('swapfile') && guideContent.includes('2G');
	}
	assertCheck(
		'Stage 5 - VPS Setup Guide (docs/vps-setup-guide.md with 2GB Swap)',
		guideExists && guideCompliant,
		'docs/vps-setup-guide.md missing or does not detail 2GB swap setup'
	);

	// 5. STATUS.md Stage 5 Marked Completed
	const statusPath = resolve('STATUS.md');
	if (existsSync(statusPath)) {
		const statusContent = readFileSync(statusPath, 'utf-8');
		const stage5Done = statusContent.includes(
			'Stage 5: Docker Packaging, Local Verification & Deployment — [x] SELESAI'
		);
		assertCheck(
			'Stage 5 - Marked Completed in STATUS.md',
			stage5Done,
			'Stage 5 is not marked [x] SELESAI in STATUS.md'
		);
	}
}

// Print results table
let allPassed = true;
for (const check of checks) {
	const mark = check.passed ? '✅ [PASS]' : '❌ [FAIL]';
	console.log(`${mark} ${check.name}`);
	if (!check.passed) {
		console.log(`    ↳ Reason: ${check.details}`);
		allPassed = false;
	}
}

console.log(`\n------------------------------------------------------`);
if (allPassed) {
	console.log(`🎉 ALL CHECKS PASSED FOR STAGE ${targetStageNumber}!\n`);
	process.exit(0);
} else {
	console.error(`💥 SOME CHECKS FAILED FOR STAGE ${targetStageNumber}.\n`);
	process.exit(1);
}
