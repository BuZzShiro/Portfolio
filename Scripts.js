function ChangeModel(newModel) {
  var viewer = document.getElementById("MViewer");
  if (viewer && newModel) {
    viewer.src = newModel;
    updateModelInfo(newModel);
  }
}

function updateModelInfo(modelPath) {
  var modelLink = document.querySelector('.ModelImgLinkVert[data-model="' + modelPath + '"]');
  var title = document.getElementById("model-title");
  var description = document.getElementById("model-description");

  document.querySelectorAll(".ModelImgLinkVert[data-model]").forEach(function (link) {
    if (link === modelLink) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  if (modelLink && title && description) {
    title.textContent = modelLink.dataset.title;
    description.textContent = modelLink.dataset.description;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("header nav").forEach(function (nav, index) {
    var links = nav.querySelector(".NavButtons");
    if (!links) return;

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "NavToggle";
    toggle.textContent = "☰";
    toggle.setAttribute("aria-label", "Toggle navigation");
    links.id = links.id || "navigation-links-" + index;
    toggle.setAttribute("aria-controls", links.id);
    toggle.setAttribute("aria-expanded", "false");
    nav.insertBefore(toggle, links);
    nav.classList.add("MobileNavigation");

    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      toggle.setAttribute("aria-expanded", toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target)) closeMenu();
    });
    window.matchMedia("(max-width: 700px)").addEventListener("change", closeMenu);
  });

  document.querySelectorAll(".ModelImgLinkVert[data-model]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      ChangeModel(link.dataset.model);
    });
  });
  var viewer = document.getElementById("MViewer");
  if (viewer) updateModelInfo(viewer.getAttribute("src"));
});
