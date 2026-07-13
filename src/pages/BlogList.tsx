import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  deleteBlog,
  getBlogs,
} from "../services/blogApi";

import type { BlogPost } from "../types/blog";

const BlogList = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] =
    useState<boolean>(true);
  const [error, setError] =
    useState<string>("");

  // Fetch all blogs from the backend
  const loadBlogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const blogData = await getBlogs();

      setBlogs(blogData);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load blogs"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load blogs when the page opens
  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  // Delete selected blog
  const handleDelete = async (
    blog: BlogPost
  ) => {
    const shouldDelete = window.confirm(
      `Are you sure you want to delete "${blog.title}"?`
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteBlog(blog.id);

      // Remove deleted blog from the UI
      setBlogs((previousBlogs) =>
        previousBlogs.filter(
          (item) => item.id !== blog.id
        )
      );
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to delete blog"
      );
    }
  };

  // Format blog publish date safely
  const formatDate = (
    publishDate?: string
  ): string => {
    if (!publishDate) {
      return "Not published";
    }

    const date = new Date(publishDate);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  if (isLoading) {
    return (
      <div className="loading-message">
        Loading blogs...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Blog Posts</h1>

          <p>
            Manage all published blog posts.
          </p>
        </div>

        <Link
          className="primary-button"
          to="/admin/blogs/create"
        >
          Create Blog
        </Link>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadBlogs()}
          >
            Try Again
          </button>
        </div>
      )}

      {!error && blogs.length === 0 ? (
        <div className="empty-state">
          <h2>No blogs found</h2>

          <p>
            Create your first blog post.
          </p>

          <Link
            className="primary-button"
            to="/admin/blogs/create"
          >
            Create Blog
          </Link>
        </div>
      ) : null}

      {blogs.length > 0 && (
        <div className="blog-table-wrapper">
          <table className="blog-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Blog</th>
                <th>Segment</th>
                <th>Date</th>
                <th>Read time</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {blogs.map((blog) => (
                <tr key={blog.id}>
                  <td>
                    <img
                      className="table-image"
                      src={blog.featuredImage}
                      alt={blog.title}
                      loading="lazy"
                    />
                  </td>

                  <td>
                    <strong>
                      {blog.title}
                    </strong>

                    <div className="blog-slug">
                      /{blog.slug}
                    </div>
                  </td>

                  <td>
                    <span className="segment-badge">
                      {blog.segment}
                    </span>
                  </td>

                  <td>
                    {formatDate(
                      blog.publishDate
                    )}
                  </td>

                  <td>
                    {blog.readTime
                      ? `${blog.readTime} min`
                      : "—"}
                  </td>

                  <td>
                    <div className="action-buttons">
                      <Link
                        className="view-button"
                        to={`/blog/${blog.slug}`}
                      >
                        View
                      </Link>

                      <Link
                        className="edit-button"
                        to={`/admin/blogs/edit/${blog.slug}`}
                      >
                        Edit
                      </Link>

                      <button
                        className="delete-button"
                        type="button"
                        onClick={() =>
                          void handleDelete(blog)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BlogList;