import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import api from "../../lib/api";

interface CreatePostResponse {
  message: string;
  post: {
    id: string;
    content: string;
    tags: string[];
  };
}

const CreatePostPage = () => {
  const navigate = useNavigate();

  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanContent = content.trim();

    if (!cleanContent) {
      setError("Please write something before publishing.");
      return;
    }

    if (cleanContent.length > 5000) {
      setError("Your discussion cannot exceed 5,000 characters.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    if (tags.length > 5) {
      setError("You can add a maximum of 5 tags.");
      return;
    }

    if (tags.some((tag) => tag.length > 30)) {
      setError("Each tag must be 30 characters or fewer.");
      return;
    }

    if (new Set(tags).size !== tags.length) {
      setError("Please remove duplicate tags.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post<CreatePostResponse>(
        "/community/posts",
        {
          content: cleanContent,
          mentions: [],
          tags,
        }
      );

      navigate(`/community/${response.data.post.id}`);
    } catch (err: any) {
      console.error("Community post creation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to publish your discussion. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#172033]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-xl font-bold tracking-tight">
            Rate My <span className="text-blue-600">Manager</span>
          </Link>

          <span className="text-sm font-semibold text-gray-500">
            COMMUNITY
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8">
        <Link
          to="/community"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to discussions
        </Link>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Workplace community
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Start a discussion
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Share a workplace experience, ask a question, or start a
            conversation with the community.
          </p>

          <form onSubmit={submitPost} className="mt-7 space-y-6">
            <div>
              <label
                htmlFor="discussion-content"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Your discussion
              </label>

              <textarea
                id="discussion-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="What would you like to discuss?"
                rows={9}
                maxLength={5000}
                required
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm leading-7 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-right text-xs text-gray-400">
                {content.length}/5000
              </p>
            </div>

            <div>
              <label
                htmlFor="discussion-tags"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Tags <span className="font-normal text-gray-400">(optional)</span>
              </label>

              <input
                id="discussion-tags"
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="management, workplace, career"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-gray-400">
                Separate tags with commas. Maximum 5 tags.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <Link
                to="/community"
                className="rounded-xl border border-gray-200 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={!content.trim() || submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? "Publishing..." : "Publish discussion"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreatePostPage;