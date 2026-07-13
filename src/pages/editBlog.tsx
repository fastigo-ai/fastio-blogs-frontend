import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router";

import BlogForm from "../component/blogForm";

import {
  getBlogBySlug,
  updateBlog,
} from "../services/blogApi";

import type {
  BlogPost,
  CreateBlogPayload,
} from "../types/blog";


const EditBlog = () => {
  const { slug } = useParams();

  const navigate = useNavigate();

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


  const handleUpdateBlog = async (
    payload: CreateBlogPayload
  ) => {
    if (!blog) {
      return;
    }

    await updateBlog(blog.id, payload);

    alert("Blog updated successfully");

    navigate("/admin/blogs");
  };


  if (isLoading) {
    return <p>Loading blog...</p>;
  }


  if (error || !blog) {
    return (
      <div className="error-message">
        {error || "Blog not found"}
      </div>
    );
  }


  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Edit Blog</h1>

          <p>
            Update blog content and information.
          </p>
        </div>
      </div>

      <BlogForm
        existingBlog={blog}
        submitButtonText="Update Blog"
        onSubmit={handleUpdateBlog}
      />
    </div>
  );
};

export default EditBlog;