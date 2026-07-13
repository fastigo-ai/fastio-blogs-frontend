import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router";

import { getBlogBySlug } from "../services/blogApi";

import type { BlogPost } from "../types/blog";


const BlogDetails = () => {
  const { slug } = useParams();

  const [blog, setBlog] =
    useState<BlogPost | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  useEffect(() => {
    const loadBlog = async () => {
      if (!slug) {
        setError("Blog slug is missing");
        setIsLoading(false);
        return;
      }

      try {
        const blogData =
          await getBlogBySlug(slug);

        setBlog(blogData);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load blog"
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadBlog();
  }, [slug]);


  if (isLoading) {
    return (
      <div className="public-blog-container">
        Loading blog...
      </div>
    );
  }


  if (error || !blog) {
    return (
      <div className="public-blog-container">
        <div className="error-message">
          {error || "Blog not found"}
        </div>
      </div>
    );
  }


  return (
    <article className="public-blog-container">
      <Link
        className="back-link"
        to="/admin/blogs"
      >
        ← Back to admin panel
      </Link>

      <div className="blog-category">
        {blog.segment}
      </div>

      <h1 className="public-blog-title">
        {blog.title}
      </h1>

      <p className="public-blog-description">
        {blog.shortDescription}
      </p>

      <div className="blog-meta">
        <span>
          By {blog.author.name}
        </span>

        <span>
          {new Date(
            blog.publishDate
          ).toLocaleDateString()}
        </span>

        <span>{blog.readTime}</span>
      </div>

      <img
        className="public-featured-image"
        src={blog.featuredImage}
        alt={blog.title}
      />

      {/*
        This displays HTML entered through
        the admin panel.
      */}
      <div
        className="blog-content"
        dangerouslySetInnerHTML={{
          __html: blog.content,
        }}
      />

      <div className="blog-tags">
        {blog.tags.map((tag) => (
          <span key={tag}>
            #{tag}
          </span>
        ))}
      </div>
    </article>
  );
};

export default BlogDetails;