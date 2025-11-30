function loadHomePageUsername() {
  const username = localStorage.getItem("username");

  if (!username) {
    window.location.href = "pages/login.html";
    return;
  }

  const userNameElement = document.getElementById("username");
  userNameElement.textContent = username;

  let dateEl = document.getElementById("homepage-date");
  if (!dateEl) {
    dateEl = document.createElement("div");
    dateEl.id = "homepage-date";
    dateEl.className = "small text-muted mt-1";
    userNameElement.insertAdjacentElement("afterend", dateEl);
  }

  const today = new Date();
  const formattedDate = today.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  dateEl.textContent = `Atualizado em ${formattedDate}`;

  const hora = today.getHours();

  if (hora >= 5 && hora < 12) {
    userNameElement.style.color = "#2e7d32";
  } else if (hora >= 12 && hora < 18) {
    userNameElement.style.color = "#ef6c00";
  } else {
    userNameElement.style.color = "#1e3a8a";
  }
}
