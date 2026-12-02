const dateLabel = document.querySelector("#daily-date");
const backgroundVideo = document.querySelector(".hero-video");

function ordinalSuffix(day) {
  const lastTwoDigits = day % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
    return "th";
  }

  if (day % 10 === 1) return "st";
  if (day % 10 === 2) return "nd";
  if (day % 10 === 3) return "rd";
  return "th";
}

function formatDailyDate(date) {
  const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(date);
  const day = date.getDate();
  const year = date.getFullYear();

  return `${month} ${day}${ordinalSuffix(day)}, ${year}`;
}

function updateDailyDate() {
  dateLabel.textContent = formatDailyDate(new Date());
}

function scheduleMidnightRefresh() {
  const now = new Date();
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
  );

  window.setTimeout(() => {
    updateDailyDate();
    scheduleMidnightRefresh();
  }, nextMidnight.getTime() - now.getTime());
}

updateDailyDate();
scheduleMidnightRefresh();

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    updateDailyDate();
  }
});

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  backgroundVideo.addEventListener("loadeddata", () => backgroundVideo.pause(), { once: true });
}
