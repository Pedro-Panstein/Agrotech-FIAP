document.addEventListener("DOMContentLoaded", () => {
  const jaAssistiu = localStorage.getItem("tutorialAssistido");

  const modal = document.getElementById("tutorialModal");
  const iframe = document.getElementById("tutorialFrame");

  if (!jaAssistiu || jaAssistiu === "false") {
    iframe.src = "https://www.youtube.com/embed/SEU_VIDEO_AQUI";

    modal.classList.add("open");
  }

  document.getElementById("btnUsar").addEventListener("click", () => {
    localStorage.setItem("tutorialAssistido", "true");
    fecharModal();
  });

  document.getElementById("btnPular").addEventListener("click", () => {
    localStorage.setItem("tutorialAssistido", "true");
    fecharModal();
  });

  document.getElementById("btnReverTutorial").addEventListener("click", () => {
    modal.classList.add("open");
    iframe.src = "https://www.youtube.com/embed/SEU_VIDEO_AQUI";
  });

  function fecharModal() {
    modal.classList.remove("open");
    iframe.src = "";
  }
});
