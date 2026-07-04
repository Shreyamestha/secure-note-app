// auto login
if(localStorage.getItem("user_id") && location.pathname.includes("login")){
  window.location="dashboard.html";
}

// register
function register(){
  fetch("http://localhost:5000/register",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      username: username.value,
      password: password.value,
      lock_pin: lock_pin.value
    })
  })
  .then(res => res.text())
  .then(msg => {
    alert(msg);
    window.location = "login.html";  // ✅ redirect here
  });
}

// login
function login(){
  fetch("http://localhost:5000/login",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      username: username.value,
      password: password.value
    })
  })
  .then(res=>res.json())
  .then(data=>{
    localStorage.setItem("user_id", data.id);
    localStorage.setItem("lock_pin", data.lock_pin);
    window.location="dashboard.html";
  });
}

// unlock
function unlock(){
  if(lockPass.value === localStorage.getItem("lock_pin")){
    lockScreen.style.display="none";
    mainApp.style.display="block";
    loadNotes();
  } else alert("Wrong PIN");
}

// save
function saveNote(){
  fetch("http://localhost:5000/add-note",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      user_id: localStorage.getItem("user_id"),
      note: note.value
    })
  })
  .then(res => res.text())
  .then(msg => {
    alert("✅ " + msg);   // 👈 shows confirmation
    note.value = "";      // clear input
    loadNotes();          // refresh list
  })
  .catch(err => {
    alert("❌ Error saving note");
    console.log(err);
  });
}

// load
function loadNotes(){
  fetch(`http://localhost:5000/notes/${localStorage.getItem("user_id")}`)
  .then(res=>res.json())
  .then(data=>{
    list.innerHTML="";
    data.forEach(n=>{
      list.innerHTML+=`<li>${n.content}</li>`;
    });
  });
}

// logout
function logout(){
  localStorage.clear();
  window.location="login.html";
}

// nav
function goRegister(){
  window.location="register.html";
}