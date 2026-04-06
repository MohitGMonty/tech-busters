const root = document.documentElement;
const toggle = document.querySelector("[data-theme-toggle]");

const issueText = document.getElementById("issueText");
const plainText = document.getElementById("plainText");
const nextStepText = document.getElementById("nextStepText");
const lawsList = document.getElementById("lawsList");

const forumSelect = document.getElementById("forum");
const orderSelect = document.getElementById("orderType");
const reliefSelect = document.getElementById("relief");
const statuteSelect = document.getElementById("statute");
const factsInput = document.getElementById("facts");

const analyzeBtn = document.getElementById("analyzeBtn");
const fillSampleBtn = document.getElementById("fillSampleBtn");
const scrollToPrototypeBtn = document.getElementById("scrollToPrototypeBtn");
const launchDemoBtn = document.getElementById("launchDemoBtn");

let currentTheme = "dark";
root.setAttribute("data-theme", currentTheme);

toggle.addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", currentTheme);
});

scrollToPrototypeBtn.addEventListener("click", () => {
  document.getElementById("prototype").scrollIntoView({ behavior: "smooth" });
});

launchDemoBtn.addEventListener("click", () => {
  document.getElementById("prototype").scrollIntoView({ behavior: "smooth" });
});

fillSampleBtn.addEventListener("click", () => {
  forumSelect.value = "National Commission";
  orderSelect.value = "Appellate order";
  reliefSelect.value = "Challenge the order";
  statuteSelect.value = "Consumer Protection Act, 2019";
  factsInput.value =
    "The National Commission dismissed my consumer appeal arising from a State Commission order. I want to know whether I can approach the High Court under Article 227.";
});

analyzeBtn.addEventListener("click", async () => {
  const payload = {
    forum: forumSelect.value,
    orderType: orderSelect.value,
    relief: reliefSelect.value,
    statute: statuteSelect.value,
    facts: factsInput.value.trim()
  };

  if (!payload.facts) {
    issueText.textContent = "Please enter brief facts to analyze the legal issue.";
    plainText.textContent = "The system needs a short factual summary before it can identify the likely procedural issue.";
    nextStepText.textContent = "Add the forum, order type, and a one-paragraph summary of the case.";
    lawsList.innerHTML = ">Relevant laws will appear after analysis.</li>";
    return;
  }

  issueText.textContent = "Analyzing issue...";
  plainText.textContent = "Checking forum, order type, and likely remedy path.";
  nextStepText.textContent = "Preparing plain-language guidance.";
  lawsList.innerHTML = ">Loading legal references...</li>";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!data.success) {
      issueText.textContent = data.error || "Unable to analyze the issue.";
      plainText.textContent = "";
      nextStepText.textContent = "";
      lawsList.innerHTML = ">No laws available.</li>";
      return;
    }

    issueText.textContent = data.issue;
    plainText.textContent = data.plain;
    nextStepText.textContent = data.next_step;

    lawsList.innerHTML = "";
    data.laws.forEach((law) => {
      const li = document.createElement("li");
      li.textContent = law;
      lawsList.appendChild(li);
    });
  } catch (error) {
    issueText.textContent = "Something went wrong while connecting to the backend.";
    plainText.textContent = error.message;
    nextStepText.textContent = "Check whether Flask is running and try again.";
    lawsList.innerHTML = ">Connection error.</li>";
  }
});
