function createMultiViewButton() {
  const container = document.querySelector("#meta-contents #top-row") || document.querySelector("#above-the-fold #top-row");
  if (!container || container.querySelector(".ytplus-multiview")) {
    return;
  }

  const button = document.createElement("button");
  button.textContent = "Multi-vue";
  button.className = "ytplus-multiview";
  button.style.marginLeft = "8px";
  button.style.padding = "6px 12px";
  button.style.borderRadius = "999px";
  button.style.border = "none";
  button.style.cursor = "pointer";
  button.style.background = "var(--ytplus-accent, #ff5252)";
  button.style.color = "var(--ytplus-text, #fff)";

  button.addEventListener("click", () => {
    void openSecondaryPlayer();
  });

  container.appendChild(button);
}

async function openSecondaryPlayer() {
  const video = document.querySelector("video");
  if (!video) {
    return;
  }
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      await video.requestPictureInPicture();
    }
  } catch (error) {
    console.warn("Picture-in-picture unavailable", error);
  }
}

new MutationObserver(createMultiViewButton).observe(document.body, {
  childList: true,
  subtree: true
});

document.addEventListener("yt-navigate-finish", createMultiViewButton);

createMultiViewButton();
