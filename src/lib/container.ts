import { productionAdapters } from '$lib/adapters';

import { AuthenticationRepository, AuthenticationService } from '$lib/modules/authentication';
import { ServiceRepository, ServiceService } from '$lib/modules/services';
import { ProjectRepository, ProjectService } from '$lib/modules/projects';
import { PostRepository, PostService } from '$lib/modules/posts';
import { TechStackRepository, TechStackService } from '$lib/modules/tech-stack';
import { PostCategoryRepository, PostCategoryService } from '$lib/modules/post-category';
import { ProjectCategoryRepository, ProjectCategoryService } from '$lib/modules/project-category';
import { ContactInquiryRepository, ContactInquiryService } from '$lib/modules/contact-inquiries';
import { VisitRepository, VisitService } from '$lib/modules/visits';
import { AuditLogRepository, AuditLogService } from '$lib/modules/audit-logs';
import { FileStorageRepository, FileStorageService } from '$lib/modules/file-storage';
import { MediaRepository, MediaService } from '$lib/modules/media';

// 1-Line Swappable Adapters Configuration (productionAdapters / prototypeAdapters)
const currentAdapters = productionAdapters;

// Repositories
const authenticationRepository = new AuthenticationRepository(
	currentAdapters.authenticationAdapter
);
const serviceRepository = new ServiceRepository(currentAdapters.serviceAdapter);
const projectRepository = new ProjectRepository(currentAdapters.projectAdapter);
const postRepository = new PostRepository(currentAdapters.postAdapter);
const techStackRepository = new TechStackRepository(currentAdapters.techStackAdapter);
const postCategoryRepository = new PostCategoryRepository(currentAdapters.postCategoryAdapter);
const projectCategoryRepository = new ProjectCategoryRepository(
	currentAdapters.projectCategoryAdapter
);
const contactInquiryRepository = new ContactInquiryRepository(
	currentAdapters.contactInquiryAdapter
);
const visitRepository = new VisitRepository(currentAdapters.visitAdapter);
const auditLogRepository = new AuditLogRepository(currentAdapters.auditLogAdapter);
const fileStorageRepository = new FileStorageRepository(currentAdapters.fileStorageAdapter);
const mediaRepository = new MediaRepository(currentAdapters.mediaAdapter);

// Services
export const authenticationService = new AuthenticationService(authenticationRepository);
export const serviceService = new ServiceService(serviceRepository);
export const projectService = new ProjectService(projectRepository);
export const postService = new PostService(postRepository);
export const techStackService = new TechStackService(techStackRepository);
export const postCategoryService = new PostCategoryService(postCategoryRepository);
export const projectCategoryService = new ProjectCategoryService(projectCategoryRepository);
export const contactInquiryService = new ContactInquiryService(contactInquiryRepository);
export const visitService = new VisitService(visitRepository);
export const auditLogService = new AuditLogService(auditLogRepository);
export const fileStorageService = new FileStorageService(fileStorageRepository);
export const mediaService = new MediaService(mediaRepository);

export const container = {
	authenticationService,
	serviceService,
	projectService,
	postService,
	techStackService,
	postCategoryService,
	projectCategoryService,
	contactInquiryService,
	visitService,
	auditLogService,
	fileStorageService,
	mediaService,
	cacheAdapter: currentAdapters.cacheAdapter
};

export const applicationContainer = container;
