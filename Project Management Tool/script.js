// Small Project Management Tool (frontend-only, localStorage)

const PROJECTS_KEY = "mini_pm_projects_v1";

let projects = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
let editingProjectId = null;
let editingTaskId = null;

// DOM
const projectNameInput = document.getElementById("projectName");
const addProjectBtn = document.getElementById("addProjectBtn");
const projectsList = document.getElementById("projectsList");

const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const taskTitle = document.getElementById("taskTitle");
const taskAssignee = document.getElementById("taskAssignee");
const taskDeadline = document.getElementById("taskDeadline");
const taskStatus = document.getElementById("taskStatus");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");

// Helpers
function saveProjects() {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

function uid(prefix="id"){
  return prefix + "_" + Math.random().toString(36).slice(2,9);
}

function calcProgress(project){
  if(!project.tasks || project.tasks.length===0) return 0;
  const done = project.tasks.filter(t => t.status==="done").length;
  return Math.round((done / project.tasks.length) * 100);
}

function formatDate(d){
  if(!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString();
}

// Render
function render(){
  projectsList.innerHTML = "";
  if(projects.length===0){
    projectsList.innerHTML = `<div class="small" style="padding:14px;background:#fff;border-radius:10px">No projects yet. Add a project to get started.</div>`;
    return;
  }

  projects.forEach(proj => {
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <div class="project-header">
        <div>
          <div class="proj-title">${escapeHTML(proj.name)}</div>
          <div class="small">Tasks: ${proj.tasks.length} • Progress: ${calcProgress(proj)}%</div>
        </div>
        <div>
          <button class="btn" onclick="openAddTask('${proj.id}')">+ Task</button>
          <button class="btn" onclick="deleteProject('${proj.id}')">Delete</button>
        </div>
      </div>
      <div class="progress-bar"><div class="progress-inner" style="width:${calcProgress(proj)}%"></div></div>
      <div class="tasks">
        ${proj.tasks.map(t => `
          <div class="task" id="task-${t.id}">
            <div class="meta">
              <div><strong>${escapeHTML(t.title)}</strong> <span class="small">${t.assignee ? "• "+escapeHTML(t.assignee) : ""}</span></div>
              <div class="small">Deadline: ${t.deadline ? escapeHTML(formatDate(t.deadline)) : "—"}</div>
            </div>
            <div class="task-controls">
              <div class="tag">${statusLabel(t.status)}</div>
              <button class="btn" onclick="changeTaskStatus('${proj.id}','${t.id}')">Next</button>
              <button class="btn" onclick="openEditTask('${proj.id}','${t.id}')">Edit</button>
              <button class="btn" onclick="deleteTask('${proj.id}','${t.id}')">Remove</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    projectsList.appendChild(card);
  });
}

// Escape HTML to avoid accidental injection
function escapeHTML(s){ return String(s).replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]); }
function statusLabel(st){
  if(st==="todo") return "To Do";
  if(st==="inprogress") return "In Progress";
  if(st==="done") return "Done";
  return st;
}

// Actions
addProjectBtn.addEventListener("click", () => {
  const name = projectNameInput.value.trim();
  if(!name){ alert("Enter a project name"); return; }
  const proj = { id: uid("proj"), name, tasks: [] };
  projects.unshift(proj);
  projectNameInput.value = "";
  saveProjects();
  render();
});

function deleteProject(id){
  if(!confirm("Delete this project and all its tasks?")) return;
  projects = projects.filter(p => p.id !== id);
  saveProjects(); render();
}

function openAddTask(projectId){
  editingProjectId = projectId;
  editingTaskId = null;
  modalTitle.innerText = "Add Task";
  taskTitle.value = ""; taskAssignee.value = ""; taskDeadline.value = ""; taskStatus.value = "todo";
  taskModal.classList.remove("hidden");
}

function openEditTask(projectId, taskId){
  editingProjectId = projectId;
  editingTaskId = taskId;
  const proj = projects.find(p=>p.id===projectId);
  if(!proj) return;
  const t = proj.tasks.find(x=>x.id===taskId);
  if(!t) return;
  modalTitle.innerText = "Edit Task";
  taskTitle.value = t.title; taskAssignee.value = t.assignee || ""; taskDeadline.value = t.deadline ? t.deadline.slice(0,10) : ""; taskStatus.value = t.status || "todo";
  taskModal.classList.remove("hidden");
}

saveTaskBtn.addEventListener("click", () => {
  const title = taskTitle.value.trim();
  const assignee = taskAssignee.value.trim();
  const deadline = taskDeadline.value ? taskDeadline.value : null;
  const status = taskStatus.value;

  if(!title){ alert("Task needs a title"); return; }
  const proj = projects.find(p=>p.id===editingProjectId);
  if(!proj){ alert("Project not found"); taskModal.classList.add("hidden"); return; }

  if(editingTaskId){
    // update
    const t = proj.tasks.find(x=>x.id===editingTaskId);
    if(t){ t.title = title; t.assignee = assignee; t.deadline = deadline; t.status = status; }
  } else {
    const newTask = { id: uid("task"), title, assignee, deadline, status };
    proj.tasks.push(newTask);
  }
  saveProjects();
  taskModal.classList.add("hidden");
  render();
});

cancelTaskBtn.addEventListener("click", ()=>{ taskModal.classList.add("hidden"); });

function deleteTask(projId, taskId){
  if(!confirm("Remove this task?")) return;
  const proj = projects.find(p=>p.id===projId);
  if(!proj) return;
  proj.tasks = proj.tasks.filter(t=>t.id!==taskId);
  saveProjects(); render();
}

function changeTaskStatus(projId, taskId){
  const proj = projects.find(p=>p.id===projId);
  if(!proj) return;
  const t = proj.tasks.find(x=>x.id===taskId);
  if(!t) return;
  if(t.status==="todo") t.status = "inprogress";
  else if(t.status==="inprogress") t.status = "done";
  else if(t.status==="done") t.status = "todo";
  saveProjects(); render();
}

// Init
render();
