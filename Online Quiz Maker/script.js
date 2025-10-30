let quiz = [];
let currentPage = "home";

function showPage(page) {
  document.getElementById(currentPage).classList.add("hidden");
  document.getElementById(page).classList.remove("hidden");
  currentPage = page;
}

function addQuestion() {
  const q = document.getElementById("question").value;
  const opts = [
    document.getElementById("opt1").value,
    document.getElementById("opt2").value,
    document.getElementById("opt3").value,
    document.getElementById("opt4").value,
  ];
  const correct = document.getElementById("correct").value.toUpperCase();

  if (!q || opts.includes("") || !["A", "B", "C", "D"].includes(correct)) {
    document.getElementById("msg").innerText = "Please fill all fields correctly!";
    return;
  }

  quiz.push({ question: q, options: opts, correct });
  document.getElementById("msg").innerText = "Question added successfully!";
  document.querySelectorAll("input").forEach((i) => (i.value = ""));
}

function showQuiz() {
  const quizBox = document.getElementById("quizBox");
  quizBox.innerHTML = "";
  quiz.forEach((q, index) => {
    let optionsHTML = q.options
      .map(
        (opt, i) => `
        <label>
          <input type="radio" name="q${index}" value="${String.fromCharCode(65 + i)}"> ${opt}
        </label><br>
      `
      )
      .join("");
    quizBox.innerHTML += `<div><h4>${q.question}</h4>${optionsHTML}</div><hr>`;
  });
}

function submitQuiz() {
  let score = 0;
  quiz.forEach((q, i) => {
    const selected = document.querySelector(`input[name='q${i}']:checked`);
    if (selected && selected.value === q.correct) score++;
  });
  document.getElementById("score").innerText = `You scored ${score}/${quiz.length}`;
}

// Auto-display quiz when entering the "take" page
document.querySelector("button[onclick=\"showPage('take')\"]").addEventListener("click", showQuiz);
