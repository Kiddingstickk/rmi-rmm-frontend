
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../rmi/lib/useAuth";
import {
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";
import api from "../../lib/api";

interface CommunityPost {
  id: string;
  content: string;
  mentions: unknown[];
  tags: string[];
  author: {
    username: string;
    avatarColor: string;
    avatarInitial: string;
    bio: string;
  } | null;
  upvotesCount: number;
  downvotesCount: number;
  score: number;
  commentsCount: number;
  userVote: number | null;
  createdAt: string;
}

interface FeedResponse {
  sort: string;
  posts: CommunityPost[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface MyCommunityProfileResponse {
  profile: {
    username: string;
  };
}

const CommunityFeed = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [votingPostIds, setVotingPostIds] = useState<string[]>([]);
  const [voteError, setVoteError] = useState("");

  const [myUsername, setMyUsername] = useState<string | null>(null);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const [savingPost, setSavingPost] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [postActionError, setPostActionError] = useState("");

  // Fetch the current user's Community profile.
  useEffect(() => {
    if (!isLoggedIn) {
      setMyUsername(null);
      return;
    }

    let cancelled = false;

    const fetchMyProfile = async () => {
      try {
        const response =
          await api.get<MyCommunityProfileResponse>("/community/me");

        if (!cancelled) {
          setMyUsername(response.data.profile?.username ?? null);
        }
      } catch (err) {
        console.error("Community profile error:", err);

        if (!cancelled) {
          setMyUsername(null);
        }
      }
    };

    fetchMyProfile();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  const fetchPosts = async (currentPage = page) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<FeedResponse>(
        `/community/posts?page=${currentPage}&limit=20`
      );

      setPosts(response.data.posts || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (err: any) {
      console.error("Community feed error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load the community feed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(page);
  }, [page]);

  const handleVote = async (post: CommunityPost, value: 1 | -1) => {
    if (!isLoggedIn) {
      navigate("/signin");
      return;
    }

    if (votingPostIds.includes(post.id)) return;

    try {
      setVotingPostIds((current) => [...current, post.id]);
      setVoteError("");

      const response = await api.post<{
        userVote: number | null;
        upvotesCount: number;
        downvotesCount: number;
        score: number;
      }>("/community/vote", {
        targetType: "post",
        targetId: post.id,
        value,
      });

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                userVote: response.data.userVote,
                upvotesCount: response.data.upvotesCount,
                downvotesCount: response.data.downvotesCount,
                score: response.data.score,
              }
            : item
        )
      );
    } catch (err: any) {
      console.error("Community vote error:", err);

      setVoteError(
        err.response?.data?.message ||
          "Unable to register your vote. Please try again."
      );
    } finally {
      setVotingPostIds((current) =>
        current.filter((id) => id !== post.id)
      );
    }
  };

  const handleEditPost = (post: CommunityPost) => {
    setPostActionError("");
    setEditingPostId(post.id);
    setEditedContent(post.content);
  };

  const handleCancelEdit = () => {
    setEditingPostId(null);
    setEditedContent("");
    setPostActionError("");
  };

  const handleSaveEdit = async (post: CommunityPost) => {
    const content = editedContent.trim();

    if (!content) {
      setPostActionError("Discussion content cannot be empty.");
      return;
    }

    try {
      setSavingPost(true);
      setPostActionError("");

      await api.patch(`/community/posts/${post.id}`, {
        content,
        mentions: post.mentions ?? [],
        tags: post.tags ?? [],
      });

      setEditingPostId(null);
      setEditedContent("");

      await fetchPosts(page);
    } catch (err: any) {
      console.error("Community post edit error:", err);

      setPostActionError(
        err.response?.data?.message ||
          "Unable to update this discussion. Please try again."
      );
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (post: CommunityPost) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this discussion?"
    );

    if (!confirmed) return;

    try {
      setDeletingPostId(post.id);
      setPostActionError("");

      await api.delete(`/community/posts/${post.id}`);

      setPosts((current) =>
        current.filter((item) => item.id !== post.id)
      );

      // If the last post on this page was deleted, go back one page.
      if (posts.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchPosts(page);
      }
    } catch (err: any) {
      console.error("Community post delete error:", err);

      setPostActionError(
        err.response?.data?.message ||
          "Unable to delete this discussion. Please try again."
      );
    } finally {
      setDeletingPostId(null);
    }
  };

  const formatDate = (date: string) => {
    const timestamp = new Date(date);

    if (Number.isNaN(timestamp.getTime())) return "";

    return timestamp.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#172033]">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-xl font-bold tracking-tight">
            Rate My <span className="text-blue-600">Manager</span>
          </Link>

          <span className="text-sm font-semibold text-gray-500">
            COMMUNITY
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-8 lg:grid-cols-[1fr_280px]">
        <section>
          <div className="mb-7 flex items-center justify-between gap-4">
            <div>
              <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">
                The workplace community
              </p>

              <h1 className="text-3xl font-bold tracking-tight">
                Discussions
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Share experiences, ask questions and discuss workplace culture.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchPosts()}
              disabled={loading}
              className="rounded-xl border border-gray-200 bg-white p-3 transition hover:bg-gray-50 disabled:opacity-50"
              title="Refresh feed"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          <div className="mb-6">
            <Link
              to="/community/create"
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={19} />
              Start a discussion
            </Link>
          </div>

          {voteError && (
            <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {voteError}
            </p>
          )}

          {postActionError && (
            <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {postActionError}
            </p>
          )}

          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
                >
                  <div className="mb-4 h-10 w-40 rounded-lg bg-gray-100" />
                  <div className="mb-2 h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-semibold text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => fetchPosts()}
                className="mt-3 text-sm font-semibold text-red-700 underline"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
              <MessageCircle
                size={35}
                className="mx-auto mb-4 text-gray-400"
              />

              <h2 className="text-xl font-bold">No discussions yet</h2>

              <p className="mt-2 text-sm text-gray-500">
                Be the first to start a conversation.
              </p>
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="space-y-4">
              {posts.map((post) => {
                const username = post.author?.username || "Anonymous";
                const avatarInitial =
                  post.author?.avatarInitial ||
                  username.charAt(0).toUpperCase();

                const isVoting = votingPostIds.includes(post.id);
                const isOwner =
                  Boolean(isLoggedIn) &&
                  Boolean(myUsername) &&
                  post.author?.username === myUsername;

                const isEditing = editingPostId === post.id;
                const isDeleting = deletingPostId === post.id;

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="p-5">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
                            style={{
                              backgroundColor:
                                post.author?.avatarColor || "#2563EB",
                            }}
                          >
                            {avatarInitial}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold">{username}</p>

                            <p className="text-xs text-gray-500">
                              {formatDate(post.createdAt)}
                            </p>
                          </div>
                        </div>

                        {isOwner && !isEditing && (
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditPost(post)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-500 transition hover:bg-blue-50 hover:text-blue-600"
                              title="Edit discussion"
                            >
                              <Pencil size={15} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeletePost(post)}
                              disabled={isDeleting}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              title="Delete discussion"
                            >
                              <Trash2 size={15} />
                              <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div>
                          <textarea
                            value={editedContent}
                            onChange={(event) =>
                              setEditedContent(event.target.value)
                            }
                            rows={5}
                            maxLength={10000}
                            className="w-full resize-y rounded-xl border border-gray-300 p-3 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="Write your discussion..."
                          />

                          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              disabled={savingPost}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                              <X size={15} />
                              Cancel
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSaveEdit(post)}
                              disabled={savingPost || !editedContent.trim()}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Check size={15} />
                              {savingPost ? "Saving..." : "Save changes"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <Link
                          to={`/community/${post.id}`}
                          aria-label={`Open discussion by ${username}`}
                          className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-gray-800">
                            {post.content}
                          </p>

                          {post.tags?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {post.tags.map((tag, index) => (
                                <span
                                  key={`${tag}-${index}`}
                                  className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <p className="mt-5 text-xs font-semibold text-blue-600">
                            View discussion →
                          </p>
                        </Link>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleVote(post, 1)}
                          disabled={isVoting || isEditing}
                          aria-label="Upvote discussion"
                          aria-pressed={post.userVote === 1}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            post.userVote === 1
                              ? "bg-blue-50 font-semibold text-blue-600"
                              : "text-gray-500 hover:bg-gray-100 hover:text-blue-600"
                          }`}
                        >
                          <ThumbsUp size={16} />
                          {post.upvotesCount}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote(post, -1)}
                          disabled={isVoting || isEditing}
                          aria-label="Downvote discussion"
                          aria-pressed={post.userVote === -1}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            post.userVote === -1
                              ? "bg-red-50 font-semibold text-red-600"
                              : "text-gray-500 hover:bg-gray-100 hover:text-red-600"
                          }`}
                        >
                          <ThumbsDown size={16} />
                          {post.downvotesCount}
                        </button>

                        <Link
                          to={`/community/${post.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-blue-600"
                        >
                          <MessageCircle size={16} />
                          {post.commentsCount} comments
                        </Link>
                      </div>

                      <span className="text-xs font-medium text-gray-400">
                        Score: {post.score}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="font-bold">About the community</h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              A space for employees and professionals to share workplace
              experiences, discuss management and help each other make
              informed career decisions.
            </p>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Community guidelines
              </p>

              <ul className="mt-3 space-y-2 text-sm text-gray-600">
                <li>• Be respectful.</li>
                <li>• Share genuine experiences.</li>
                <li>• Don't publish private information.</li>
                <li>• Keep discussions relevant.</li>
              </ul>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default CommunityFeed;
