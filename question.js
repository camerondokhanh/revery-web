const questionText =
  "Why do you think some artists are not allowing phones at their concerts?";

const skeleton = document.querySelector("#question-skeleton");
const experience = document.querySelector("#question-experience");
const questionTitle = document.querySelector(".question-title");
const typedQuestion = document.querySelector("#typed-question");
const typingCaret = document.querySelector(".typing-caret");
const controlSkeleton = document.querySelector("#question-control-skeleton");
const contextArea = document.querySelector("#context-area");
const contextDisclosure = document.querySelector("#context-disclosure");
const contextToggle = document.querySelector("#context-toggle");
const contextPanel = document.querySelector("#context-panel");
const continueButton = document.querySelector("#continue-button");
const responseChoices = document.querySelectorAll(".response-choice");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let contextCloseTimer;
let resizeTimer;

function revealResponseControls() {
  controlSkeleton?.classList.add("is-leaving");
  experience.classList.add("is-ready");
  window.setTimeout(() => {
    if (controlSkeleton) controlSkeleton.hidden = true;
  }, reduceMotion ? 0 : 460);
}

function countQuestionLines() {
  const range = document.createRange();
  range.selectNodeContents(typedQuestion);
  const lineTops = new Set(
    Array.from(range.getClientRects())
      .filter((rectangle) => rectangle.width > 0)
      .map((rectangle) => Math.round(rectangle.top)),
  );

  return lineTops.size;
}

function fitQuestionToTwoLines() {
  if (experience.hidden) return;

  const visibleText = typedQuestion.textContent;
  typedQuestion.style.visibility = "hidden";
  typingCaret.style.display = "none";
  typedQuestion.textContent = questionText;
  questionTitle.style.fontSize = "";
  questionTitle.style.maxWidth = "";

  let fontSize = Number.parseFloat(window.getComputedStyle(questionTitle).fontSize);
  const minimumSize = window.innerWidth <= 640 ? 20 : 28;

  while (countQuestionLines() > 2 && fontSize > minimumSize) {
    fontSize -= 1;
    questionTitle.style.fontSize = `${fontSize}px`;
  }

  let titleWidth = questionTitle.getBoundingClientRect().width;
  const minimumWidth = Math.min(320, experience.clientWidth);

  while (countQuestionLines() < 2 && titleWidth > minimumWidth) {
    titleWidth -= 8;
    questionTitle.style.maxWidth = `${titleWidth}px`;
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
  contextArea.classList.toggle("is-expanded", shouldOpen);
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
    continueButton.dataset.mode = choice.dataset.mode;

    if (continueButton.hidden) {
      continueButton.hidden = false;
      window.requestAnimationFrame(() => continueButton.classList.add("is-visible"));
    }
  });
});

continueButton.addEventListener("click", () => {
  if (continueButton.dataset.mode === "talk") {
    window.location.href = "talk.html";
  }
});
