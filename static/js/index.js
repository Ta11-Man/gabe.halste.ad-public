// Ninja Eyes Logic
const eyes = document.querySelectorAll(".eye");
const pupils = document.querySelectorAll(".pupil");
const maxPupilMove = 1.2; // in vh units

function movePupils(e) {
  const screenQuarter = Math.min(window.innerWidth, window.innerHeight) * 0.35;
  eyes.forEach((eye, i) => {
    const rect = eye.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const distFromEye = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const maxMove = 1.2; // in vh
    let dist = 0;
    if (distFromEye > screenQuarter) {
      // Only move for the portion beyond the threshold
      const excess = distFromEye - screenQuarter;
      // scale excess to maxMove at 1/4 screen further
      dist = Math.min(maxMove, (excess / screenQuarter) * maxMove);
    }
    const pupil = pupils[i];
    pupil.style.left = 1 + Math.cos(angle) * dist + "vh";
    pupil.style.top = 1 + Math.sin(angle) * dist + "vh";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.addEventListener("mousemove", movePupils);
});

let eyeExpandTimeout;
function expandEyes() {
  eyes.forEach((eye) => {
    eye.style.transform = "scale(1.35)";
  });
  clearTimeout(eyeExpandTimeout);
}
function resetEyes() {
  eyes.forEach((eye) => {
    eye.style.transform = "";
  });
}
document.addEventListener("mousedown", expandEyes);
document.addEventListener("mouseup", resetEyes);
document.addEventListener("mouseleave", resetEyes);

// Scroll Tray Logic
function scrollTray(direction) {
  const container = document.getElementById("project-tray");
  const cardHeight = container.querySelector(".proj-card").offsetHeight + 32; // card height + gap
  container.scrollBy({ top: direction * cardHeight, behavior: "smooth" });
}

// Content Switching & SPA Router
// Content switching logic
function switchContent(showId) {
  const sections = document.querySelectorAll(".content-section");
  const decoration = document.getElementById("decoration");
  const contactBtns = document.getElementById("contact-btns");
  const contactCard = document.getElementById("contact-card");
  const resumeIframe = document.getElementById("resume-iframe");
  const aboutCard = document.getElementById("about-card");
  const projectTray = document.getElementById("project-tray");

  // Only switch if the requested section is not already visible
  if (document.getElementById(showId).classList.contains("show")) return;

  // Slide out images if not home
  if (showId !== "home-content") {
    decoration.classList.add("slide-out");
  } else {
    decoration.classList.remove("slide-out");
  }

  // Slide out contact buttons if not on contact page
  if (showId !== "contact-content") {
    contactBtns.classList.remove("slide-in");
    contactCard.classList.remove("slide-in");
  } else {
    contactBtns.classList.add("slide-in");
    contactCard.classList.add("slide-in");
  }

  if (showId === "about-content") {
    resumeIframe.classList.add("slide-in");
    aboutCard.classList.add("slide-in");
  } else {
    resumeIframe.classList.remove("slide-in");
    aboutCard.classList.remove("slide-in");
  }

  if (showId === "project-content") {
    projectTray.classList.add("slide-in");
  } else {
    projectTray.classList.remove("slide-in");
  }

  sections.forEach((sec) => {
    if (sec.classList.contains("show")) {
      sec.classList.remove("show");
      sec.classList.add("hide");
      setTimeout(() => {
        sec.classList.remove("hide");
        sec.style.display = "none";
      }, 500);
    } else {
      sec.style.display = "none";
      sec.classList.remove("show", "hide");
    }
  });
  const toShow = document.getElementById(showId);
  toShow.style.display = "block";
  setTimeout(() => {
    toShow.classList.add("show");
  }, 10);
}
// Client-side SPA router: routes and click interception
let __routeMap = {
  "/": "home-content",
  "/about": "about-content",
  "/contact": "contact-content",
  "/projects": "project-content",
};

const __btnMap = {
  "/": "home-btn",
  "/about": "about-btn",
  "/contact": "contact-btn",
  "/projects": "project-btn",
};

function updateActiveNav(path) {
  try {
    ["home-btn", "about-btn", "contact-btn", "project-btn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("active");
    });
    const activeId = __btnMap[path] || __btnMap["/"];
    const activeEl = document.getElementById(activeId);
    if (activeEl) activeEl.classList.add("active");
  } catch (e) {
    console.warn("updateActiveNav failed", e);
  }
}

function applyState(path) {
  const id = __routeMap[path] || __routeMap["/"];
  switchContent(id);
  updateActiveNav(path);
}

function navigate(path, replace = false) {
  try {
    if (replace) history.replaceState({ path }, "", path);
    else history.pushState({ path }, "", path);
  } catch (e) {
    console.warn("history API failed", e);
  }
  applyState(path);
}

// Intercept internal link clicks for SPA navigation
document.addEventListener("click", function (e) {
  const a = e.target.closest && e.target.closest("a");
  if (!a) return;
  if (a.target === "_blank" || a.hasAttribute("download")) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  try {
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const path = url.pathname;
    if (Object.prototype.hasOwnProperty.call(__routeMap, path)) {
      e.preventDefault();
      navigate(path);
    }
  } catch (err) {
    return;
  }
});

// Fallback button handlers
document.getElementById("home-btn").addEventListener("click", function (e) {
  e.preventDefault();
  navigate("/");
});
document.getElementById("about-btn").addEventListener("click", function (e) {
  e.preventDefault();
  navigate("/about");
});
document.getElementById("contact-btn").addEventListener("click", function (e) {
  e.preventDefault();
  navigate("/contact");
});
document.getElementById("project-btn").addEventListener("click", function (e) {
  e.preventDefault();
  navigate("/projects");
});

// Back/forward support and initial state
window.addEventListener("popstate", function () {
  applyState(location.pathname);
});

try {
  history.replaceState({ path: location.pathname }, "", location.pathname);
} catch (e) {}
applyState(location.pathname);

// Load and render data from data.json
let portfolioData = null;

async function loadPortfolioData() {
  try {
    const response = await fetch("/data.json");
    if (!response.ok) throw new Error("Failed to load data.json");
    portfolioData = await response.json();
    renderProjects();
    renderContactLinks();
    renderContactDescription();
    renderTagline();

    // Reset scroll position to top
    const projectTray = document.getElementById("project-tray");
    if (projectTray) {
      projectTray.scrollTop = 0;
    }
  } catch (error) {
    console.error("Error loading portfolio data:", error);
  } finally {
    // Hide the loading overlay once rendering is complete
    const loadingOverlay = document.getElementById("loading-overlay");
    if (loadingOverlay) {
      loadingOverlay.classList.add("hidden");
    }
  }
}

function renderTagline() {
  if (!portfolioData || !portfolioData.home || !portfolioData.home.taglines)
    return;

  const taglineEl = document.getElementById("home-tagline");
  if (taglineEl) {
    const taglines = portfolioData.home.taglines;
    const randomIndex = Math.floor(Math.random() * taglines.length);
    taglineEl.textContent = taglines[randomIndex];
  }
}

function renderProjects() {
  if (!portfolioData || !portfolioData.projects) return;

  const projectTray = document.getElementById("project-tray");
  projectTray.innerHTML = "";

  portfolioData.projects.forEach((project) => {
    const card = document.createElement("a");
    card.href = project.link;
    card.className = "proj-card";
    card.innerHTML = `
      <img
        src="med/description-paper-blue.avif"
        alt="Blue paper"
        loading="lazy"
        style="
          width: 100%;
          height: 100%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        "
      />
      <img
        src="med/crump-pic-filter.avif"
        alt="crumpled paper"
        class="proj-card-img"
        loading="lazy"
      />
      <img
        src="${project.image}"
        alt="${project.title}"
        class="proj-card-img"
        loading="lazy"
        style="mask: url(#imageMask)"
      />
      <img
        src="med/description-paper-pale.avif"
        alt="Pale paper"
        loading="lazy"
        class="desc-paper"
      />
      <h1>${project.title}</h1>
      <p>${project.description}</p>
    `;
    projectTray.appendChild(card);
  });
}

function renderContactLinks() {
  if (!portfolioData || !portfolioData.contact || !portfolioData.contact.links)
    return;

  const contactBtns = document.getElementById("contact-btns");
  contactBtns.innerHTML = "";

  portfolioData.contact.links.forEach((link) => {
    const contactDiv = document.createElement("div");
    contactDiv.style.display = "flex";
    contactDiv.style.flexDirection = "row";
    contactDiv.style.alignItems = "center";

    if (link.type === "linkedin") {
      contactDiv.className = "contact-tray";
      contactDiv.style.maxWidth = "40vw";
    }

    contactDiv.innerHTML = `
      <p class="contact-label">${link.label}<br />-></p>
      <button class="button slide-right" type="button">
        <a href="${link.url}" target="_blank" style="display: flex; flex-direction: row; align-items: center; text-decoration: none;">
          <img
            src="${link.image}"
            alt="Paper ${link.label} Icon"
            class="contact-img"
            loading="lazy"
          />
        </a>
      </button>
    `;
    contactBtns.appendChild(contactDiv);
  });
}

function renderContactDescription() {
  if (!portfolioData || !portfolioData.contact) return;

  const description = document.getElementById("contact-description");
  if (description) {
    description.textContent = portfolioData.contact.description;
  }
}

// Load data when the page loads
document.addEventListener("DOMContentLoaded", loadPortfolioData);

// Sun Animation
const sun = document.getElementById("orig-sun");
const sun2 = document.getElementById("orig-sun2");

// Animate the sun spin in the top right corner continuously
// Define the keyframes for spinning animation
setTimeout(() => {
  if (sun) sun.classList.add("spinning");
  if (sun2) sun2.classList.add("spinning-counter");
}, 100); // Start the animation shortly after page load

// About Overlay Logic
function openAboutOverlay(type) {
  if (!portfolioData || !portfolioData.about || !portfolioData.about[type])
    return;

  const data = portfolioData.about[type];
  const overlay = document.getElementById("about-overlay");
  const title = document.getElementById("overlay-title");
  const body = document.getElementById("overlay-body");
  const bg = document.getElementById("overlay-bg");

  // Format Content based on type
  let contentHtml = "";
  if (type === "education") {
    title.textContent = "Education";
    // data is object: { school, degree, details: [] }
    contentHtml = `<h3 style="margin-top:0">${
      data.school
    }</h3><p style="margin-bottom:5px; font-weight:bold;">${
      data.degree
    }</p><ul class='overlay-list'>${data.details
      .map((d) => `<li>${d}</li>`)
      .join("")}</ul>`;
    bg.src = "med/description-paper-pale.avif";
  } else if (type === "skills") {
    title.textContent = "Skills";
    // data is object: { languages: [], tools: [], frameworks: [] }
    contentHtml = `<p><strong>Languages:</strong> ${data.languages.join(
      ", "
    )}</p>`;
    contentHtml += `<p><strong>Tools:</strong> ${data.tools.join(", ")}</p>`;
    contentHtml += `<p><strong>Frameworks:</strong> ${data.frameworks.join(
      ", "
    )}</p>`;
    bg.src = "med/description-paper-blue.avif";
  } else if (type === "experience") {
    title.textContent = "Experience";
    // data is array of objects
    contentHtml = data
      .map(
        (job) => `
        <div style="margin-bottom: 25px;">
            <h3 style="margin: 0; color: #1a237e;">${job.title}</h3>
            <p style="margin: 5px 0 0 0; font-size: 0.9em; font-weight: bold;">${job.org} | ${job.date}</p>
            <p style="margin-top: 5px;">${job.desc}</p>
        </div>
      `
      )
      .join("");
    bg.src = "med/description-paper-pale.avif";
  }

  body.innerHTML = contentHtml;
  overlay.classList.add("active");
}

window.closeAboutOverlay = function () {
  document.getElementById("about-overlay").classList.remove("active");
};

// Attach listeners for new buttons
document.addEventListener("DOMContentLoaded", () => {
  const btnEdu = document.getElementById("btn-education");
  const btnSkill = document.getElementById("btn-skills");
  const btnExp = document.getElementById("btn-experience");

  if (btnEdu)
    btnEdu.addEventListener("click", () => openAboutOverlay("education"));
  if (btnSkill)
    btnSkill.addEventListener("click", () => openAboutOverlay("skills"));
  if (btnExp)
    btnExp.addEventListener("click", () => openAboutOverlay("experience"));
});
