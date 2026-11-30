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

  if (modelLink && title && description) {
    title.textContent = modelLink.dataset.title;
    description.textContent = modelLink.dataset.description;
  }
}

document.addEventListener("DOMContentLoaded", function () {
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

    if (event.key === "Escape") {
      closeGallery();
    } else if (event.key === "ArrowLeft") {
      showImage(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showImage(currentIndex + 1);
    }
  });
});
