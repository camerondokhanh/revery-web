const RECORDING_DURATION_SECONDS = 60;

const cameraPreview = document.querySelector("#camera-preview");
const cameraPlaceholder = document.querySelector("#camera-placeholder");
const cameraStatus = document.querySelector("#camera-status");
const startButton = document.querySelector("#start-recording");
const countdownRing = document.querySelector("#countdown-ring");
const countdownValue = document.querySelector("#countdown-value");
const recordingIndicator = document.querySelector("#recording-indicator");
const finishButton = document.querySelector("#finish-recording");
const submitConfirmation = document.querySelector("#submit-confirmation");
const submitButton = document.querySelector("#submit-recording");
const retryButton = document.querySelector("#retry-recording");
const retryCount = document.querySelector("#retry-count");
const talkMain = document.querySelector("#talk-main");
const talkSkeleton = document.querySelector("#talk-skeleton");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let mediaStream;
let mediaRecorder;
let recordedChunks = [];
let countdownTimer;
let isRunning = false;
let retriesRemaining = 1;

function setCameraMessage(message) {
  cameraStatus.textContent = message;
  cameraPlaceholder.hidden = false;
}

async function connectCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraMessage("Camera access is not available in this browser.");
    return;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: true,
    });
    cameraPreview.srcObject = mediaStream;
    await cameraPreview.play();
    cameraPlaceholder.hidden = true;
  } catch (error) {
    const permissionDenied = error.name === "NotAllowedError";
    setCameraMessage(
      permissionDenied
        ? "Allow camera and microphone access to record your response."
        : "Your camera could not be connected. You can still preview the timer.",
    );
  }
}

function beginMediaRecording() {
  if (!mediaStream || typeof MediaRecorder === "undefined") return;

  try {
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    });
    mediaRecorder.start();
    recordingIndicator.hidden = false;
  } catch (error) {
    recordingIndicator.hidden = true;
  }
}

function stopMediaRecording() {
  if (mediaRecorder?.state === "recording") mediaRecorder.stop();
  recordingIndicator.hidden = true;
}

function showSubmitConfirmation() {
  submitConfirmation.hidden = false;
  window.requestAnimationFrame(() => {
    submitConfirmation.classList.add("is-visible");
    submitButton.focus({ preventScroll: true });
  });
}

function hideSubmitConfirmation() {
  submitConfirmation.classList.remove("is-visible");
  window.setTimeout(() => {
    submitConfirmation.hidden = true;
  }, reduceMotion ? 0 : 320);
}

function retryRecording() {
  if (retriesRemaining < 1) return;

  retriesRemaining -= 1;
  retryCount.textContent = "0/1 retries left";
  retryButton.disabled = true;
  recordedChunks = [];
  countdownValue.textContent = String(RECORDING_DURATION_SECONDS);
  countdownRing.style.setProperty("--progress", "1");
  countdownRing.classList.remove("is-complete");
  countdownRing.setAttribute("aria-label", "60 seconds remaining");
  countdownRing.hidden = true;
  startButton.hidden = false;
  hideSubmitConfirmation();
  startButton.focus({ preventScroll: true });
}

function finishRecording(completedNaturally = false) {
  if (!isRunning) return;
  window.clearInterval(countdownTimer);
  stopMediaRecording();

  if (completedNaturally) {
    countdownValue.textContent = "0";
    countdownRing.style.setProperty("--progress", "0");
    countdownRing.classList.add("is-complete");
  }

  countdownRing.setAttribute("aria-label", "Recording complete");
  isRunning = false;
  showSubmitConfirmation();
}

function beginCountdown() {
  if (isRunning) return;
  isRunning = true;
  startButton.hidden = true;
  countdownRing.hidden = false;
  countdownRing.classList.remove("is-complete");
  recordingIndicator.hidden = !mediaStream;

  beginMediaRecording();

  const startTime = performance.now();
  const durationMilliseconds = RECORDING_DURATION_SECONDS * 1000;

  function updateCountdown() {
    const elapsed = Math.min(performance.now() - startTime, durationMilliseconds);
    const remainingMilliseconds = Math.max(0, durationMilliseconds - elapsed);
    const remainingSeconds = Math.ceil(remainingMilliseconds / 1000);
    const progress = remainingMilliseconds / durationMilliseconds;

    countdownValue.textContent = String(remainingSeconds);
    countdownRing.style.setProperty("--progress", String(progress));
    countdownRing.setAttribute(
      "aria-label",
      `${remainingSeconds} second${remainingSeconds === 1 ? "" : "s"} remaining`,
    );

    if (remainingMilliseconds <= 0) finishRecording(true);
  }

  updateCountdown();
  countdownTimer = window.setInterval(updateCountdown, 100);
}

startButton.addEventListener("click", beginCountdown);
finishButton.addEventListener("click", () => finishRecording(false));
retryButton.addEventListener("click", retryRecording);
submitButton.addEventListener("click", () => {
  window.location.href = "log.html";
});
window.addEventListener("beforeunload", () => {
  window.clearInterval(countdownTimer);
  mediaStream?.getTracks().forEach((track) => track.stop());
});

connectCamera();

window.setTimeout(() => {
  talkMain.classList.add("is-ready");
  talkSkeleton.setAttribute("aria-busy", "false");
  window.setTimeout(() => {
    talkSkeleton.hidden = true;
  }, reduceMotion ? 0 : 420);
}, 1000);
