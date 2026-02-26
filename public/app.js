const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const form = $("#generatorForm");
const blogInput = $("#blog");
const audience = $("#audience");
const tone = $("#tone");
const url = $("#url");
const multiPost = $("#multi_post");
const generateButton = $("#generate");

const resultsPanel = $("#resultsPanel");
const tabs = $$(".tab");
const panels = $$(".outpanel");
const statusBar = $("#statusBar");

const xContent = $("#x-content");
const linkedinContent = $("#linkedin-content");
const instagramContent = $("#instagram-content");
const xLen = $("#x-len");

// Tab switching
tabs.forEach(t => t.addEventListener("click", () => {
  tabs.forEach(tt => tt.classList.remove("active"));
  t.classList.add("active");
  panels.forEach(p => p.classList.remove("active"));
  document.getElementById(`panel-${t.dataset.tab}`).classList.add("active");
}));

// Sample
$("#sampleBtn").addEventListener("click", () => {
  blogInput.value = `Remote work has transformed the modern workplace. Our latest blog explores 7 strategies to boost productivity and collaboration in remote teams.`;
  audience.value = "HR leaders, founders";
  tone.value = "professional, inspiring";
  url.value = "https://example.com/remote-work";
});

// Clear
$("#clearBtn").addEventListener("click", () => {
  blogInput.value = audience.value = tone.value = url.value = "";
  resultsPanel.classList.add("hidden");
  statusBar.innerText = "Cleared";
});

// Main generation
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  await generatePosts();
});

async function generatePosts() {
  const blog = blogInput.value.trim();
  if (!blog) return alert("Please paste your blog summary first.");

  generateButton.disabled = true;
  generateButton.innerText = "Generating…";
  statusBar.innerText = "Generating…";
  resultsPanel.classList.remove("hidden");
  clearOutputs();
  showSkeletons();

  const payload = {
    blog,
    audience: audience.value.trim(),
    tone: tone.value.trim(),
    url: url.value.trim(),
    multi_post: multiPost.checked,
  };

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!data.ok) throw new Error(data.error || "Generation failed");

    // ✅ Fixed references (no more data.result.x)
    renderX(data.x);
    renderLinkedIn(data.linkedin);
    renderInstagram(data.instagram);
    statusBar.innerText = "Done ✓";
  } catch (err) {
    alert("Error: " + err.message);
    statusBar.innerText = "Error";
  } finally {
    generateButton.disabled = false;
    generateButton.innerText = "Generate";
  }
}

function clearOutputs() {
  xContent.innerHTML = linkedinContent.innerHTML = instagramContent.innerHTML = "";
}

function showSkeletons() {
  [xContent, linkedinContent, instagramContent].forEach(c => {
    c.innerHTML = "";
    for (let i = 0; i < 2; i++) {
      const sk = document.createElement("div");
      sk.className = "card skeleton";
      sk.style.width = `${80 - i * 15}%`;
      c.appendChild(sk);
    }
  });
  xLen.innerText = "—";
}

function renderX(post) {
  if (!post) post = "No X post generated.";
  xContent.innerHTML = `
    <article class="card">
      <div class="title">Tweet 🐦</div>
      <div class="post">${post}</div>
    </article>`;
  xLen.innerText = `${post.length || 0} chars`;
}

function renderLinkedIn(post) {
  if (!post) post = "No LinkedIn post generated.";
  linkedinContent.innerHTML = `
    <article class="card">
      <div class="title">LinkedIn 💼</div>
      <div class="post">${post}</div>
    </article>`;
}

function renderInstagram(post) {
  if (!post) post = "No Instagram post generated.";
  instagramContent.innerHTML = `
    <article class="card">
      <div class="title">Instagram 📸</div>
      <div class="post">${post}</div>
    </article>`;
}
