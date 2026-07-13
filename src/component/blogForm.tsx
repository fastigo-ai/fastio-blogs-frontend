import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import type {
  BlogPost,
  BlogSegment,
  CreateBlogPayload,
} from "../types/blog";

import { uploadBlogImage } from "../services/blogApi";

interface BlogFormProps {
  existingBlog?: BlogPost;
  submitButtonText: string;
  onSubmit: (blog: CreateBlogPayload) => Promise<void>;
}

interface FormState {
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  publishDate: string;

  authorName: string;
  authorAvatar: string;
  authorDesignation: string;

  tags: string;
  segment: BlogSegment;

  metaTitle: string;
  metaDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
}

// Convert ISO date into datetime-local format.
const convertToDateTimeLocal = (
  date?: string
): string => {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const timezoneOffset =
    parsedDate.getTimezoneOffset() * 60_000;

  return new Date(
    parsedDate.getTime() - timezoneOffset
  )
    .toISOString()
    .slice(0, 16);
};

// Create form values for create and edit pages.
const createInitialState = (
  blog?: BlogPost
): FormState => ({
  title: blog?.title ?? "",
  slug: blog?.slug ?? "",
  shortDescription:
    blog?.shortDescription ?? "",
  content: blog?.content ?? "",

  publishDate: convertToDateTimeLocal(
    blog?.publishDate
  ),

  authorName:
    blog?.author?.name ?? "",

  authorAvatar:
    blog?.author?.avatar ?? "",

  authorDesignation:
    blog?.author?.designation ?? "",

  tags:
    blog?.tags?.join(", ") ?? "",

  segment:
    blog?.segment ?? "other",

  metaTitle:
    blog?.seo?.metaTitle ?? "",

  metaDescription:
    blog?.seo?.metaDescription ?? "",

  seoKeywords:
    blog?.seo?.keywords?.join(", ") ?? "",

  canonicalUrl:
    blog?.seo?.canonicalUrl ?? "",
});

const BlogForm = ({
  existingBlog,
  submitButtonText,
  onSubmit,
}: BlogFormProps) => {
  const [form, setForm] = useState<FormState>(
    () => createInitialState(existingBlog)
  );

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] =
    useState<string>(
      existingBlog?.featuredImage ?? ""
    );

  const [isSaving, setIsSaving] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string>("");

  // Load existing blog information on edit page.
  useEffect(() => {
    setForm(createInitialState(existingBlog));

    setImagePreview(
      existingBlog?.featuredImage ?? ""
    );

    setImageFile(null);
    setError("");
  }, [existingBlog]);

  // Remove temporary browser image URLs from memory.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (
    event: ChangeEvent<
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    } as FormState));
  };

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedImageTypes.includes(file.type)) {
      setError(
        "Only JPG, JPEG, PNG and WebP images are allowed."
      );

      event.target.value = "";
      return;
    }

    const maximumImageSize =
      5 * 1024 * 1024;

    if (file.size > maximumImageSize) {
      setError(
        "Image size must be less than 5 MB."
      );

      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);

    const temporaryPreview =
      URL.createObjectURL(file);

    setImagePreview(temporaryPreview);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setIsSaving(true);

    try {
      const title = form.title.trim();
      const shortDescription =
        form.shortDescription.trim();
      const content = form.content.trim();
      const authorName =
        form.authorName.trim();
      const metaTitle =
        form.metaTitle.trim();
      const metaDescription =
        form.metaDescription.trim();

      if (
        !title ||
        !shortDescription ||
        !content ||
        !authorName ||
        !metaTitle ||
        !metaDescription
      ) {
        throw new Error(
          "Please complete all required fields."
        );
      }

      /*
      On edit page, use the existing Cloudinary
      image when a new image is not selected.
      */
      let featuredImage =
        existingBlog?.featuredImage ?? "";

      /*
      Upload a newly selected image first.

      React → FastAPI → Cloudinary
      */
      if (imageFile) {
        featuredImage =
          await uploadBlogImage(imageFile);
      }

      if (!featuredImage) {
        throw new Error(
          "Please select a featured image."
        );
      }

      const tags = form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      const seoKeywords =
        form.seoKeywords
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean);

      let publishDate: string | undefined;

      if (form.publishDate) {
        const selectedDate =
          new Date(form.publishDate);

        if (
          Number.isNaN(selectedDate.getTime())
        ) {
          throw new Error(
            "Please select a valid publish date."
          );
        }

        publishDate =
          selectedDate.toISOString();
      }

      const blogPayload: CreateBlogPayload = {
        title,

        slug:
          form.slug.trim() || undefined,

        shortDescription,

        content,

        // Permanent Cloudinary URL
        featuredImage,

        publishDate,

        author: {
          name: authorName,

          avatar:
            form.authorAvatar.trim() ||
            undefined,

          designation:
            form.authorDesignation.trim() ||
            undefined,
        },

        tags,

        segment: form.segment,

        seo: {
          metaTitle,

          metaDescription,

          keywords: seoKeywords,

          canonicalUrl:
            form.canonicalUrl.trim() ||
            undefined,
        },
      };

      await onSubmit(blogPayload);
    } catch (error) {
      console.error(
        "Blog save error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to save blog."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      className="blog-form"
      onSubmit={handleSubmit}
    >
      {error && (
        <div
          className="error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Blog information */}
      <section className="form-section">
        <h2>Blog information</h2>

        <div className="form-group">
          <label htmlFor="title">
            Blog title
          </label>

          <input
            id="title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter blog title"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="slug">
            Slug
          </label>

          <input
            id="slug"
            name="slug"
            type="text"
            value={form.slug}
            onChange={handleChange}
            placeholder="Leave empty to generate automatically"
          />
        </div>

        <div className="form-group">
          <label htmlFor="shortDescription">
            Short description
          </label>

          <textarea
            id="shortDescription"
            name="shortDescription"
            rows={3}
            value={form.shortDescription}
            onChange={handleChange}
            placeholder="Write a short description"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">
            Blog content
          </label>

          <textarea
            id="content"
            name="content"
            rows={15}
            value={form.content}
            onChange={handleChange}
            placeholder="<h2>Introduction</h2><p>Write your blog content...</p>"
            required
          />

          <small>
            You can currently enter HTML content.
          </small>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="segment">
              Segment
            </label>

            <select
              id="segment"
              name="segment"
              value={form.segment}
              onChange={handleChange}
              required
            >
              <option value="ai-ml">
                AI and ML
              </option>

              <option value="healthcare">
                Healthcare
              </option>

              <option value="finance">
                Finance
              </option>

              <option value="telecom">
                Telecom
              </option>

              <option value="other">
                Other
              </option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="publishDate">
              Publish date
            </label>

            <input
              id="publishDate"
              name="publishDate"
              type="datetime-local"
              value={form.publishDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tags">
            Tags
          </label>

          <input
            id="tags"
            name="tags"
            type="text"
            value={form.tags}
            onChange={handleChange}
            placeholder="AI, Automation, Healthcare"
          />

          <small>
            Separate tags using commas.
          </small>
        </div>
      </section>

      {/* Featured image */}
      <section className="form-section">
        <h2>Featured image</h2>

        <div className="form-group">
          <label htmlFor="featuredImage">
            Select image
          </label>

          <input
            id="featuredImage"
            name="featuredImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            required={
              !existingBlog?.featuredImage
            }
          />

          <small>
            JPG, PNG or WebP. Maximum size: 5 MB.
          </small>
        </div>

        {imagePreview && (
          <img
            className="image-preview"
            src={imagePreview}
            alt="Featured blog preview"
          />
        )}
      </section>

      {/* Author information */}
      <section className="form-section">
        <h2>Author information</h2>

        <div className="form-group">
          <label htmlFor="authorName">
            Author name
          </label>

          <input
            id="authorName"
            name="authorName"
            type="text"
            value={form.authorName}
            onChange={handleChange}
            placeholder="Enter author name"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="authorAvatar">
              Author image URL
            </label>

            <input
              id="authorAvatar"
              name="authorAvatar"
              type="url"
              value={form.authorAvatar}
              onChange={handleChange}
              placeholder="https://example.com/author.jpg"
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorDesignation">
              Author designation
            </label>

            <input
              id="authorDesignation"
              name="authorDesignation"
              type="text"
              value={
                form.authorDesignation
              }
              onChange={handleChange}
              placeholder="Technology Writer"
            />
          </div>
        </div>
      </section>

      {/* SEO information */}
      <section className="form-section">
        <h2>SEO information</h2>

        <div className="form-group">
          <label htmlFor="metaTitle">
            Meta title
          </label>

          <input
            id="metaTitle"
            name="metaTitle"
            type="text"
            value={form.metaTitle}
            onChange={handleChange}
            placeholder="Enter meta title"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="metaDescription">
            Meta description
          </label>

          <textarea
            id="metaDescription"
            name="metaDescription"
            rows={3}
            value={form.metaDescription}
            onChange={handleChange}
            placeholder="Enter meta description"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="seoKeywords">
            SEO keywords
          </label>

          <input
            id="seoKeywords"
            name="seoKeywords"
            type="text"
            value={form.seoKeywords}
            onChange={handleChange}
            placeholder="AI blog, automation, machine learning"
          />

          <small>
            Separate keywords using commas.
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="canonicalUrl">
            Canonical URL
          </label>

          <input
            id="canonicalUrl"
            name="canonicalUrl"
            type="url"
            value={form.canonicalUrl}
            onChange={handleChange}
            placeholder="https://example.com/blog/blog-slug"
          />
        </div>
      </section>

      <button
        className="primary-button"
        type="submit"
        disabled={isSaving}
      >
        {isSaving
          ? "Saving blog..."
          : submitButtonText}
      </button>
    </form>
  );
};

export default BlogForm;