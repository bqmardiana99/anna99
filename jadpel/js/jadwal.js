// ===== HARI =====
const normalDays = ["Senin","Selasa","Rabu","Kamis","Sabtu"];

// ===== JAM =====
const timesNormal = [
"08.00-08.45",
"08.45-09.30",
"09.30-09.50",
"09.50-10.35",
"10.35-11.20",
"11.20-11.55",
"11.55-12.40",
"12.40-13.35"
];

const timesFriday = [
"08.00-08.45",
"08.45-09.30",
"09.30-09.45",
"09.45-10.30",
"10.30-11.15"
];

const classes = ["X","XI","XII"];

// ===== MAPEL =====
const subjects = {
"A":"SKI","B":"Aqidah Akhlaq","C":"Fiqih","D":"Sejarah",
"E":"Bahasa Indonesia","F":"Fisika","G":"Matematika",
"H":"Kimia","I":"B. Inggris","J":"Biologi",
"K":"Ekonomi","L":"PKn","M":"Komputer","N":"Quran Hadist",
"O":"B. Arab","P":"Prakarya","Q":"Mulok",
"R":"MTK","S":"Penjaskes","T":"Ekskul"
};

// ===== GURU =====
const teachers = {
1:"H. Taufik Rahman, MA",
2:"Saemil, SE.Sy",
3:"Farid Ardliansyah, SH",
4:"Tio Pitaria, S.Pd",
5:"Miftahul Aini, S.Pd",
6:"Ustadz Sahlan, S.Sos",
7:"B. Mardiana Utama Dewi, S.Pd",
8:"Santi Hidayati, S.Pd",
9:"Sanusi, S.Pd",
10:"Faizah, S.Si",
11:"Ernawati, S.Pd.I",
12:"Sri Warlanti, S.Pd",
13:"Ismawati, S.Pd",
14:"Sopian, S.Pd",
15:"Suhaimi, M.Pd",
16:"Aulia Azka"
};

// ===== PIN LOGIN =====
const teacherPIN = {
1:"111",2:"222",3:"333",4:"444",5:"555",6:"666",7:"777",8:"888",
9:"999",10:"101",11:"102",12:"103",13:"104",14:"105",15:"106",16:"107"
};

let data = {};
let currentUser = "";

// ===== LOGIN =====
function login() {
    let inputUser = document.getElementById("user").value.trim();
    let inputPIN = document.getElementById("pin").value.trim();

    if (!inputUser || !inputPIN) return alert("Isi data login");

    let teacherId = null;

    if (!isNaN(inputUser)) {
        teacherId = parseInt(inputUser);
    } else {
        for (let id in teachers) {
            if (teachers[id].toLowerCase() === inputUser.toLowerCase()) {
                teacherId = parseInt(id);
                break;
            }
        }
    }

    if (!teacherId || !teacherPIN[teacherId]) return alert("Guru tidak ditemukan");
    if (teacherPIN[teacherId] !== inputPIN) return alert("PIN salah");

    currentUser = "guru_" + teacherId;
    localStorage.setItem("active_user", currentUser);

    document.getElementById("loginBox").style.display="none";
    document.getElementById("app").style.display="block";

    showUserInfo();

    loadData();
    createTables();
    renderAllData();
}

// ===== AUTO LOGIN =====
window.onload = function(){
    let savedUser = localStorage.getItem("active_user");

    if(savedUser){
        currentUser = savedUser;

        document.getElementById("loginBox").style.display="none";
        document.getElementById("app").style.display="block";

        showUserInfo(); // ✅ TAMBAHAN

        loadData();
        createTables();
        renderAllData();
    }
};

// ===== STORAGE =====
function saveData() {
    localStorage.setItem("jadwal_"+currentUser, JSON.stringify(data));
}

function loadData() {
    let saved = localStorage.getItem("jadwal_"+currentUser);
    if (saved) data = JSON.parse(saved);
}

// ===== LEGEND =====
function generateLegend(){
    let html = `<div class="legend">`;

    html += `<div><b>Kode Mapel</b><br>`;
    for(let k in subjects){
        html += `${k} = ${subjects[k]}<br>`;
    }
    html += `</div>`;

    html += `<div><b>Kode Guru</b><br>`;
    for(let t in teachers){
        html += `${t} = ${teachers[t]}<br>`;
    }
    html += `</div></div>`;

    return html;
}

// ===== BUAT TABEL =====
function createTables() {
    let html = generateLegend(); // <-- TAMBAHAN DI SINI

    classes.forEach(cls => {

        html += `<h3>Kelas ${cls} (Senin–Kamis & Sabtu)</h3><table>`;
        html += `<tr><th>Jam</th><th>Waktu</th>`;
        normalDays.forEach(d=>html+=`<th>${d}</th>`);
        html += "</tr>";

        let jamKe = 1;

        for (let t=0; t<timesNormal.length; t++) {

            if (t === 2) {
                html += `<tr class="break"><td colspan="7">ISTIRAHAT</td></tr>`;
                continue;
            }

            html += `<tr><td>${jamKe++}</td><td class="time">${timesNormal[t]}</td>`;

            normalDays.forEach(day => {
                let key = `${cls}-${day}-${t}`;
                if (!data[key]) data[key] = {};

                html += `<td class="cell" data-key="${key}" onclick="editCell(this,'${key}')">-</td>`;
            });

            html += `</tr>`;
        }

        html += `</table>`;

        html += `<h3>Kelas ${cls} (Jumat)</h3><table>`;
        html += `<tr><th>Jam</th><th>Waktu</th><th>Jumat</th></tr>`;

        let jamJumat = 1;

        for (let t=0; t<timesFriday.length; t++) {

            if (t === 2) {
                html += `<tr class="break"><td colspan="3">ISTIRAHAT</td></tr>`;
                continue;
            }

            let key = `${cls}-Jumat-${t}`;
            if (!data[key]) data[key] = {};

            html += `<tr>
                <td>${jamJumat++}</td>
                <td class="time">${timesFriday[t]}</td>
                <td class="cell" data-key="${key}" onclick="editCell(this,'${key}')">-</td>
            </tr>`;
        }

        html += `</table>`;
    });

    document.getElementById("tables").innerHTML = html;
}

// ===== RENDER =====
function renderAllData(){
    for(let key in data){
        if(!data[key].raw) continue;

        let cell = document.querySelector(`.cell[data-key="${key}"]`);
        if(!cell) continue;

        let match = data[key].raw.match(/^(\d{1,2})([A-Z])$/);
        if(!match) continue;

        let t = teachers[parseInt(match[1])];
        let s = subjects[match[2]];

        if(t && s){
            cell.innerHTML = `${s}<br><small>${t}</small>`;
        }
    }

    validate();
}

// ===== EDIT =====
function editCell(td,key){
    td.innerHTML = `<input type="text"
        placeholder="7A"
        style="text-transform:uppercase"
        onkeydown="if(event.key==='Enter'){this.blur()}"
        onblur="saveCell(this,'${key}')">`;

    td.querySelector("input").focus();
}

// ===== SIMPAN =====
function saveCell(input,key){
    let val = input.value.toUpperCase().trim();
    let td = input.parentElement;

    td.classList.remove("error");

    if(!val){
        td.innerHTML = "-";
        return;
    }

    let match = val.match(/^(\d{1,2})([A-Z])$/);

    if(!match){
        td.classList.add("error");
        td.textContent = val;
        return;
    }

    let t = teachers[parseInt(match[1])];
    let s = subjects[match[2]];

    if(!t || !s){
        td.classList.add("error");
        td.textContent = val;
        return;
    }

    data[key] = {raw:val, teacher:t};

    td.innerHTML = `${s}<br><small>${t}</small>`;

    saveData();
    validate();
}

// ===== VALIDASI =====
function validate(){
    document.querySelectorAll(".cell").forEach(td=>td.classList.remove("conflict"));

    let map={};

    for(let k in data){
        let teacher=data[k].teacher;
        if(!teacher) continue;

        let slot=k.split("-").slice(1).join("-");
        if(!map[slot]) map[slot]=[];

        map[slot].push({k,teacher});
    }

    for(let slot in map){
        let used={};
        map[slot].forEach(i=>{
            if(used[i.teacher]){
                mark(i.k);
                mark(used[i.teacher]);
            } else {
                used[i.teacher]=i.k;
            }
        });
    }
}

function mark(key){
    let cell = document.querySelector(`.cell[data-key="${key}"]`);
    if(cell){
        cell.classList.add("conflict");
    }
}

// ===== EXPORT =====
function exportPDF(){
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let rows = [];

    for(let k in data){
        if(!data[k].raw) continue;

        let [cls, day, time] = k.split("-");
        let match = data[k].raw.match(/^(\d{1,2})([A-Z])$/);

        if(!match) continue;

        let teacher = teachers[parseInt(match[1])] || "";
        let subject = subjects[match[2]] || "";

        rows.push([
            cls,
            day,
            parseInt(time)+1,
            subject,
            teacher
        ]);
    }

    doc.text("Jadwal Sekolah", 14, 10);

    doc.autoTable({
        startY: 15,
        head: [["Kelas","Hari","Jam","Mapel","Guru"]],
        body: rows,
        styles: { fontSize: 8 }
    });

    doc.save("jadwal.pdf");
}

// ===== RESET =====
function resetData(){
    if(confirm("Reset semua data?")){
        localStorage.removeItem("jadwal_"+currentUser);
        location.reload();
    }
}

function logout(){
    if(confirm("Yakin ingin logout?")){
        localStorage.removeItem("active_user");
        location.reload();
    }
}
function showUserInfo(){
    if(!currentUser) return;

    let id = currentUser.replace("guru_","");
    let nama = teachers[id] || "Tidak dikenal";

    document.getElementById("userName").innerText = nama;
    document.getElementById("userId").innerText = "ID Guru: " + id;
}
// ===== DISABLE RIGHT CLICK =====
document.addEventListener("contextmenu", function(e){
    e.preventDefault();
});

// ===== DISABLE SHORTCUT DEVTOOLS =====
document.addEventListener("keydown", function(e){

    // F12
    if (e.key === "F12") {
        e.preventDefault();
    }

    // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C
    if (e.ctrlKey && e.shiftKey && ["I","J","C"].includes(e.key)) {
        e.preventDefault();
    }

    // Ctrl+U (view source)
    if (e.ctrlKey && e.key === "u") {
        e.preventDefault();
    }
});

// ===== DETEKSI DEVTOOLS (BASIC) =====
(function () {
    let threshold = 160;

    setInterval(function () {
        if (
            window.outerWidth - window.innerWidth > threshold ||
            window.outerHeight - window.innerHeight > threshold
        ) {
            document.body.innerHTML = "<h1 style='text-align:center;margin-top:20%'>Akses dibatasi</h1>";
        }
    }, 1000);
})();