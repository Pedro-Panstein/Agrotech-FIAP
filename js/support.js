document.addEventListener("DOMContentLoaded", function () {
  const forms = document.querySelectorAll(".needs-validation");

  forms.forEach((form) => {
    form.addEventListener(
      "submit",
      function (event) {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        } else {
          event.preventDefault();
          event.stopPropagation();
          var modal = document.getElementsByClassName("modal-message");
          modal[0].style.display = "flex";
          setTimeout(() => {
            modal[0].style.display = "none";
            form.reset();
            form.classList.remove("was-validated");
          }, 2000);
        }
        form.classList.add("was-validated");
      },
      false
    );
  });
});
