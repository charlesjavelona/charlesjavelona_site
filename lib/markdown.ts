// lib/markdown.ts
import { marked } from 'marked';
import fs from 'fs';
import path from 'path';
import { postMeta, type Section } from './frontmatter';
import { stripHidden } from './hidden';

export interface BlogPost {
  title: string;
  date: string;
  content: string;
  slug: string;
  draft: boolean;
  unlisted: boolean;
  previousUrls: string[];
  section: Section;
}

export async function getMarkdownContent(filename: string): Promise<BlogPost> {
  const filePath = path.join(process.cwd(), 'posts', filename);
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const slug = filename.replace('.md', '');
  const { title, date, draft, unlisted, previousUrls, section, body } = postMeta(fileContent, slug);

  return {
    title,
    date,
    content: await marked(stripHidden(body)),
    slug,
    draft,
    unlisted,
    previousUrls,
    section,
  };
}

export function getAllMarkdownFiles(): string[] {
  const contentDir = path.join(process.cwd(), 'posts');
  return fs.readdirSync(contentDir).filter(file => file.endsWith('.md'));
}

export async function getAllBlogPosts(): Promise<BlogPost[]> {
  const files = getAllMarkdownFiles();
  const posts = await Promise.all(files.map(file => getMarkdownContent(file)));
  const isDev = process.env.NODE_ENV === 'development';
  return posts.filter(post => isDev || !post.draft);
}

/** Listed posts for one page (Writing when section is null), newest first. */
export async function getListedPosts(section: Section): Promise<BlogPost[]> {
  return (await getAllBlogPosts())
    .filter((p) => !p.unlisted && p.section === section)
    .sort((a, b) => b.date.localeCompare(a.date));
}