const KEY_MAPPINGS: Record<string, number> = {
  ArrowRight: 30,
  ArrowLeft: -30,
  d: 60,
  a: -60
};

function handleKeydown(event: KeyboardEvent) {
  if (!(event.key in KEY_MAPPINGS)) {
    return;
  }
  const video = document.querySelector("video");
  if (!video) {
    return;
  }
  const delta = KEY_MAPPINGS[event.key];
  video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
  event.preventDefault();
}

document.addEventListener("keydown", handleKeydown);
