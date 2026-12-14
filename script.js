// Small helper for the contact form. The page works without it: the form then posts normally.
(function () {
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (!form || !status || !window.fetch) return;

  var KEY_PLACEHOLDER = "YOUR_WEB3FORMS_ACCESS_KEY";

  function say(text, isError) {
    status.textContent = text;
    status.classList.toggle("is-error", !!isError);
  }

  function check() {
    var ok = true;
    var first = null;
    ["name", "email", "message"].forEach(function (id) {
      var el = document.getElementById(id);
      var valid = el.value.trim() !== "" && el.checkValidity();
      el.setAttribute("aria-invalid", valid ? "false" : "true");
      if (!valid && !first) first = el;
      ok = ok && valid;
    });
    if (first) first.focus();
    return ok;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!check()) {
      say("Please fill in your name, a valid email address and a message.", true);
      return;
    }
    if (form.access_key.value === KEY_PLACEHOLDER) {
      say("Our form isn't switched on yet. Please email info@memorylane.digital instead.", true);
      return;
    }
    var button = form.querySelector("button[type=submit]");
    button.disabled = true;
    say("Sending…", false);

    fetch(form.action, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form)
    })
      .then(function (response) {
        return response.json().then(function (data) { return { ok: response.ok, data: data }; });
      })
      .then(function (result) {
        if (result.ok && result.data && result.data.success) {
          form.reset();
          say("Thanks, your message is on its way. We'll be in touch soon.", false);
        } else {
          say("Sorry, that didn't send. Please try again, or email info@memorylane.digital.", true);
        }
      })
      .catch(function () {
        say("Sorry, that didn't send. Please check your connection, or email info@memorylane.digital.", true);
      })
      .then(function () { button.disabled = false; });
  });
})();
