const questionText =
  "Why do you think some artists are not allowing phones at their concerts?";

const skeleton = document.querySelector("#question-skeleton");
const experience = document.querySelector("#question-experience");
const typedQuestion = document.querySelector("#typed-question");
const contextDisclosure = document.querySelector("#context-disclosure");
const contextToggle = document.querySelector("#context-toggle");
const contextPanel = document.querySelector("#context-panel");
const responseChoices = document.querySelectorAll(".response-choice");
const selectionStatus = document.querySelector("#selection-status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let contextCloseTimer;

function revealResponseControls() {
  experience.classList.add("is-ready");
}

function typeQuestion() {
  if (reduceMotion) {
    typedQuestion.textContent = questionText;
    revealResponseControls();
    return;
  }

  let characterIndex = 0;
  const typingTimer = window.setInterval(() => {
    characterIndex += 1;
    typedQuestion.textContent = questionText.slice(0, characterIndex);

    if (characterIndex === questionText.length) {
      window.clearInterval(typingTimer);
      window.setTimeout(revealResponseControls, 180);
    }
  }, 32);
}

window.setTimeout(() => {
  skeleton.hidden = true;
  skeleton.setAttribute("aria-busy", "false");
  experience.hidden = false;

  window.requestAnimationFrame(() => {
    experience.classList.add("is-visible");
    typeQuestion();
  });
}, 1000);

function setContextExpanded(shouldOpen) {
  window.clearTimeout(contextCloseTimer);
  contextToggle.setAttribute("aria-expanded", String(shouldOpen));
  contextToggle.textContent = shouldOpen ? "Hide context" : "More context";

  if (shouldOpen) {
    contextPanel.hidden = false;
    window.requestAnimationFrame(() => {
      contextDisclosure.classList.add("is-expanded");
      contextPanel.classList.add("is-open");
    });
    return;
  }

  contextDisclosure.classList.remove("is-expanded");
  contextPanel.classList.remove("is-open");
  contextCloseTimer = window.setTimeout(() => {
    contextPanel.hidden = true;
  }, reduceMotion ? 0 : 360);
}

contextToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  const shouldOpen = contextToggle.getAttribute("aria-expanded") === "false";
  setContextExpanded(shouldOpen);
});

contextDisclosure.addEventListener("click", () => {
  if (contextToggle.getAttribute("aria-expanded") === "true") {
    setContextExpanded(false);
  }
});

responseChoices.forEach((choice) => {
  choice.addEventListener("click", () => {
    responseChoices.forEach((responseChoice) => {
      responseChoice.classList.remove("is-selected");
      responseChoice.setAttribute("aria-pressed", "false");
    });

    choice.classList.add("is-selected");
    choice.setAttribute("aria-pressed", "true");
    selectionStatus.textContent =
      choice.dataset.mode === "write"
        ? "Writing experience selected."
        : "Speaking experience selected.";
  });
});
