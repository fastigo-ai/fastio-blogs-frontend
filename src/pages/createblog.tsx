import { useNavigate } from "react-router";

import BlogForm from "../component/blogForm";

import { createBlog } from "../services/blogApi";

import type {
  CreateBlogPayload,
} from "../types/blog";


const CreateBlog = () => {
  const navigate = useNavigate();


  const handleCreateBlog = async (
    blog: CreateBlogPayload
  ) => {
    await createBlog(blog);

    alert("Blog published successfully");

    navigate("/admin/blogs");
  };


  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Create Blog</h1>

          <p>
            Create and publish a new blog post.
          </p>
        </div>
      </div>

      <BlogForm
        submitButtonText="Publish Blog"
        onSubmit={handleCreateBlog}
      />
    </div>
  );
};

export default CreateBlog;