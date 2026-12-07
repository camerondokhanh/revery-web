const filters = document.querySelectorAll(".log-filter");
const entries = document.querySelectorAll(".reverie-entry");
const emptyState = document.querySelector("#log-empty");

filters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const selectedFilter = filterButton.dataset.filter;
    let visibleEntries = 0;

    filters.forEach((button) => {
      const isActive = button === filterButton;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    entries.forEach((entry) => {
      const shouldShow = selectedFilter === "all" || entry.dataset.type === selectedFilter;
      entry.hidden = !shouldShow;
      if (shouldShow) visibleEntries += 1;
    });

    emptyState.hidden = visibleEntries > 0;
  });
});
