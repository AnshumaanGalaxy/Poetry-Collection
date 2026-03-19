import { supabase } from "../lib/supabase.js";

const params = new URLSearchParams(window.location.search);
const collectionId = params.get("id") || "1";

const nameInput = document.getElementById("nameInput");
const commentInput = document.getElementById("commentInput");
const commentList = document.getElementById("commentList");
const postBtn = document.getElementById("postCommentBtn");

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

function setStatusMessage(message) {
  if (!commentList) return;
  commentList.innerHTML = `<p style="opacity:0.5; margin:0;">${escapeHTML(message)}</p>`;
}

function getSavedName() {
  return localStorage.getItem("username") || "";
}

function saveName(value) {
  localStorage.setItem("username", value);
}

function renderCommentItem(comment) {
  const wrapper = document.createElement("div");
  wrapper.className = "comment";

  const safeName = escapeHTML(comment.name || "Anonymous");
  const safeComment = escapeHTML(comment.comment || "");
  const safeTime = escapeHTML(formatDate(comment.created_at));

  wrapper.innerHTML = `
    <strong>${safeName}</strong>
    <p>${safeComment}</p>
    <span>${safeTime}</span>
  `;

  return wrapper;
}

async function loadComments() {
  if (!commentList) return;

  commentList.innerHTML = "";

  const { data, error } = await supabase
    .from("comments")
    .select("id, collection, name, comment, created_at")
    .eq("collection", collectionId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase load error:", error);
    setStatusMessage("Error loading comments.");
    return;
  }

  if (!data || data.length === 0) {
    setStatusMessage("No thoughts yet.");
    return;
  }

  for (const item of data) {
    commentList.appendChild(renderCommentItem(item));
  }
}

async function addComment() {
  if (!nameInput || !commentInput || !postBtn) return;

  const name = nameInput.value.trim();
  const comment = commentInput.value.trim();

  if (!name) {
    alert("Enter your name first.");
    nameInput.focus();
    return;
  }

  if (!comment) {
    commentInput.focus();
    return;
  }

  if (comment.length > 300) {
    alert("Keep it under 300 characters.");
    commentInput.focus();
    return;
  }

  postBtn.disabled = true;
  postBtn.textContent = "Posting...";

  const { error } = await supabase.from("comments").insert([
    {
      collection: collectionId,
      name,
      comment,
    },
  ]);

  postBtn.disabled = false;
  postBtn.textContent = "Post Comment";

  if (error) {
    console.error("Supabase insert error:", error);
    alert(`Failed to post comment: ${error.message}`);
    return;
  }

  commentInput.value = "";
  await loadComments();
}

function init() {
  if (!nameInput || !commentInput || !commentList || !postBtn) {
    console.error("Missing required comment elements in detail.html");
    return;
  }

  nameInput.value = getSavedName();

  nameInput.addEventListener("input", () => {
    saveName(nameInput.value);
  });

  postBtn.addEventListener("click", addComment);

  commentInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      addComment();
    }
  });

  loadComments();
}

init();