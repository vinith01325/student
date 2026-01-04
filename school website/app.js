/***********************
 * GLOBAL DATA
 ***********
 ************/
if (!localStorage.role) {
  location = "login.html";
}

const classes = {
  1: ["1.   Aarav","2.   Ananya","3.   Dev","4.   Diya","5.   Ishaan","6.   Kavya","7.   Rahul","8.   Riya","9.   Yash","10.   Zara"],
  2: ["1.Aditi","2.Isha","3. Kunal","4.Manish", "5.Neha", "6.Pooja", "7.Rohit", "8.Saurabh", "9.Sneha", "10.Vikas"],
  3: ["1.Aditya","2.Bhargav","3.Deeksha","4.Devik","5.Manu","6.Naveen","7.Rakesh","8.Rakul","9.vidi","10.Yash"],
  4: ["1.Anvitha","2.Bhavith","3.Gagan","4.Jaggu","5.Laksh","6.Meena","7.Tanisha","8.Varun","9.Vikas","10.Viksha"],
  5: ["1.Avenash","2.Diya","3.Karthik","4.Meera","5.Om","6.Rohan","7.Suresh","8.Tanish","9.Usha","10.Visha"],
  6: ["1.Anvith","2.Bhavith","3.Guru","4.kishan","5.Nikil","6.prashanth","7.Roshan","8.Saurabh","9.Suvid","10.Tarun"],
  7: ["1.Ananya","2.Bhuvan","3.Deva","4.Hari","5.Jack","6.Kumar","7.Priya","8.Rohan","9.Sneha","10.Tanish"],
  8: ["1.Adarsh","2.Chandra","3.Harsh","4.Harish","5.Haritha","6.Ishan","7.Nikil","8.Vidut","9.Ujjwal","10.Zayan"],
  9: ["1.Aditi","2.Bharat","3.Dev","4.Nikhil","5.Uday","6.Varun","7.Vijay","8.Zara","9.Zeeshan","10.Zoya"],
  10:["1.Ayaan","2.Bharat","3.Charu","4.Diya","5.Gauri","6.Harsh","7.Ishaan","8.Jay","9.Kavya","10.Vidya"],
};

const subjects = ["Maths", "Science", "Social", "English", "Kannada"];
const exams = ["Unit 1", "Unit 2", "Sem 1", "Unit 3", "Unit 4", "Final"];

let attendanceData = JSON.parse(localStorage.getItem("attendance") || "{}");
let marksData = JSON.parse(localStorage.getItem("marks") || "{}");
let assignments = JSON.parse(localStorage.getItem("tasks") || "{}");

let role = localStorage.role;
let currentClass = "1";

/***********************
 * INIT
 ***********************/
function init() {
  // Safety: redirect if not logged in
  if (!localStorage.role) {
    location = "login.html";
    return;
  }

  role = localStorage.role;

  document.getElementById("welcome").innerText =
    role === "teacher" ? "Teacher Dashboard" : "Student Dashboard";

  // Hide teacher-only elements
  document.querySelectorAll("[data-teacher]").forEach((el) => {
    if (role !== "teacher") el.style.display = "none";
  });
  document.querySelectorAll("[data-student]").forEach((el) => {
    if (role !== "student") el.style.display = "none";
  });

  // 🔥 ORDER MATTERS
  loadClassSelector(); // 1️⃣ fill classes
  loadMonthSelector();
  loadAssignmentClasses();
  loadAssignments();
  loadExamSelector();
  loadMarksClasses();
  renderMarks(); // 2️⃣ fill months

  // Set defaults
  currentClass = document.getElementById("classSelect").value;
  document.getElementById("monthSelect").value = new Date().getMonth() + 1;

  // 3️⃣ render attendance AFTER selectors exist
  renderAttendance();

  openTab(role === "teacher" ? "home" : "report");

  if (role === "student") {
    showStudentAttendancePercentage();
    showStudentMarks();
  }

  // Hide Home section for students
  if (localStorage.role === "student") {
    const homeTab = document.getElementById("home");
    if (homeTab) homeTab.style.display = "none";

    // hide Home button in sidebar
    document
      .querySelectorAll("[onclick=\"openTab('home')\"]")
      .forEach((btn) => (btn.style.display = "none"));
  }

  if (localStorage.role === "student") {
    const examSelect = document.getElementById("examSelect");
    if (examSelect) {
      // Default to first exam
      examSelect.value = "Unit 1";
      // Optional: disable changing exam if you want
      // examSelect.disabled = true;
    }
  }

  function loadExamSelector() {
    const examSelect = document.getElementById("examSelect");
    if (!examSelect) return;

    examSelect.innerHTML = "";
    exams.forEach((ex) => {
      const opt = document.createElement("option");
      opt.value = ex;
      opt.textContent = ex;
      examSelect.appendChild(opt);
    });

    // Default to first exam
    examSelect.value = exams[0];

    // Disable if student cannot change
    if (localStorage.role === "student") {
      examSelect.disabled = false; // keep true if you want them to select
    }
  }
}

/***********************
 * CLASS & MONTH
 ***********************/
function loadClassSelector() {
  const classSelect = document.getElementById("classSelect");
  classSelect.innerHTML = "";

  Object.keys(classes).forEach((cls) => {
    let opt = document.createElement("option");
    opt.value = cls;
    opt.textContent = "Class " + cls;
    classSelect.appendChild(opt);
  });

  if (role === "student") {
    classSelect.value = localStorage.class;
    classSelect.disabled = true;
  }
}

function loadMonthSelector() {
  const monthSelect = document.getElementById("monthSelect");
  monthSelect.innerHTML = "";

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  months.forEach((m, i) => {
    const opt = document.createElement("option");
    opt.value = i + 1;
    opt.textContent = m;
    monthSelect.appendChild(opt);
  });
}

/***********************
 * ATTENDANCE
 ***********************/
function daysInMonth(month) {
  const year = new Date().getFullYear();
  return new Date(year, month, 0).getDate(); // month = 1-12
}

function renderAttendance() {
  const cls = document.getElementById("classSelect").value; // current class
  const month = Number(document.getElementById("monthSelect").value);
  const days = daysInMonth(month);
  const table = document.getElementById("attendanceTable");

  // 1️⃣ Clear old table
  table.innerHTML = "";

  // 2️⃣ Create header row
  let header = "<tr><th>Student</th>";
  for (let d = 1; d <= days; d++) {
    header += `<th>${d}</th>`;
  }
  header += "</tr>";
  table.innerHTML = header;

  // 3️⃣ Safety check
  if (!classes[cls]) return;

  // 4️⃣ Loop through students of the selected class
  classes[cls].forEach((student) => {
    let row = "<tr>";
    row += `<td>${student}</td>`;

    for (let d = 1; d <= days; d++) {
      let value = attendanceData?.[cls]?.[month]?.[student]?.[d] || "";

      if (role === "teacher") {
        // teacher view → select dropdown
        row += `
          <td>
            <select class="${
              value === "Present"
                ? "present"
                : value === "Absent"
                ? "absent"
                : ""
            }" onchange="
              this.className = '';
              if(this.value === 'Present') this.classList.add('present');
              if(this.value === 'Absent') this.classList.add('absent');
              saveAttendance('${cls}','${student}',${month},${d},this.value);
            ">
              <option value=""></option>
              <option value="Present" ${
                value === "Present" ? "selected" : ""
              }>Present</option>
              <option value="Absent" ${
                value === "Absent" ? "selected" : ""
              }>Absent</option>
            </select>
          </td>`;
      } else {
        // student view → just text
        row += `<td class="${
          value === "Present" ? "present" : value === "Absent" ? "absent" : ""
        }">${value}</td>`;
      }
    }

    row += "</tr>";
    table.innerHTML += row;
  });
}

function saveAttendance(cls, student, month, day, value) {
  if (!attendanceData[cls]) attendanceData[cls] = {};
  if (!attendanceData[cls][month]) attendanceData[cls][month] = {};
  if (!attendanceData[cls][month][student])
    attendanceData[cls][month][student] = {};

  attendanceData[cls][month][student][day] = value;
}

/***********************
 * MARKS
 ***********************/
function renderMarks() {
  const cls =
    localStorage.role === "student"
      ? localStorage.class
      : document.getElementById("marksClassSelect").value;

  const examSelect = document.getElementById("examSelect");
  const exam = examSelect ? examSelect.value : exams[0];

  const table = document.getElementById("marksTable");
  table.innerHTML = "";

  if (!cls || !classes[cls]) return;

  // HEADER
  let header = "<tr><th>Student</th>";
  subjects.forEach((sub) => (header += `<th>${sub}</th>`));
  header += "<th>Total</th></tr>";
  table.innerHTML = header;

  // ROWS
  classes[cls].forEach((student) => {
    let row = `<tr><td>${student}</td>`;
    let total = 0;

    subjects.forEach((sub) => {
      let value = marksData?.[cls]?.[student]?.[sub]?.[exam] || 0;
      total += Number(value) || 0;

      if (localStorage.role === "teacher") {
        row += `<td>
          <input type="number" value="${value}" style="width:60px"
            oninput="saveMark('${cls}','${student}','${sub}','${exam}',this.value)">
        </td>`;
      } else {
        row += `<td>${value}</td>`; // Student can only view
      }
    });

    row += `<td>${total}</td></tr>`;
    table.innerHTML += row;
  });
}

function saveMark(cls, student, subject, exam, value) {
  if (!marksData[cls]) marksData[cls] = {};
  if (!marksData[cls][student]) marksData[cls][student] = {};
  if (!marksData[cls][student][subject]) marksData[cls][student][subject] = {};

  marksData[cls][student][subject][exam] = Number(value);
  localStorage.setItem("marks", JSON.stringify(marksData));
}

function loadMarksClasses() {
  const select = document.getElementById("marksClassSelect");
  if (!select) return;

  select.innerHTML = "";
  Object.keys(classes).forEach((cls) => {
    let opt = document.createElement("option");
    opt.value = cls;
    opt.textContent = "Class " + cls;
    select.appendChild(opt);
  });

  if (localStorage.role === "student") {
    select.value = localStorage.class;
    select.disabled = true;
  }
}

// Sync with attendance class
select.value = currentClass;

// Student cannot change class
if (localStorage.role === "student") {
  select.value = localStorage.class;
  select.disabled = true;
}

/***********************
 * STUDENT VIEW
 ***********************/
function showStudentAttendancePercentage() {
  const cls = localStorage.class;
  const student = localStorage.student;

  let present = 0;
  let total = 0;

  Object.values(attendanceData[cls] || {}).forEach((month) => {
    Object.values(month[student] || {}).forEach((v) => {
      total++;
      if (v === "Present") present++;
    });
  });

  attPercent.innerText =
    total === 0 ? "0%" : Math.round((present / total) * 100) + "%";
}

function showStudentMarks() {
  const cls = localStorage.class;
  const student = localStorage.student;

  let total = 0;

  subjects.forEach((s) => {
    let v = marksData?.[cls]?.[student]?.[s] || 0;
    document.getElementById("m_" + s.toLowerCase()).innerText = v;
    total += Number(v);
  });

  m_total.innerText = total;
}

/***********************
 * ASSIGNMENTS
 ***********************/
function addTask() {
  const cls = assignmentClass.value;
  const task = taskInput.value.trim();

  if (!task) return;

  if (!assignments[cls]) assignments[cls] = [];
  assignments[cls].push(task);

  localStorage.setItem("tasks", JSON.stringify(assignments));
  taskInput.value = "";
  loadAssignments();
}

function loadAssignments() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  const cls =
    role === "student"
      ? localStorage.class
      : document.getElementById("assignmentClass").value;

  if (!assignments[cls]) assignments[cls] = [];

  assignments[cls].forEach((task) => {
    const li = document.createElement("li");
    li.innerText = task;
    taskList.appendChild(li);
  });
}

function loadAssignmentClasses() {
  const assignmentClass = document.getElementById("assignmentClass");
  assignmentClass.innerHTML = "";

  Object.keys(classes).forEach((cls) => {
    let opt = document.createElement("option");
    opt.value = cls;
    opt.textContent = "Class " + cls;
    assignmentClass.appendChild(opt);
  });

  if (role === "student") {
    assignmentClass.value = localStorage.class; // student sees only their class
    assignmentClass.disabled = true;
  }
}

/***********************
 * HOME DASHBOARD
 ***********************/
function renderHome() {
  homeTable.innerHTML = "";

  Object.keys(classes).forEach((cls) => {
    let total = classes[cls].length;
    let present = 0,
      absent = 0;

    Object.values(attendanceData[cls] || {}).forEach((month) => {
      Object.values(month).forEach((student) => {
        let values = Object.values(student);
        if (values.includes("Present")) present++;
        if (values.includes("Absent")) absent++;
      });
    });

    let row = homeTable.insertRow();
    row.innerHTML = `<td>Class ${cls}</td><td>${total}</td><td>${present}</td><td>${absent}</td>`;
  });
}

/***********************
 * UPDATE & LOGOUT
 ***********************/
function saveAllData() {
  localStorage.setItem("attendance", JSON.stringify(attendanceData));
  localStorage.setItem("marks", JSON.stringify(marksData));
  alert("✅ Updated successfully");
}

function openTab(id) {
  document.querySelectorAll(".tab").forEach((t) => (t.style.display = "none"));
  document.getElementById(id).style.display = "block";
  if (id === "home") renderHome();
}

function logout() {
  localStorage.clear();
  location = "login.html";
}

function onClassChange() {
  currentClass = document.getElementById("classSelect").value;
  renderAttendance(); // 🔥 force refresh
}

window.onload = init;