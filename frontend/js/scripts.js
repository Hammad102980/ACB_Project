// ================= Firebase Auth & Firestore =================

// Login function
function login() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  auth.signInWithEmailAndPassword(email, password)
    .then(async (userCredential) => {
      const user = userCredential.user;
      const doc = await db.collection('users').doc(user.uid).get();
      if (!doc.exists) {
        alert("No user data found. Please signup first.");
        return;
      }
      const role = doc.data().role;
      if (role === "student") window.location.href = "student/internships.html";
      else if (role === "faculty") window.location.href = "faculty/internships.html";
      else alert("Unknown role");
    })
    .catch(err => alert(err.message));
}

function logout() {
  auth.signOut().then(() => {
    alert("Logged out successfully");
    window.location.href = "index.html";
  });
}

// Signup function
function signup() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  auth.createUserWithEmailAndPassword(email, password)
    .then(async (userCredential) => {
      const user = userCredential.user;
      await db.collection('users').doc(user.uid).set({
        email: email,
        role: "student",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      alert("Signup successful! You can now login.");
    })
    .catch(err => alert(err.message));
}

// Auto redirect based on role
auth.onAuthStateChanged(async (user) => {
  if (user) {
    const doc = await db.collection('users').doc(user.uid).get();
    if (doc.exists) {
      const role = doc.data().role;
      if (role === "student" && !window.location.pathname.includes("student")) {
        window.location.href = "student/internships.html";
      } else if (role === "faculty" && !window.location.pathname.includes("faculty")) {
        window.location.href = "faculty/internships.html";
      }
    }
  }
});

// ================= Faculty Side =================
const placementsForm = document.getElementById("placementsForm");
if (placementsForm) {
  placementsForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const company = document.getElementById("company").value;
    const role = document.getElementById("role").value;
    const location = document.getElementById("location").value;
    const deadline = document.getElementById("deadline").value;
    const officialApplyLink = document.getElementById("officialApplyLink").value;

    const faculty = auth.currentUser;
    if (!faculty) {
      alert("Please login first.");
      return;
    }

    try {
      await db.collection("opportunities").add({
        type: "placement",   // key field
        company,
        role,
        location,
        deadline,
        officialApplyLink,
        facultyId: faculty.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      alert("Placement added successfully!");
      placementsForm.reset();
    } catch (error) {
      console.error("Error adding placement: ", error);
      alert("Failed to add placement. Check console for details.");
    }
  });
}

// ================= Student Side =================

// Sample internships (static)
const sampleInternships = [
  {
    company: "Google",
    role: "Software Engineer Intern",
    location: "Bangalore, India",
    deadline: "2025-11-01",
    officialApplyLink: "https://careers.google.com/jobs/results/",
    description: "Work on scalable apps at Google.",
    skills: ["Java", "Python", "JavaScript"]
  },
  {
    company: "Microsoft",
    role: "Backend Intern",
    location: "Hyderabad, India",
    deadline: "2025-11-05",
    officialApplyLink: "https://careers.microsoft.com/",
    description: "Assist with Azure backend.",
    skills: ["C#", ".NET", "SQL"]
  }
];

// Render function
function renderInternships(list) {
  const container = document.getElementById("placementsList");
  if (!container) return;

  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = "<li>No internships/placements available yet.</li>";
    return;
  }

  list.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${item.company}</strong> – ${item.role} <br>
      Location: ${item.location} <br>
      Deadline: ${item.deadline} <br>
      <a href="${item.officialApplyLink}" target="_blank">Apply Now</a>
      <hr>
    `;
    container.appendChild(li);
  });
}

// Real-time Firestore listener for opportunities
const placementsList = document.getElementById("placementsList");
if (placementsList) {
  db.collection("opportunities")
    .where("type", "==", "placement")
    .orderBy("createdAt", "desc")
    .onSnapshot(snapshot => {
      const facultyPlacements = [];
      snapshot.forEach(doc => {
        facultyPlacements.push(doc.data());
      });

      // Merge sample + faculty
      const allPlacements = [...sampleInternships, ...facultyPlacements];
      renderInternships(allPlacements);
    }, error => {
      console.error("Error fetching placements:", error);
    });
}
