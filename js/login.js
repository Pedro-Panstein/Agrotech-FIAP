const buttonLogin = document.getElementById("submit-button");

buttonLogin.addEventListener("click", (e) => {
  e.preventDefault();
  submitLogin();
});

function submitLogin() {
  const inputUsername = document.getElementById("username-field").value;
  if (inputUsername.trim() !== "") {
    localStorage.setItem("username", inputUsername.trim());
    window.location.href = "../index.html";
  }
}
