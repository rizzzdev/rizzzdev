import { InMemoryAuthenticationAdapter } from './in-memory-authentication.adapter';
import { InMemoryServiceAdapter } from './in-memory-service.adapter';
import { InMemoryProjectAdapter } from './in-memory-project.adapter';
import { InMemoryPostAdapter } from './in-memory-post.adapter';
import { InMemoryTechStackAdapter } from './in-memory-tech-stack.adapter';
import { InMemoryPostCategoryAdapter } from './in-memory-post-category.adapter';
import { InMemoryProjectCategoryAdapter } from './in-memory-project-category.adapter';
import { InMemoryContactInquiryAdapter } from './in-memory-contact-inquiry.adapter';
import { InMemoryVisitAdapter } from './in-memory-visit.adapter';
import { InMemoryAuditLogAdapter } from './in-memory-audit-log.adapter';
import { InMemoryFileStorageAdapter } from './in-memory-file-storage.adapter';
import { InMemoryMediaAdapter } from './in-memory-media.adapter';
import { NoopCacheAdapter } from './noop-cache.adapter';

import type { AuthenticationPort } from '$lib/modules/authentication';
import type { ServicePort } from '$lib/modules/services';
import type { ProjectPort } from '$lib/modules/projects';
import type { PostPort } from '$lib/modules/posts';
import type { TechStackPort } from '$lib/modules/tech-stack';
import type { PostCategoryPort } from '$lib/modules/post-category';
import type { ProjectCategoryPort } from '$lib/modules/project-category';
import type { ContactInquiryPort } from '$lib/modules/contact-inquiries';
import type { VisitPort } from '$lib/modules/visits';
import type { AuditLogPort } from '$lib/modules/audit-logs';
import type { FileStoragePort } from '$lib/modules/file-storage';
import type { MediaPort } from '$lib/modules/media';
import type { CachePort } from './noop-cache.adapter';

export interface ApplicationAdapters {
	authenticationAdapter: AuthenticationPort;
	serviceAdapter: ServicePort;
	projectAdapter: ProjectPort;
	postAdapter: PostPort;
	techStackAdapter: TechStackPort;
	postCategoryAdapter: PostCategoryPort;
	projectCategoryAdapter: ProjectCategoryPort;
	contactInquiryAdapter: ContactInquiryPort;
	visitAdapter: VisitPort;
	auditLogAdapter: AuditLogPort;
	fileStorageAdapter: FileStoragePort;
	mediaAdapter: MediaPort;
	cacheAdapter: CachePort;
}

export const prototypeAdapters: ApplicationAdapters = {
	authenticationAdapter: new InMemoryAuthenticationAdapter(),
	serviceAdapter: new InMemoryServiceAdapter(),
	projectAdapter: new InMemoryProjectAdapter(),
	postAdapter: new InMemoryPostAdapter(),
	techStackAdapter: new InMemoryTechStackAdapter(),
	postCategoryAdapter: new InMemoryPostCategoryAdapter(),
	projectCategoryAdapter: new InMemoryProjectCategoryAdapter(),
	contactInquiryAdapter: new InMemoryContactInquiryAdapter(),
	visitAdapter: new InMemoryVisitAdapter(),
	auditLogAdapter: new InMemoryAuditLogAdapter(),
	fileStorageAdapter: new InMemoryFileStorageAdapter(),
	mediaAdapter: new InMemoryMediaAdapter(),
	cacheAdapter: new NoopCacheAdapter()
};
