/**
 * Language-aware navigation helpers — single source of truth for URL logic.
 * English lives at the root, Indonesian under `/id`. Used by the nav,
 * mobile drawer, footer and the root layout so the rules are never duplicated.
 */

export const isHomePath = (pathname: string): boolean => pathname === '/' || pathname === '/id';

export const isIdPath = (pathname: string): boolean => pathname.startsWith('/id');

/** Home URL for the current path language. */
export const homeHrefFor = (pathname: string): string => (isIdPath(pathname) ? '/id' : '/');

/**
 * Section-anchor link, always absolute (with the language prefix) so it is a
 * valid input for `resolve()`: `/#about` on the English home page,
 * `/id/#about` on the Indonesian home page and on any other page.
 */
export const anchorHrefFor = (pathname: string, sectionId: string): string =>
	`${isIdPath(pathname) ? '/id' : ''}/#${sectionId}`;

/** Sibling URL in the other language (crawlable `<a>` for the language switch). */
export const otherLanguageHrefFor = (pathname: string): string =>
	isIdPath(pathname) ? pathname.slice(3) || '/' : `/id${pathname}`;

/** Absolute English URL for `<link rel="alternate" hreflang="en">`. */
export const englishHrefFor = (domain: string, pathname: string): string =>
	`${domain}${isIdPath(pathname) ? pathname.slice(3) || '/' : pathname}`;

/** Absolute Indonesian URL for `<link rel="alternate" hreflang="id">`. */
export const indonesianHrefFor = (domain: string, pathname: string): string =>
	`${domain}${isIdPath(pathname) ? pathname : `/id${pathname === '/' ? '' : pathname}`}`;
