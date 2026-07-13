import type {
  BlogPost,
  CreateBlogPayload,
} from "../types/blog";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api";

// Common function for reading backend errors
const getErrorMessage = async (
  response: Response,
  defaultMessage: string
): Promise<string> => {
  const errorData = await response
    .json()
    .catch(() => null);

  return (
    errorData?.detail ||
    errorData?.message ||
    defaultMessage
  );
};

// Upload image to FastAPI and receive Cloudinary URL
export const uploadBlogImage = async (
  imageFile: File
): Promise<string> => {
  const formData = new FormData();

  formData.append("file", imageFile);

  const response = await fetch(
    `${API_URL}/uploads/image`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        "Unable to upload image"
      )
    );
  }

  const data = await response.json();

  const imageUrl =
    data.secure_url ||
    data.url ||
    data.image_url;

  if (!imageUrl) {
    throw new Error(
      "Image URL was not returned by the backend"
    );
  }

  return imageUrl;
};

// Get all blogs
export const getBlogs = async (): Promise<
  BlogPost[]
> => {
  const response = await fetch(
    `${API_URL}/blogs`
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        "Unable to fetch blogs"
      )
    );
  }

  return response.json();
};

// Get one blog using slug
export const getBlogBySlug = async (
  slug: string
): Promise<BlogPost> => {
  const response = await fetch(
    `${API_URL}/blogs/${slug}`
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        "Unable to fetch blog"
      )
    );
  }

  return response.json();
};

// Create blog
export const createBlog = async (
  blog: CreateBlogPayload
): Promise<BlogPost> => {
  console.log("Blog payload sent:", blog);

  const response = await fetch(
    `${API_URL}/blogs/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(blog),
    }
  );

  const data = await response.json();

  console.log("Backend response:", data);

  if (!response.ok) {
    if (Array.isArray(data.detail)) {
      const errors = data.detail
        .map(
          (error: {
            loc?: Array<string | number>;
            msg?: string;
          }) => {
            const field =
              error.loc
                ?.filter((item) => item !== "body")
                .join(".") || "Unknown field";

            return `${field}: ${error.msg}`;
          }
        )
        .join("\n");

      throw new Error(errors);
    }

    throw new Error(
      data.detail || "Blog creation failed"
    );
  }

  return data;
};

// Update blog using slug
export const updateBlog = async (
  slug: string,
  blog: CreateBlogPayload
): Promise<BlogPost> => {
  const response = await fetch(
    `${API_URL}/blogs/${slug}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(blog),
    }
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        "Unable to update blog"
      )
    );
  }

  return response.json();
};

// Delete blog using ID
export const deleteBlog = async (
  blogId: string
): Promise<void> => {
  const response = await fetch(
    `${API_URL}/blogs/${blogId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        "Unable to delete blog"
      )
    );
  }
};