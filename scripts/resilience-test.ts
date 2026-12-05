import { prisma } from '../src/lib/db';
import { authenticationService } from '../src/lib/container';
import bcrypt from 'bcrypt';

async function runResilienceAndSecurityAudit(): Promise<void> {
	console.log('\n======================================================');
	console.log('🛡️ RUNNING AUTOMATED RESILIENCE & SECURITY AUDIT');
	console.log('======================================================\n');

	let totalAssertions = 0;
	let passedAssertions = 0;

	function assert(testTitle: string, condition: boolean, detailsIfFailed: string): void {
		totalAssertions++;
		if (condition) {
			passedAssertions++;
			console.log(`✅ [PASS] ${testTitle}`);
		} else {
			console.error(`❌ [FAIL] ${testTitle}: ${detailsIfFailed}`);
		}
	}

	// ---------------------------------------------------------------------------
	// 1. Audit OWASP Zero-Credential Echo & Password Hashing
	// ---------------------------------------------------------------------------
	console.log('\n--- 1. OWASP Security: Zero-Credential Echo & Password Security ---');

	// Verify Bcrypt Cost Factor 12
	const testAdmin = await prisma.user.findFirst({
		where: { username: 'admin', deletedAt: null }
	});
	assert('Admin user exists in database', testAdmin !== null, 'Admin user not found');

	if (testAdmin) {
		const hashRoundsMatch =
			testAdmin.passwordHash.startsWith('$2b$12$') || testAdmin.passwordHash.startsWith('$2a$12$');
		assert(
			'Password hashed with Bcrypt Cost Factor 12 ($2b$12$ / $2a$12$)',
			hashRoundsMatch,
			`Expected cost factor 12 prefix, got: ${testAdmin.passwordHash.substring(0, 7)}`
		);

		const passwordValid = await bcrypt.compare('admin123', testAdmin.passwordHash);
		assert(
			'Valid password verifies correctly',
			passwordValid,
			'Password comparison failed for valid password'
		);

		const wrongPasswordFails = !(await bcrypt.compare('wrongPassword123', testAdmin.passwordHash));
		assert(
			'Invalid password rejected cleanly',
			wrongPasswordFails,
			'Invalid password unexpectedly accepted'
		);
	}

	// Verify Authentication Service never leaks credentials or password in exceptions
	let loginFailedCleanly = false;
	let thrownErrorMessage = '';
	try {
		await authenticationService.loginWithCredentials(
			{ username: 'admin', password: 'wrongPassword999' },
			{ ipAddress: '127.0.0.1', userAgent: 'resilience-test' }
		);
	} catch (errorInstance: unknown) {
		loginFailedCleanly = true;
		thrownErrorMessage =
			errorInstance instanceof Error ? errorInstance.message : String(errorInstance);
	}

	assert(
		'Failed login throws generic error without credential echo',
		loginFailedCleanly && thrownErrorMessage === 'Username atau password salah',
		`Expected 'Username atau password salah', got: '${thrownErrorMessage}'`
	);

	// ---------------------------------------------------------------------------
	// 2. Audit Soft Delete & Partial Unique Index Integrity
	// ---------------------------------------------------------------------------
	console.log('\n--- 2. Database Integrity: Soft Delete & Partial Unique Index ---');

	const uniqueTestSlug = `resilience-tech-test-${Date.now()}`;

	// Step A: Create record
	const recordA = await prisma.techStack.create({
		data: {
			slug: uniqueTestSlug,
			name: 'Test Resilience Tech',
			role: 'Testing',
			sortOrder: 999,
			createdBy: 'resilience-suite'
		}
	});
	assert(
		'TechStack record A created successfully',
		recordA.id !== undefined && recordA.slug === uniqueTestSlug,
		'Failed to create record A'
	);

	// Step B: Attempt duplicate active record (should throw unique constraint error)
	let duplicateBlocked = false;
	try {
		await prisma.techStack.create({
			data: {
				slug: uniqueTestSlug,
				name: 'Test Resilience Duplicate',
				role: 'Testing Duplicate',
				sortOrder: 1000,
				createdBy: 'resilience-suite'
			}
		});
	} catch {
		duplicateBlocked = true;
	}
	assert(
		'Duplicate active slug blocked by Partial Unique Index',
		duplicateBlocked,
		'Unique constraint failed to block active duplicate'
	);

	// Step C: Soft delete record A
	const softDeletedA = await prisma.techStack.update({
		where: { id: recordA.id },
		data: {
			deletedAt: new Date(),
			deletedBy: 'resilience-suite'
		}
	});
	assert(
		'Record A soft-deleted with deletedAt and deletedBy set',
		softDeletedA.deletedAt !== null && softDeletedA.deletedBy === 'resilience-suite',
		'Soft delete fields not populated'
	);

	// Step D: Re-create record B with the exact same slug (must succeed due to Partial Unique Index WHERE deleted_at IS NULL)
	let reCreationSucceeded = false;
	try {
		const recordB = await prisma.techStack.create({
			data: {
				slug: uniqueTestSlug,
				name: 'Test Resilience Tech Re-created',
				role: 'Testing Re-creation',
				sortOrder: 1001,
				createdBy: 'resilience-suite'
			}
		});
		reCreationSucceeded = Boolean(recordB.id);
	} catch (errorInstance: unknown) {
		console.error('Re-creation error:', errorInstance);
	}

	assert(
		'Re-creation of identical slug succeeds when previous is soft-deleted (Partial Unique Index)',
		reCreationSucceeded,
		'Failed to create new record with same slug after soft-delete'
	);

	// Cleanup test records
	await prisma.techStack.deleteMany({
		where: { slug: uniqueTestSlug }
	});

	// ---------------------------------------------------------------------------
	// 3. SSR Safe DTO Serialization Check
	// ---------------------------------------------------------------------------
	console.log('\n--- 3. Safe SSR Serialization (Zero Decimal Crash) ---');

	// Verify that querying services, projects, posts produces plain JSON-serializable primitives
	const allProjects = await prisma.project.findMany({
		where: { deletedAt: null }
	});

	let hasSerializationIssue = false;
	try {
		const serializedProjects = JSON.stringify(allProjects);
		JSON.parse(serializedProjects);
	} catch {
		hasSerializationIssue = true;
	}

	assert(
		'Prisma entities serialize cleanly to standard JSON (No unsupported types/Decimal crashes)',
		!hasSerializationIssue && allProjects.length > 0,
		'Serialization error detected in Project entities'
	);

	// ---------------------------------------------------------------------------
	// 4. Double-Submit Prevention Pattern Audit
	// ---------------------------------------------------------------------------
	console.log('\n--- 4. UI Double-Submit Prevention Pattern ---');

	// Inspect admin forms to verify presence of submitting / disabled state
	const formFilesToCheck = [
		'src/lib/components/organisms/quick-login-form.svelte',
		'src/routes/admin/services/+page.svelte',
		'src/routes/admin/projects/+page.svelte',
		'src/routes/admin/posts/+page.svelte'
	];

	let formsProtected = true;
	const { readFileSync } = await import('node:fs');
	for (const formFile of formFilesToCheck) {
		const fileText = readFileSync(formFile, 'utf-8');
		const hasDisabledOrSubmittingState =
			fileText.includes('disabled=') ||
			fileText.includes('submitting') ||
			fileText.includes('isSubmitting') ||
			fileText.includes('busy');
		if (!hasDisabledOrSubmittingState) {
			formsProtected = false;
			console.error(`Form file ${formFile} lacks submission disable lock`);
		}
	}

	assert(
		'Form templates have submission locks / disabled state bindings',
		formsProtected,
		'Some form templates lack double-submit protection'
	);

	// ---------------------------------------------------------------------------
	// 5. Deep Healthcheck Endpoint Verification
	// ---------------------------------------------------------------------------
	console.log('\n--- 5. Deep Healthcheck Verification ---');

	const healthcheckStart = performance.now();
	let healthcheckPassed = false;
	let queryLatencyMs = 0;
	try {
		await prisma.$queryRaw`SELECT 1`;
		queryLatencyMs = Math.round(performance.now() - healthcheckStart);
		healthcheckPassed = true;
	} catch (errorInstance: unknown) {
		console.error('Healthcheck query failed:', errorInstance);
	}

	assert(
		'Database query latency check passes (<200ms)',
		healthcheckPassed && queryLatencyMs < 200,
		`Latency was ${queryLatencyMs}ms or query failed`
	);

	const memoryUsage = process.memoryUsage();
	assert(
		'Heap memory reported and within normal range (<500MB)',
		memoryUsage.heapUsed < 500 * 1024 * 1024,
		`Heap used was ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`
	);

	// ---------------------------------------------------------------------------
	// Summary
	// ---------------------------------------------------------------------------
	console.log('\n------------------------------------------------------');
	console.log(
		`Audited ${totalAssertions} assertions: ${passedAssertions} PASSED, ${totalAssertions - passedAssertions} FAILED.`
	);
	if (passedAssertions === totalAssertions) {
		console.log('🎉 ALL RESILIENCE & SECURITY AUDITS PASSED!\n');
	} else {
		console.error('💥 RESILIENCE & SECURITY AUDIT FAILED!\n');
		process.exit(1);
	}
}

runResilienceAndSecurityAudit()
	.catch((errorInstance: unknown) => {
		console.error('Audit failed with unexpected error:', errorInstance);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
