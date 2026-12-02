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

  var gallery = document.getElementById("render-gallery");
  if (!gallery) {
    return;
  }

  var thumbnails = Array.from(document.querySelectorAll(".RenderLink[data-render]"));
  var image = document.getElementById("gallery-image");
  var counter = document.getElementById("gallery-counter");
  var title = document.getElementById("gallery-title");
  var description = document.getElementById("gallery-description");
  var closeButton = gallery.querySelector(".gallery-close");
  var previousButton = gallery.querySelector(".gallery-previous");
  var nextButton = gallery.querySelector(".gallery-next");
  var currentIndex = 0;
  var lastFocusedElement;

  function showImage(index) {
    currentIndex = (index + thumbnails.length) % thumbnails.length;
    var thumbnail = thumbnails[currentIndex];
    image.src = "Images/Renders/" + thumbnail.dataset.render;
    image.alt = thumbnail.querySelector("img").alt;
    counter.textContent = (currentIndex + 1) + " of " + thumbnails.length;
    title.textContent = thumbnail.dataset.title;
    description.textContent = thumbnail.dataset.description;
  }

  function openGallery(index) {
    lastFocusedElement = document.activeElement;
    showImage(index);
    gallery.classList.add("is-open");
    gallery.setAttribute("aria-hidden", "false");
    document.body.classList.add("gallery-open");
    closeButton.focus();
  }

  function closeGallery() {
    gallery.classList.remove("is-open");
    gallery.setAttribute("aria-hidden", "true");
    document.body.classList.remove("gallery-open");
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  thumbnails.forEach(function (thumbnail, index) {
    thumbnail.addEventListener("click", function () {
      openGallery(index);
    });
  });

  previousButton.addEventListener("click", function () {
    showImage(currentIndex - 1);
  });

  nextButton.addEventListener("click", function () {
    showImage(currentIndex + 1);
  });

  // Single-finger horizontal swipes leave vertical scrolling and pinch zoom alone.
  var swipeStart = null;
  image.addEventListener("touchstart", function (event) {
    swipeStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  image.addEventListener("touchcancel", function () { swipeStart = null; }, { passive: true });
  image.addEventListener("touchend", function (event) {
    if (!swipeStart || event.touches.length || !event.changedTouches.length) return;
    var dx = event.changedTouches[0].clientX - swipeStart.x;
    var dy = event.changedTouches[0].clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showImage(currentIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  closeButton.addEventListener("click", closeGallery);
  gallery.addEventListener("click", function (event) {
    if (event.target === gallery) {
      closeGallery();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (!gallery.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Tab") {
      var controls = [closeButton, previousButton, nextButton];
      var position = controls.indexOf(document.activeElement);
      event.preventDefault();
      controls[(position + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
    } else if (event.key === "Escape") {
      closeGallery();
    } else if (event.key === "ArrowLeft") {
      showImage(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showImage(currentIndex + 1);
    }
  });
});
