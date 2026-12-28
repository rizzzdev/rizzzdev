import { PrismaAuthenticationAdapter } from './prisma-authentication.adapter';
import { PrismaServiceAdapter } from './prisma-service.adapter';
import { PrismaProjectAdapter } from './prisma-project.adapter';
import { PrismaPostAdapter } from './prisma-post.adapter';
import { PrismaTechStackAdapter } from './prisma-tech-stack.adapter';
import { PrismaPostCategoryAdapter } from './prisma-post-category.adapter';
import { PrismaProjectCategoryAdapter } from './prisma-project-category.adapter';
import { PrismaContactInquiryAdapter } from './prisma-contact-inquiry.adapter';
import { PrismaVisitAdapter } from './prisma-visit.adapter';
import { PrismaAuditLogAdapter } from './prisma-audit-log.adapter';
import { DiskFileStorageAdapter } from './disk-file-storage.adapter';
import { PrismaMediaAdapter } from './prisma-media.adapter';
import { RedisCacheAdapter } from './redis-cache.adapter';
import type { ApplicationAdapters } from './prototype';

export const productionAdapters: ApplicationAdapters = {
	authenticationAdapter: new PrismaAuthenticationAdapter(),
	serviceAdapter: new PrismaServiceAdapter(),
	projectAdapter: new PrismaProjectAdapter(),
	postAdapter: new PrismaPostAdapter(),
	techStackAdapter: new PrismaTechStackAdapter(),
	postCategoryAdapter: new PrismaPostCategoryAdapter(),
	projectCategoryAdapter: new PrismaProjectCategoryAdapter(),
	contactInquiryAdapter: new PrismaContactInquiryAdapter(),
	visitAdapter: new PrismaVisitAdapter(),
	auditLogAdapter: new PrismaAuditLogAdapter(),
	fileStorageAdapter: new DiskFileStorageAdapter(),
	mediaAdapter: new PrismaMediaAdapter(),
	cacheAdapter: new RedisCacheAdapter()
};
