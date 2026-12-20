let data = typeof loadData === "function" ? loadData() : { dishes: [], polls: [], feedbacks: [] };
let selectedDay = "Monday";
let tabHistory = ["menu"];

function syncData() {
  if (typeof loadData === "function") {
    data = loadData();
  }
}

// Show/hide ← icon: hidden on Mess Menu, visible only on other tabs
function updateBackButton(currentTab) {
  const backBtn = document.getElementById("backBtn");
  if (!backBtn) return;
  const show = currentTab !== "menu" && tabHistory.length > 1;
  backBtn.classList.toggle("hidden", !show);
}

// Back arrow -> previous tab (stops at Mess Menu, never exits portal)
function goBack() {
  if (tabHistory.length > 1) {
    tabHistory.pop();
    const prevTab = tabHistory[tabHistory.length - 1];
    showTab(prevTab, false);
  }
}

// Position sliding pill under active day button
function positionDayPill() {
  const pill = document.getElementById("daySliderPill");
  const buttons = document.querySelectorAll("#dayButtons button");
  if (!pill || !buttons.length) return;

  buttons.forEach(btn => {
    const isActive = btn.textContent === selectedDay.slice(0, 3);
    btn.classList.toggle("active", isActive);
    if (isActive && btn.offsetWidth > 0) {
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
    }
  });
}

// Switch between Student Portal tabs (tracks history for ← button)
function showTab(tabId, addToHistory = true) {
  syncData();
  document.querySelectorAll(".tab-section").forEach(sec => sec.classList.add("hidden"));
  const activeTab = document.getElementById(tabId);
  if (activeTab) activeTab.classList.remove("hidden");

  if (addToHistory && tabHistory[tabHistory.length - 1] !== tabId) {
    tabHistory.push(tabId);
  }

  updateBackButton(tabId);

  if (tabId === "menu") {
    renderMenu();
    requestAnimationFrame(positionDayPill);
  }
  if (tabId === "ratings") renderRatings();
  if (tabId === "community") {
    renderPolls();
    renderFeedback();
  }
}

// Select day and glide pill smoothly
function selectDay(day) {
  selectedDay = day;
  positionDayPill();
  renderMenu();
}

// 1. MESS MENU TAB
function renderMenu() {
  const container = document.getElementById("menuContainer");
  const searchEl = document.getElementById("searchInput");
  const mealEl = document.getElementById("mealFilter");
  const catEl = document.getElementById("categoryFilter");
  if (!container || !searchEl || !mealEl || !catEl) return;

  const query = searchEl.value.toLowerCase().trim();
  const mealFilter = mealEl.value;
  const catFilter = catEl.value;

  const filtered = (data.dishes || []).filter(d => {
    const matchDay = query ? true : d.day === selectedDay;
    const matchQuery = d.name.toLowerCase().includes(query);
    const matchMeal = mealFilter === "All" || d.meal === mealFilter;
    const matchCat = catFilter === "All" || d.category === catFilter;
    return matchDay && matchQuery && matchMeal && matchCat;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p class="empty">No matching dish found.</p>`;
    return;
  }

  container.innerHTML = filtered.map((d, i) => `
    <div class="card dish-card animate-card ${d.isSpecial ? "special" : ""}" style="animation-delay: ${i * 55}ms">
      <img src="${d.image || "https://via.placeholder.com/400x240?text=HallBite"}" alt="${d.name}">
      <div class="card-body">
        <span class="badge">${d.category}</span>
        ${d.isSpecial ? `<span class="badge special-badge">⭐ Special</span>` : ""}
        <h3>${d.name}</h3>
        <p class="meta">${d.day} • ${d.meal}</p>
        <p>${d.description || ""}</p>
        <p class="rating-text">★ ${getAvgRating(d.ratings)} / 5</p>
      </div>
    </div>
  `).join("");
}

// 2. CREATIVE KGP FOOD-O-METER
function renderRatings() {
  const highlightsEl = document.getElementById("ratingHighlights");
  const ratingsEl = document.getElementById("ratingsContainer");
  if (!highlightsEl || !ratingsEl) return;

  const sorted = [...(data.dishes || [])].sort(
    (a, b) => Number(getAvgRating(b.ratings)) - Number(getAvgRating(a.ratings))
  );

  if (sorted.length) {
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];
    highlightsEl.innerHTML = `
      <div class="card spotlight-card spotlight-good animate-card">
        <div class="spotlight-top">
          <span class="spotlight-tag">🏆 Campus Favorite</span>
          <span class="spotlight-score">${getAvgRating(highest.ratings)} / 5</span>
        </div>
        <h4>${highest.name}</h4>
        <p class="meta">${highest.day} • ${highest.meal} • ${highest.ratings.length} ratings</p>
      </div>
      <div class="card spotlight-card spotlight-low animate-card" style="animation-delay: 60ms">
        <div class="spotlight-top">
          <span class="spotlight-tag low">😅 Needs Love</span>
          <span class="spotlight-score low">${getAvgRating(lowest.ratings)} / 5</span>
        </div>
        <h4>${lowest.name}</h4>
        <p class="meta">${lowest.day} • ${lowest.meal} • ${lowest.ratings.length} ratings</p>
      </div>
    `;
  } else {
    highlightsEl.innerHTML = "";
  }

  const moodMap = ["", "😫", "😕", "😐", "😋", "😍"];

  ratingsEl.innerHTML = (data.dishes || []).map((d, i) => {
    const avg = Number(getAvgRating(d.ratings));
    const pct = (avg / 5) * 100;
    const meterClass = avg >= 4 ? "meter-high" : avg >= 3 ? "meter-mid" : "meter-low";
    const vibe = avg >= 4.2 ? "😍 Loved" : avg >= 3.2 ? "😋 Tasty" : avg >= 2.5 ? "😐 Okay" : "😕 Meh";

    return `
      <div class="card meter-card animate-card" style="animation-delay: ${i * 50}ms">
        <div class="meter-head">
          <div>
            <h4>${d.name}</h4>
            <p class="meta">${d.day} • ${d.meal}</p>
          </div>
          <span class="score-pill ${meterClass}">${avg.toFixed(1)} ★</span>
        </div>

        <div class="meter-track">
          <div class="meter-fill ${meterClass}" style="width: ${pct}%"></div>
        </div>
        <p class="meter-caption"><span>${vibe}</span><span>${d.ratings.length} votes</span></p>

        <div class="stars emoji-stars">
          ${[1, 2, 3, 4, 5].map(s => `
            <button type="button" title="${s} stars" onclick="rateDish(${d.id}, ${s})">
              <span class="star-emoji">${moodMap[s]}</span>
              <span class="star-num">${s}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function rateDish(dishId, stars) {
  const dish = (data.dishes || []).find(d => d.id === dishId);
  if (!dish) return;
  dish.ratings.push(stars);
  saveData(data);
  renderRatings();
}

// 3. CREATIVE POLLS & FEEDBACK
function renderPolls() {
  const container = document.getElementById("pollsContainer");
  if (!container) return;

  if (!data.polls || !data.polls.length) {
    container.innerHTML = `<p class="empty">No polls available right now.</p>`;
    return;
  }

  container.innerHTML = data.polls.map(poll => {
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    const maxVotes = Math.max(...poll.options.map(o => o.votes));
    const hasVoted = localStorage.getItem("voted_poll_" + poll.id) === "true";

    return `
      <div class="card animate-card">
        <div class="meter-head">
          <h3>${poll.question}</h3>
          <span class="badge">${totalVotes} votes</span>
        </div>
        ${poll.options.map((opt, idx) => {
          const pct = totalVotes ? Math.round((opt.votes / totalVotes) * 100) : 0;
          const isLeader = maxVotes > 0 && opt.votes === maxVotes;
          return `
            <div class="poll-option ${isLeader ? "poll-leader" : ""}">
              <div class="poll-top">
                <span>${opt.text} ${isLeader ? `<span class="leader-badge">🔥 Leading</span>` : ""}</span>
                <span class="meta">${pct}%</span>
              </div>
              <div class="poll-bar-row">
                <div class="progress-bar" style="flex: 1">
                  <div class="progress-fill" style="width: ${pct}%"></div>
                </div>
                <button type="button" onclick="votePoll(${poll.id}, ${idx})" ${hasVoted ? "disabled" : ""}>
                  ${hasVoted ? "✓ Voted" : "Vote"}
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }).join("");
}

function votePoll(pollId, optionIndex) {
  if (localStorage.getItem("voted_poll_" + pollId) === "true") return;
  const poll = (data.polls || []).find(p => p.id === pollId);
  if (!poll) return;

  poll.options[optionIndex].votes += 1;
  saveData(data);
  localStorage.setItem("voted_poll_" + pollId, "true");
  renderPolls();
}

function renderFeedback() {
  const board = document.getElementById("feedbackBoard");
  if (!board) return;

  if (!data.feedbacks || !data.feedbacks.length) {
    board.innerHTML = `<p class="empty">Abhi tak koi feedback nahi hai. Pehla suggestion daal! ✨</p>`;
    return;
  }

  const icons = {
    "Food Quality": "🍲",
    "Hygiene": "🧼",
    "Variety": "🍱",
    "Other": "💬"
  };

  board.innerHTML = data.feedbacks.map((fb, i) => `
    <div class="card feedback-card animate-card" style="animation-delay: ${i * 55}ms">
      <div class="feedback-head">
        <span class="badge fb-cat">${icons[fb.category] || "💬"} ${fb.category}</span>
        <span class="status status-${fb.status.toLowerCase()}">${fb.status}</span>
      </div>
      <p class="fb-msg">“${fb.message}”</p>
      <p class="meta">🕵️ Anonymous • ${fb.date}</p>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const feedbackForm = document.getElementById("feedbackForm");
  if (feedbackForm) {
    feedbackForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const category = document.getElementById("feedbackCategory").value;
      const message = document.getElementById("feedbackMessage").value.trim();
      if (!message) return;

      data.feedbacks.unshift({
        id: Date.now(),
        category,
        message,
        status: "Pending",
        date: new Date().toISOString().slice(0, 10)
      });
      saveData(data);
      this.reset();
      renderFeedback();
    });
  }

  renderMenu();
  renderRatings();
  renderPolls();
  renderFeedback();

  window.addEventListener("resize", positionDayPill);

  if (sessionStorage.getItem("portalRole") === "student") {
    enterAsStudent();
  }
});
