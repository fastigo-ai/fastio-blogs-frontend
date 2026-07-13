export type BlogSegment =
  | "ai-ml"
  | "healthcare"
  | "finance"
  | "telecom"
  | "other";


export interface BlogAuthor {
  name: string;
  avatar?: string;
  designation?: string;
}


export interface BlogSEO {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl?: string;
}


export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  featuredImage: string;
  author: BlogAuthor;
  publishDate: string;
  tags: string[];
  segment: BlogSegment;
  seo: BlogSEO;
  readTime: string;
}


export interface CreateBlogPayload {
  title: string;
  slug?: string;
  shortDescription: string;
  content: string;
  featuredImage: string;
  author: BlogAuthor;
  publishDate?: string;
  tags: string[];
  segment: BlogSegment;
  seo: BlogSEO;
}