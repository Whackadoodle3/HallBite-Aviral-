const ADMIN_EMAIL = "admin@hallbite.com";
const ADMIN_PASS = "admin123";

let data = { dishes: [], polls: [], feedbacks: [] };
let adminTabHistory = ["adminStats"];

function syncAdminData() {
  if (typeof loadData === "function") {
    data = loadData();
  }
}

// Show/hide ← button: hidden on Dashboard Stats, visible on other tabs
function updateAdminBackButton(currentTab) {
  const backBtn = document.getElementById("adminBackBtn");
  if (!backBtn) return;
  const show = currentTab !== "adminStats" && adminTabHistory.length > 1;
  backBtn.classList.toggle("hidden", !show);
}

function adminGoBack() {
  if (adminTabHistory.length > 1) {
    adminTabHistory.pop();
    const prevTab = adminTabHistory[adminTabHistory.length - 1];
    showAdminTab(prevTab, false);
  }
}

// Switch between separate Admin tabs
function showAdminTab(tabId, addToHistory = true) {
  syncAdminData();
  document.querySelectorAll(".admin-tab-section").forEach(sec => sec.classList.add("hidden"));
  const target = document.getElementById(tabId);
  if (target) target.classList.remove("hidden");

  if (addToHistory && adminTabHistory[adminTabHistory.length - 1] !== tabId) {
    adminTabHistory.push(tabId);
  }

  updateAdminBackButton(tabId);

  if (tabId === "adminStats") renderStats();
  if (tabId === "adminMenu") renderAdminMenu();
  if (tabId === "adminFeedback") renderAdminFeedback();
  if (tabId === "adminPolls") renderAdminPolls();
}

function checkLogin() {
  const isLoggedIn = sessionStorage.getItem("isAdmin") === "true";
  const loginSec = document.getElementById("loginSection");
  const dashSec = document.getElementById("adminDashboard");
  if (loginSec) loginSec.classList.toggle("hidden", isLoggedIn);
  if (dashSec) dashSec.classList.toggle("hidden", !isLoggedIn);
  if (isLoggedIn) {
    adminTabHistory = ["adminStats"];
    showAdminTab("adminStats", false);
  }
}

// 1. Stats Cards
function renderStats() {
  const container = document.getElementById("statsContainer");
  if (!container) return;

  const allRatings = (data.dishes || []).flatMap(d => d.ratings || []);
  const avgAll = typeof getAvgRating === "function" ? getAvgRating(allRatings) : 0;
  const pendingCount = (data.feedbacks || []).filter(f => f.status === "Pending").length;
  const resolvedCount = (data.feedbacks || []).filter(f => f.status === "Resolved").length;
  const totalVotes = (data.polls || []).reduce(
    (sum, p) => sum + (p.options || []).reduce((s, o) => s + o.votes, 0),
    0
  );
  const topDish = [...(data.dishes || [])].sort(
    (a, b) => Number(getAvgRating(b.ratings)) - Number(getAvgRating(a.ratings))
  )[0];

  container.innerHTML = `
    <div class="stat-card animate-card"><h3>${data.dishes.length}</h3><p>Total Dishes</p></div>
    <div class="stat-card animate-card" style="animation-delay: 40ms"><h3>${avgAll} / 5</h3><p>Avg Rating</p></div>
    <div class="stat-card animate-card" style="animation-delay: 80ms"><h3>${data.feedbacks.length}</h3><p>Total Feedback</p></div>
    <div class="stat-card animate-card" style="animation-delay: 120ms"><h3>${pendingCount} / ${resolvedCount}</h3><p>Pending / Resolved</p></div>
    <div class="stat-card animate-card" style="animation-delay: 160ms"><h3>${totalVotes}</h3><p>Total Poll Votes</p></div>
    <div class="stat-card animate-card" style="animation-delay: 200ms"><h3>${topDish ? topDish.name : "-"}</h3><p>Most Popular</p></div>
  `;
}

// 2. Menu Management
function renderAdminMenu() {
  const list = document.getElementById("adminMenuList");
  if (!list) return;

  list.innerHTML = (data.dishes || []).map((d, i) => `
    <div class="card admin-row animate-card" style="animation-delay: ${i * 35}ms">
      <div>
        <strong>${d.name}</strong> ${d.isSpecial ? "⭐" : ""}
        <p class="meta">${d.day} • ${d.meal} • ${d.category} • Avg: ${getAvgRating(d.ratings)}</p>
      </div>
      <div class="actions">
        <button type="button" onclick="toggleSpecial(${d.id})">${d.isSpecial ? "Unmark Special" : "Mark Special"}</button>
        <button type="button" onclick="editDish(${d.id})">Edit</button>
        <button type="button" class="danger" onclick="deleteDish(${d.id})">Delete</button>
      </div>
    </div>
  `).join("");
}

function editDish(id) {
  const d = (data.dishes || []).find(item => item.id === id);
  if (!d) return;
  document.getElementById("dishId").value = d.id;
  document.getElementById("dishName").value = d.name;
  document.getElementById("dishDay").value = d.day;
  document.getElementById("dishMeal").value = d.meal;
  document.getElementById("dishCategory").value = d.category;
  document.getElementById("dishImage").value = d.image || "";
  document.getElementById("dishDescription").value = d.description || "";
  document.getElementById("dishSpecial").checked = Boolean(d.isSpecial);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteDish(id) {
  data.dishes = data.dishes.filter(d => d.id !== id);
  saveData(data);
  renderAdminMenu();
}

function toggleSpecial(id) {
  const d = data.dishes.find(item => item.id === id);
  if (!d) return;
  d.isSpecial = !d.isSpecial;
  saveData(data);
  renderAdminMenu();
}

// 3. Feedback Management
function renderAdminFeedback() {
  const list = document.getElementById("adminFeedbackList");
  if (!list) return;

  if (!data.feedbacks || !data.feedbacks.length) {
    list.innerHTML = `<p class="empty">No feedback yet.</p>`;
    return;
  }

  const icons = {
    "Food Quality": "🍲",
    "Hygiene": "🧼",
    "Variety": "🍱",
    "Other": "💬"
  };

  list.innerHTML = data.feedbacks.map((fb, i) => `
    <div class="card admin-row feedback-card animate-card" style="animation-delay: ${i * 45}ms">
      <div style="flex: 1; min-width: 220px;">
        <span class="badge fb-cat">${icons[fb.category] || "💬"} ${fb.category}</span>
        <p class="fb-msg">“${fb.message}”</p>
        <p class="meta">🕵️ Anonymous • ${fb.date}</p>
      </div>
      <select style="width: auto; margin: 0;" onchange="updateFeedbackStatus(${fb.id}, this.value)">
        <option value="Pending" ${fb.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Reviewed" ${fb.status === "Reviewed" ? "selected" : ""}>Reviewed</option>
        <option value="Resolved" ${fb.status === "Resolved" ? "selected" : ""}>Resolved</option>
      </select>
    </div>
  `).join("");
}

function updateFeedbackStatus(id, newStatus) {
  const fb = data.feedbacks.find(f => f.id === id);
  if (!fb) return;
  fb.status = newStatus;
  saveData(data);
}

// 4. Poll Management
function renderAdminPolls() {
  const list = document.getElementById("adminPollsList");
  if (!list) return;

  if (!data.polls || !data.polls.length) {
    list.innerHTML = `<p class="empty">No polls created yet.</p>`;
    return;
  }

  list.innerHTML = data.polls.map((p, i) => {
    const total = p.options.reduce((sum, o) => sum + o.votes, 0);
    const maxVotes = Math.max(...p.options.map(o => o.votes));
    return `
      <div class="card animate-card" style="animation-delay: ${i * 50}ms">
        <div class="meter-head">
          <h4>${p.question}</h4>
          <span class="badge">${total} votes</span>
        </div>
        ${p.options.map(o => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          const isLeader = maxVotes > 0 && o.votes === maxVotes;
          return `
            <div class="poll-option">
              <div class="poll-top">
                <span>${o.text} ${isLeader ? `<span class="leader-badge">🔥 Leading</span>` : ""}</span>
                <span class="meta">${o.votes} votes (${pct}%)</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${pct}%"></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  syncAdminData();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("adminEmail").value.trim().toLowerCase();
      const pass = document.getElementById("adminPassword").value;

      if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
        sessionStorage.setItem("isAdmin", "true");
        const err = document.getElementById("loginError");
        if (err) err.textContent = "";
        checkLogin();
      } else {
        const err = document.getElementById("loginError");
        if (err) err.textContent = "Galat email ya password!";
      }
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("isAdmin");
      checkLogin();
    });
  }

  const dishForm = document.getElementById("dishForm");
  if (dishForm) {
    dishForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const idVal = document.getElementById("dishId").value;

      const dishObj = {
        id: idVal ? Number(idVal) : Date.now(),
        name: document.getElementById("dishName").value.trim(),
        day: document.getElementById("dishDay").value,
        meal: document.getElementById("dishMeal").value,
        category: document.getElementById("dishCategory").value,
        image: document.getElementById("dishImage").value.trim() || "https://via.placeholder.com/400x240?text=HallBite",
        description: document.getElementById("dishDescription").value.trim(),
        isSpecial: document.getElementById("dishSpecial").checked,
        ratings: []
      };

      if (idVal) {
        const idx = data.dishes.findIndex(d => d.id === Number(idVal));
        if (idx !== -1) {
          dishObj.ratings = data.dishes[idx].ratings;
          data.dishes[idx] = dishObj;
        }
      } else {
        data.dishes.push(dishObj);
      }

      saveData(data);
      this.reset();
      document.getElementById("dishId").value = "";
      renderAdminMenu();
    });
  }

  const pollForm = document.getElementById("pollForm");
  if (pollForm) {
    pollForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const question = document.getElementById("pollQuestion").value.trim();
      const rawOptions = document.getElementById("pollOptions").value.split(",").map(s => s.trim()).filter(Boolean);
      if (!question || rawOptions.length < 2) return;

      data.polls.unshift({
        id: Date.now(),
        question,
        options: rawOptions.map(text => ({ text, votes: 0 }))
      });
      saveData(data);
      this.reset();
      renderAdminPolls();
    });
  }

  checkLogin();
});
