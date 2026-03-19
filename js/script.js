const collections = {
  1: {
    label: "Collection I",
    title: "Collection I",
    description: "A still, reflective set of poems.",
    file: "poem-collection-1.pdf",
  },
  2: {
    label: "Collection II",
    title: "Collection II",
    description: "More contrast, more emotion, same silence.",
    file: "poem-collection-2.pdf",
  },
};

function getCollectionIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("id");
  const id = Number(rawId);
  return Number.isFinite(id) && collections[id] ? id : null;
}

function setFadeInReady() {
  window.requestAnimationFrame(() => {
    document.body.classList.remove("fade-out");
  });
}

function navigateWithFade(url) {
  if (!url) return;
  document.body.classList.add("fade-out");
  window.setTimeout(() => {
    window.location.href = url;
  }, 380);
}

function wireInternalLinkTransitions() {
  document.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    if (href.startsWith("#")) return;
    if (
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:")
    ) {
      return;
    }

    link.addEventListener("click", (event) => {
      const isModifiedClick =
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

      if (isModifiedClick || link.target === "_blank" || link.hasAttribute("download")) {
        return;
      }

      const url = new URL(link.href, window.location.href);

      if (url.origin !== window.location.origin) {
        return;
      }

      event.preventDefault();
      navigateWithFade(url.href);
    });
  });
}

function initCursorDot() {
  const dot = document.getElementById("cursorDot");
  if (!dot) return;

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let targetX = x;
  let targetY = y;

  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!isFinePointer) return;

  document.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
  });

  document.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    dot.style.opacity = "1";
  });

  const animate = () => {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;

    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;

    window.requestAnimationFrame(animate);
  };

  animate();
}

function initHomePage() {
  const cards = document.querySelectorAll(".collection-card");
  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = "translateY(-6px)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function initDetailPage() {
  const id = getCollectionIdFromUrl();
  const data = id ? collections[id] : collections[1];

  const labelEl = document.getElementById("collectionLabel");
  const titleEl = document.getElementById("collectionTitle");
  const descEl = document.getElementById("collectionDescription");
  const readBtn = document.getElementById("readButton");

  if (labelEl) labelEl.textContent = data.label;
  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.textContent = data.description;

  if (readBtn) {
    readBtn.setAttribute("href", `viewer.html?id=${id || 1}&file=${encodeURIComponent(data.file)}`);
  }

  const backLink = document.querySelector(".topbar a[href='index.html']");
  if (backLink) {
    backLink.addEventListener("click", (event) => {
      event.preventDefault();
      navigateWithFade("index.html");
    });
  }

  const postBtn = document.getElementById("postCommentBtn");
  if (postBtn) {
    postBtn.addEventListener("click", () => {
      const commentInput = document.getElementById("commentInput");
      if (commentInput) commentInput.focus();
    });
  }
}

function initViewerPage() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const file = params.get("file");
  const data = Number.isFinite(id) && collections[id] ? collections[id] : null;

  const viewerTitle = document.getElementById("viewerTitle");
  const viewerKicker = document.getElementById("viewerKicker");
  const pdfFrame = document.getElementById("pdfFrame");
  const loader = document.getElementById("loader");

  if (viewerTitle) viewerTitle.textContent = data ? data.title : "PDF Viewer";
  if (viewerKicker) viewerKicker.textContent = data ? data.label : "Collection";

  const safeFile = file || (data ? data.file : "");
  if (pdfFrame && safeFile) {
    pdfFrame.src = `pdf/${safeFile}`;
  }

  if (pdfFrame && loader) {
    const hideLoader = () => {
      loader.classList.add("is-hidden");
    };

    pdfFrame.addEventListener("load", hideLoader);
    window.setTimeout(hideLoader, 5000);
  }

  const backLink = document.querySelector(".viewer-topbar a[href]");
  if (backLink) {
    const backHref = data ? `detail.html?id=${id}` : "index.html";
    backLink.setAttribute("href", backHref);

    backLink.addEventListener("click", (event) => {
      event.preventDefault();
      navigateWithFade(backHref);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setFadeInReady();
  wireInternalLinkTransitions();
  initCursorDot();

  const body = document.body;

  if (body.classList.contains("page-home")) {
    initHomePage();
  }

  if (body.classList.contains("page-detail")) {
    initDetailPage();
  }

  if (body.classList.contains("page-viewer")) {
    initViewerPage();
  }
});