function applyJob(jobTitle) {
  alert("You applied for the " + jobTitle + " position!");
}

function searchJobs() {
  const input = document.getElementById("search").value.toLowerCase();
  const jobs = document.querySelectorAll(".job");

  jobs.forEach(job => {
    const title = job.querySelector("h3").innerText.toLowerCase();
    job.style.display = title.includes(input) ? "block" : "none";
  });
}
