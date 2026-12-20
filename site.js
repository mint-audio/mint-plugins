// Everything on the site works without this: it only adds the copy buttons and the search.
document.documentElement.classList.add("js");
document.addEventListener("click", async event => {
  const button = event.target.closest(".code button");
  if (!button) return;
  const code = button.parentElement.querySelector("code");
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(code);
    button.textContent = "Selected, now copy it";
  }
  setTimeout(() => { button.textContent = "Copy"; }, 2500);
});
const find = document.getElementById("find");
find?.addEventListener("input", () => {
  const wanted = find.value.trim().toLowerCase();
  let shown = 0;
  for (const item of document.querySelectorAll(".item")) {
    item.hidden = !item.textContent.toLowerCase().includes(wanted);
    shown += !item.hidden;
  }
  document.getElementById("none").hidden = shown > 0;
});
