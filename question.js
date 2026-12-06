const questionText =
  "Why do you think some artists are not allowing phones at their concerts?";

const skeleton = document.querySelector("#question-skeleton");
const experience = document.querySelector("#question-experience");
const questionTitle = document.querySelector(".question-title");
const typedQuestion = document.querySelector("#typed-question");
const typingCaret = document.querySelector(".typing-caret");
const contextDisclosure = document.querySelector("#context-disclosure");
const contextToggle = document.querySelector("#context-toggle");
const contextPanel = document.querySelector("#context-panel");
const responseChoices = document.querySelectorAll(".response-choice");
const selectionStatus = document.querySelector("#selection-status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let contextCloseTimer;
let resizeTimer;

function revealResponseControls() {
  experience.classList.add("is-ready");
}

function fitQuestionToTwoLines() {
  if (experience.hidden) return;

  const visibleText = typedQuestion.textContent;
  typedQuestion.style.visibility = "hidden";
  typingCaret.style.display = "none";
  typedQuestion.textContent = questionText;
  questionTitle.style.fontSize = "";

  let fontSize = Number.parseFloat(window.getComputedStyle(questionTitle).fontSize);
  const minimumSize = window.innerWidth <= 640 ? 20 : 24;

  while (fontSize > minimumSize) {
    const lineHeight = Number.parseFloat(window.getComputedStyle(questionTitle).lineHeight);
    const renderedHeight = typedQuestion.getBoundingClientRect().height;

    if (renderedHeight <= lineHeight * 2.05) break;

    fontSize -= 1;
    questionTitle.style.fontSize = `${fontSize}px`;
  }

  typedQuestion.textContent = visibleText;
  typedQuestion.style.visibility = "";
  typingCaret.style.display = "";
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
    fitQuestionToTwoLines();
    experience.classList.add("is-visible");
    typeQuestion();
  });
}, 1000);

window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(fitQuestionToTwoLines, 120);
});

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
