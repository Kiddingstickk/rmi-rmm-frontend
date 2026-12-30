
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Send,
  X,
} from "lucide-react";
import api from "../../lib/api";
import { useAuth } from "../../rmi/lib/useAuth";

interface Author {
  username: string;
  avatarColor: string;
  avatarInitial: string;
  bio?: string;
}

interface CommunityPost {
  id: string;
  content: string;
  mentions: unknown[];
  tags: string[];
  author: Author | null;
  isOwner?: boolean;
  upvotesCount: number;
  downvotesCount: number;
  score: number;
  commentsCount: number;
  userVote: number | null;
  createdAt: string;
  updatedAt?: string;
}

interface CommunityComment {
  id: string;
  postId: string;
  parentCommentId: string | null;
  content: string;
  mentions: unknown[];
  author: Author | null;
  isOwner?: boolean;
  upvotesCount: number;
  downvotesCount: number;
  score: number;
  userVote: number | null;
  createdAt: string;
  updatedAt?: string;
  children: CommunityComment[];
}

const MAX_COMMENT_LENGTH = 3000;
const MAX_COMMENT_DEPTH = 5;

const formatDate = (date: string) => {
  const timestamp = new Date(date);

  if (Number.isNaN(timestamp.getTime())) return "";

  return timestamp.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const AuthorInfo = ({ author }: { author: Author | null }) => {
  const username = author?.username || "Anonymous";

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
        style={{
          backgroundColor: author?.avatarColor || "#2563EB",
        }}
      >
        {author?.avatarInitial || username.charAt(0).toUpperCase()}
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-900">
          {username}
        </p>
      </div>
    </div>
  );
};

interface CommentItemProps {
  comment: CommunityComment;
  isLoggedIn: boolean;
  votingIds: string[];
  depth: number;
  onVote: (commentId: string, value: 1 | -1) => void;
  onReply: (commentId: string, content: string) => Promise<void>;
  onEdit: (commentId: string, content: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}

const CommentItem = ({
  comment,
  isLoggedIn,
  votingIds,
  depth,
  onVote,
  onReply,
  onEdit,
  onDelete,
}: CommentItemProps) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState("");

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isVoting = votingIds.includes(comment.id);
  const canReply = depth < MAX_COMMENT_DEPTH;

  const submitReply = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const content = replyText.trim();

    if (!content || submittingReply || !canReply) {
      return;
    }

    try {
      setSubmittingReply(true);
      setReplyError("");

      await onReply(comment.id, content);

      setReplyText("");
      setShowReplyForm(false);
    } catch (err: any) {
      console.error("Reply submission error:", err);

      setReplyError(
        err.response?.data?.message ||
          err.message ||
          "Unable to submit your reply. Please try again."
      );
    } finally {
      setSubmittingReply(false);
    }
  };

  const submitEdit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const content = editText.trim();

    if (!content || savingEdit) return;

    try {
      setSavingEdit(true);
      setEditError("");

      await onEdit(comment.id, content);

      setEditing(false);
    } catch (err: any) {
      console.error("Comment edit error:", err);

      setEditError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your comment. Please try again."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await onDelete(comment.id);
    } catch (err: any) {
      console.error("Comment deletion error:", err);

      setDeleteError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete your comment. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };
console.log("CommunityPostPage is running");
  return (
    
    <div className="border-l-2 border-gray-100 pl-4">
      <div className="rounded-xl bg-gray-50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <AuthorInfo author={comment.author} />

          <span className="text-xs text-gray-400">
            {formatDate(comment.createdAt)}
          </span>
        </div>

        {editing ? (
          <form onSubmit={submitEdit}>
            <label className="mb-2 block text-xs font-semibold text-gray-700">
              Edit your comment
            </label>

            <textarea
              value={editText}
              onChange={(event) => setEditText(event.target.value)}
              maxLength={MAX_COMMENT_LENGTH}
              rows={4}
              required
              autoFocus
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-gray-400">
                {editText.length}/{MAX_COMMENT_LENGTH}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => {
                    setEditing(false);
                    setEditText(comment.content);
                    setEditError("");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-200 disabled:opacity-50"
                >
                  <X size={13} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!editText.trim() || savingEdit}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingEdit ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>

            {editError && (
              <p className="mt-2 text-xs text-red-600">
                {editError}
              </p>
            )}
          </form>
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
            {comment.content}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onVote(comment.id, 1)}
            disabled={isVoting || !isLoggedIn}
            aria-label="Upvote comment"
            aria-pressed={comment.userVote === 1}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
              comment.userVote === 1
                ? "bg-blue-100 font-semibold text-blue-700"
                : "text-gray-500 hover:bg-gray-200 hover:text-blue-600"
            }`}
          >
            <ThumbsUp size={13} />
            {comment.upvotesCount}
          </button>

          <button
            type="button"
            onClick={() => onVote(comment.id, -1)}
            disabled={isVoting || !isLoggedIn}
            aria-label="Downvote comment"
            aria-pressed={comment.userVote === -1}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
              comment.userVote === -1
                ? "bg-red-100 font-semibold text-red-700"
                : "text-gray-500 hover:bg-gray-200 hover:text-red-600"
            }`}
          >
            <ThumbsDown size={13} />
            {comment.downvotesCount}
          </button>

          <span className="text-xs font-medium text-gray-400">
            Score: {comment.score}
          </span>

          {comment.isOwner && !editing && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditText(comment.content);
                  setEditing(true);
                  setEditError("");
                  setDeleteError("");
                }}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </>
          )}

          {isLoggedIn && canReply && (
            <button
              type="button"
              onClick={() => {
                setShowReplyForm((current) => !current);
                setReplyError("");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              <MessageCircle size={13} />
              Reply
            </button>
          )}

          {!isLoggedIn && (
            <Link
              to="/signin"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Sign in to vote or reply
            </Link>
          )}

          {!canReply && (
            <span className="text-xs text-gray-400">
              Maximum reply depth reached
            </span>
          )}
        </div>

        {deleteError && (
          <p className="mt-2 text-xs text-red-600">
            {deleteError}
          </p>
        )}

        {showReplyForm && isLoggedIn && canReply && (
          <form
            onSubmit={submitReply}
            className="mt-4 border-t border-gray-200 pt-4"
          >
            <label className="mb-2 block text-xs font-semibold text-gray-700">
              Write a reply
            </label>

            <textarea
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              placeholder="Write your reply..."
              maxLength={MAX_COMMENT_LENGTH}
              rows={3}
              required
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-gray-400">
                {replyText.length}/{MAX_COMMENT_LENGTH}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyText("");
                    setReplyError("");
                  }}
                  disabled={submittingReply}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 transition hover:bg-gray-200"
                >
                  <X size={13} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!replyText.trim() || submittingReply}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={13} />
                  {submittingReply ? "Sending..." : "Post reply"}
                </button>
              </div>
            </div>

            {replyError && (
              <p className="mt-2 text-xs text-red-600">
                {replyError}
              </p>
            )}
          </form>
        )}
      </div>

      {comment.children?.length > 0 && (
        <div className="mt-4 space-y-4">
          {comment.children.map((child) => (
            <CommentItem
              key={child.id}
              comment={child}
              isLoggedIn={isLoggedIn}
              votingIds={votingIds}
              depth={depth + 1}
              onVote={onVote}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CommunityPostPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const { isLoggedIn, isReady } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");

  const [votingIds, setVotingIds] = useState<string[]>([]);
  const [voteError, setVoteError] = useState("");

  // Post editing and deletion state
  const [editingPost, setEditingPost] = useState(false);
  const [editPostText, setEditPostText] = useState("");
  const [savingPost, setSavingPost] = useState(false);
  const [postEditError, setPostEditError] = useState("");

  const [deletingPost, setDeletingPost] = useState(false);
  const [postDeleteError, setPostDeleteError] = useState("");

  const refreshDiscussion = async () => {
    if (!postId) return;

    const [postResponse, commentsResponse] = await Promise.all([
      api.get<{ post: CommunityPost }>(
        `/community/posts/${postId}`
      ),
      api.get<{ comments: CommunityComment[] }>(
        `/community/posts/${postId}/comments`
      ),
    ]);

    setPost(postResponse.data.post);
    console.log("Individual post data:", postResponse.data.post);
    console.log("Is owner:", postResponse.data.post.isOwner);
    setComments(commentsResponse.data.comments || []);
  };

  useEffect(() => {
    if (!postId) {
      setError("Invalid discussion link.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchDiscussion = async () => {
      try {
        setLoading(true);
        setError("");

        const [postResponse, commentsResponse] = await Promise.all([
          api.get<{ post: CommunityPost }>(
            `/community/posts/${postId}`
          ),
          api.get<{ comments: CommunityComment[] }>(
            `/community/posts/${postId}/comments`
          ),
        ]);

        if (cancelled) return;

        setPost(postResponse.data.post);
        console.log("POST RESPONSE:", postResponse.data.post);
        console.log("IS OWNER:", postResponse.data.post.isOwner);
        setComments(commentsResponse.data.comments || []);
      } catch (err: any) {
        if (cancelled) return;

        console.error("Community discussion error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load this discussion. Please try again."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDiscussion();

    return () => {
      cancelled = true;
    };
  }, [postId]);

  const handleVote = async (
    targetType: "post" | "comment",
    targetId: string,
    value: 1 | -1
  ) => {
    if (!isLoggedIn) {
      navigate("/signin");
      return;
    }

    if (votingIds.includes(targetId)) return;

    try {
      setVotingIds((current) => [...current, targetId]);
      setVoteError("");

      const response = await api.post<{
        userVote: number | null;
        upvotesCount: number;
        downvotesCount: number;
        score: number;
      }>("/community/vote", {
        targetType,
        targetId,
        value,
      });

      const updatedVotes = {
        userVote: response.data.userVote,
        upvotesCount: response.data.upvotesCount,
        downvotesCount: response.data.downvotesCount,
        score: response.data.score,
      };

      if (targetType === "post") {
        setPost((current) =>
          current ? { ...current, ...updatedVotes } : current
        );
      } else {
        const updateComments = (
          items: CommunityComment[]
        ): CommunityComment[] =>
          items.map((comment) =>
            comment.id === targetId
              ? { ...comment, ...updatedVotes }
              : {
                  ...comment,
                  children: updateComments(comment.children || []),
                }
          );

        setComments((current) => updateComments(current));
      }
    } catch (err: any) {
      console.error("Community voting error:", err);

      setVoteError(
        err.response?.data?.message ||
          "Unable to register your vote. Please try again."
      );
    } finally {
      setVotingIds((current) =>
        current.filter((id) => id !== targetId)
      );
    }
  };

  const submitComment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const content = commentText.trim();

    if (!content || !postId || submittingComment) return;

    try {
      setSubmittingComment(true);
      setCommentError("");

      await api.post(`/community/posts/${postId}/comments`, {
        content,
      });

      await refreshDiscussion();

      setCommentText("");
    } catch (err: any) {
      console.error("Comment submission error:", err);

      setCommentError(
        err.response?.data?.message ||
          "Unable to submit your comment. Please try again."
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  const submitReply = async (
    parentCommentId: string,
    content: string
  ) => {
    if (!postId) {
      throw new Error("Invalid discussion link.");
    }

    await api.post(`/community/posts/${postId}/comments`, {
      content,
      parentCommentId,
    });

    await refreshDiscussion();
  };

  const editComment = async (
    commentId: string,
    content: string
  ) => {
    await api.patch(`/community/comments/${commentId}`, {
      content,
      mentions: [],
    });

    await refreshDiscussion();
  };

  const deleteComment = async (commentId: string) => {
    await api.delete(`/community/comments/${commentId}`);

    await refreshDiscussion();
  };

  // Edit discussion post
  const editPost = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const content = editPostText.trim();

    if (!content || !postId || savingPost) return;

    try {
      setSavingPost(true);
      setPostEditError("");

      await api.patch(`/community/posts/${postId}`, {
        content,
        mentions: post?.mentions || [],
        tags: post?.tags || [],
      });

      await refreshDiscussion();

      setEditingPost(false);
    } catch (err: any) {
      console.error("Post edit error:", err);

      setPostEditError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update this post. Please try again."
      );
    } finally {
      setSavingPost(false);
    }
  };

  // Delete discussion post
  const deletePost = async () => {
    if (!postId || deletingPost) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this discussion? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingPost(true);
      setPostDeleteError("");

      await api.delete(`/community/posts/${postId}`);

      navigate("/community", {
        replace: true,
      });
    } catch (err: any) {
      console.error("Post deletion error:", err);

      setPostDeleteError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete this post. Please try again."
      );
    } finally {
      setDeletingPost(false);
    }
  };
console.log("CommunityPostPage is running");
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] p-6">
        <div className="mx-auto max-w-3xl animate-pulse rounded-2xl bg-white p-8">
          <div className="mb-5 h-10 w-40 rounded bg-gray-100" />
          <div className="mb-3 h-5 w-full rounded bg-gray-100" />
          <div className="h-5 w-2/3 rounded bg-gray-100" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] px-5 py-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-gray-900">
            Discussion unavailable
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "This discussion could not be found."}
          </p>

          <Link
            to="/community"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to community
          </Link>
        </div>
      </div>
    );
  }

  const isPostVoting = votingIds.includes(post.id);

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

        <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <AuthorInfo author={post.author} />

            <span className="text-xs text-gray-400">
              {formatDate(post.createdAt)}
            </span>
          </div>

          {/* Post editing form or content */}
          {editingPost ? (
            <form onSubmit={editPost}>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Edit your discussion
              </label>

              <textarea
                value={editPostText}
                onChange={(event) =>
                  setEditPostText(event.target.value)
                }
                maxLength={3000}
                rows={6}
                required
                autoFocus
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm leading-7 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-gray-400">
                  {editPostText.length}/3000
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={savingPost}
                    onClick={() => {
                      setEditingPost(false);
                      setEditPostText(post.content);
                      setPostEditError("");
                    }}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={!editPostText.trim() || savingPost}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingPost ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>

              {postEditError && (
                <p className="mt-3 text-sm text-red-600">
                  {postEditError}
                </p>
              )}
            </form>
          ) : (
            <div className="whitespace-pre-wrap break-words text-[15px] leading-8 text-gray-800">
              {post.content}
            </div>
          )}

          {post.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={() => handleVote("post", post.id, 1)}
              disabled={isPostVoting}
              aria-label="Upvote discussion"
              aria-pressed={post.userVote === 1}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                post.userVote === 1
                  ? "bg-blue-50 font-semibold text-blue-600"
                  : "text-gray-500 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              <ThumbsUp size={17} />
              {post.upvotesCount} upvotes
            </button>

            <button
              type="button"
              onClick={() => handleVote("post", post.id, -1)}
              disabled={isPostVoting}
              aria-label="Downvote discussion"
              aria-pressed={post.userVote === -1}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                post.userVote === -1
                  ? "bg-red-50 font-semibold text-red-600"
                  : "text-gray-500 hover:bg-gray-100 hover:text-red-600"
              }`}
            >
              <ThumbsDown size={17} />
              {post.downvotesCount} downvotes
            </button>

            <span className="flex items-center gap-2 text-sm text-gray-500">
              <MessageCircle size={17} />
              {post.commentsCount} comments
            </span>

            <span className="text-sm font-semibold text-gray-700">
              Score: {post.score}
            </span>

            {/* Owner-only post controls */}
            {post.isOwner && !editingPost && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditPostText(post.content);
                    setEditingPost(true);
                    setPostEditError("");
                    setPostDeleteError("");
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={deletePost}
                  disabled={deletingPost}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingPost ? "Deleting..." : "Delete"}
                </button>
              </>
            )}

            {!isLoggedIn && (
              <Link
                to="/signin"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Sign in to vote
              </Link>
            )}
          </div>
        </article>

        {postDeleteError && (
          <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {postDeleteError}
          </p>
        )}

        {voteError && (
          <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {voteError}
          </p>
        )}

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Comments ({post.commentsCount})
            </h2>
          </div>

          {isReady && (
            <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5">
              {isLoggedIn ? (
                <form onSubmit={submitComment}>
                  <label
                    htmlFor="community-comment"
                    className="mb-3 block text-sm font-semibold text-gray-800"
                  >
                    Add a comment
                  </label>

                  <textarea
                    id="community-comment"
                    value={commentText}
                    onChange={(event) =>
                      setCommentText(event.target.value)
                    }
                    placeholder="Share your thoughts..."
                    maxLength={MAX_COMMENT_LENGTH}
                    rows={4}
                    required
                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-400">
                      {commentText.length}/{MAX_COMMENT_LENGTH}
                    </span>

                    <button
                      type="submit"
                      disabled={
                        !commentText.trim() || submittingComment
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={15} />
                      {submittingComment
                        ? "Posting..."
                        : "Post comment"}
                    </button>
                  </div>

                  {commentError && (
                    <p className="mt-3 text-sm text-red-600">
                      {commentError}
                    </p>
                  )}
                </form>
              ) : (
                <div>
                  <p className="text-sm text-gray-600">
                    Sign in to join this discussion.
                  </p>

                  <Link
                    to="/signin"
                    className="mt-3 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Sign in to comment
                  </Link>
                </div>
              )}
            </div>
          )}

          {comments.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
              <MessageCircle
                size={30}
                className="mx-auto mb-3 text-gray-400"
              />

              <h3 className="font-semibold text-gray-800">
                No comments yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Start the conversation by sharing your thoughts.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  isLoggedIn={isLoggedIn}
                  votingIds={votingIds}
                  depth={1}
                  onVote={(commentId, value) =>
                    handleVote("comment", commentId, value)
                  }
                  onReply={submitReply}
                  onEdit={editComment}
                  onDelete={deleteComment}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default CommunityPostPage;
