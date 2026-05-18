function toggleChatbot(open){
  document.getElementById("chatbotPanel").style.display = open ? "block" : "none";
  document.getElementById("chatbotBtn").style.display = open ? "none" : "block";
}

function setBotPrompt(text){
  document.getElementById("chatbotInput").value = text;
}

function askCarBot(event){
  event.preventDefault();

  const q = document.getElementById("chatbotInput").value.toLowerCase();
  const number = q.match(/[0-9]{3,6}/);
  const maxBudget = number ? Number(number[0]) : null;
  const seatMatch = q.match(/([2-9])\s*(seater|seat|seats)/);
  const seatNeed = seatMatch ? Number(seatMatch[1]) : null;

  const wantsNoLuxury = q.includes("no luxury") || q.includes("normal") || q.includes("budget");
  const wantsUltra = !wantsNoLuxury && (q.includes("ultra") || q.includes("rolls") || q.includes("porsche") || q.includes("lamborghini") || q.includes("ferrari"));
  const wantsLuxury = !wantsNoLuxury && !wantsUltra && (q.includes("luxury") || q.includes("wedding") || q.includes("bmw") || q.includes("benz") || q.includes("audi"));
  const wantsFamily = q.includes("family") || q.includes("7 seater") || q.includes("innova");
  const wantsSUV = q.includes("suv") || q.includes("fortuner") || q.includes("thar");
  const wantsPetrol = q.includes("petrol");
  const wantsDiesel = q.includes("diesel");
  const wantsAuto = q.includes("automatic");

  const matches = cars.filter(car => {
    const [name, cat, price, seats, fuel, gear, brand] = car;
    const priceNumber = parsePrice(price);
    const text = (name + " " + cat + " " + fuel + " " + gear + " " + brand).toLowerCase();

    return (!maxBudget || priceNumber <= maxBudget)
      && (!seatNeed || Number(seats) === seatNeed)
      && (!wantsNoLuxury || ["Budget Cars","Family Cars","SUV Cars"].includes(cat))
      && (!wantsUltra || cat === "Ultra Luxury Cars")
      && (!wantsLuxury || ["Luxury Cars","Ultra Luxury Cars"].includes(cat))
      && (!wantsFamily || cat === "Family Cars" || Number(seats) >= 7)
      && (!wantsSUV || cat === "SUV Cars" || text.includes("suv") || text.includes("thar") || text.includes("fortuner"))
      && (!wantsPetrol || fuel === "Petrol")
      && (!wantsDiesel || fuel === "Diesel")
      && (!wantsAuto || gear === "Automatic")
      && (q.length < 3 || text.includes(q) || maxBudget || seatNeed || wantsNoLuxury || wantsUltra || wantsLuxury || wantsFamily || wantsSUV || wantsPetrol || wantsDiesel || wantsAuto);
  }).sort((a,b) => {
    const pa = parsePrice(a[2]), pb = parsePrice(b[2]);
    if(wantsLuxury || wantsUltra) return pb - pa;
    return pa - pb;
  });

  const box = document.getElementById("chatbotResult");

  if(!matches.length){
    box.innerHTML = "No exact car found. Try: <b>budget car under 3000</b>, <b>7 seater family car</b>, or <b>luxury wedding car</b>.";
    return;
  }

  box.innerHTML = `<b>${matches.length} cars found.</b><br>` + matches.slice(0,5).map(car => {
    const [name, cat, price, seats, fuel, gear] = car;
    const wa = "https://wa.me/918606151919?text=" + encodeURIComponent("Hi, I want to book " + name + " (" + price + "/day).");
    return `<div style="margin-top:10px;padding-top:10px;border-top:1px solid #bbf7d0">
      <b>${name}</b><br>${cat} • ${price}/day • ${seats} seats • ${fuel} • ${gear}<br>
      <a href="${wa}" target="_blank" style="color:#059669;font-weight:950">Book on WhatsApp</a>
    </div>`;
  }).join("");
}


function getUsers(){
  return JSON.parse(localStorage.getItem("akrUsers") || "[]");
}

function saveUsers(users){
  localStorage.setItem("akrUsers", JSON.stringify(users));
}

function getCurrentUser(){
  return JSON.parse(localStorage.getItem("akrCurrentUser") || "null");
}

function setAuthMsg(id, type, text){
  const box = document.getElementById(id);
  box.className = "auth-msg " + type;
  box.textContent = text;
}

function openAuthModal(){
  document.getElementById("authModal").style.display = "flex";
}

function closeAuthModal(){
  document.getElementById("authModal").style.display = "none";
}

function switchAuth(type){
  document.getElementById("loginForm").classList.toggle("active", type === "login");
  document.getElementById("registerForm").classList.toggle("active", type === "register");
  document.getElementById("loginTab").classList.toggle("active", type === "login");
  document.getElementById("registerTab").classList.toggle("active", type === "register");
}

function registerUser(event){
  event.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim().toLowerCase();
  const phone = document.getElementById("registerPhone").value.trim();
  const password = document.getElementById("registerPassword").value;

  const users = getUsers();

  if(users.some(user => user.email === email)){
    setAuthMsg("registerMsg", "err", "This email is already registered. Please login.");
    return;
  }

  users.push({name, email, phone, password});
  saveUsers(users);

  setAuthMsg("registerMsg", "ok", "Account created successfully. You can login now.");
  document.getElementById("registerForm").reset();
  setTimeout(() => switchAuth("login"), 700);
}

function loginUser(event){
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const user = getUsers().find(item => item.email === email && item.password === password);

  if(!user){
    setAuthMsg("loginMsg", "err", "Invalid email or password.");
    return;
  }

  localStorage.setItem("akrCurrentUser", JSON.stringify({name:user.name,email:user.email,phone:user.phone}));
  setAuthMsg("loginMsg", "ok", "Login successful.");
  document.getElementById("loginForm").reset();
  updateAuthUI();
  setTimeout(closeAuthModal, 500);
}

function logoutUser(){
  localStorage.removeItem("akrCurrentUser");
  updateAuthUI();
}

function updateAuthUI(){
  const user = getCurrentUser();
  const loginBtn = document.getElementById("loginBtn");
  const userPill = document.getElementById("userPill");
  const logoutBtn = document.getElementById("logoutBtn");

  if(user){
    loginBtn.style.display = "none";
    userPill.style.display = "inline-block";
    logoutBtn.style.display = "inline-block";
    userPill.textContent = "Hi, " + user.name;
  }else{
    loginBtn.style.display = "inline-block";
    userPill.style.display = "none";
    logoutBtn.style.display = "none";
    userPill.textContent = "";
  }
}

window.addEventListener("click", function(event){
  const modal = document.getElementById("authModal");
  if(event.target === modal) closeAuthModal();
});


const cars = [["Maruti Alto K10", "Budget Cars", "₹1,200", 5, "Petrol", "Automatic", "Maruti"], ["Maruti S-Presso", "Budget Cars", "₹1,350", 5, "Petrol", "Manual", "Maruti"], ["Maruti Celerio", "Budget Cars", "₹1,500", 5, "Petrol", "Manual", "Maruti"], ["Maruti WagonR", "Budget Cars", "₹1,650", 5, "Petrol", "Automatic", "Maruti"], ["Maruti Swift", "Budget Cars", "₹1,800", 5, "Petrol", "Manual", "Maruti"], ["Maruti Dzire", "Budget Cars", "₹1,950", 5, "Petrol", "Manual", "Maruti"], ["Maruti Baleno", "Budget Cars", "₹2,100", 5, "Petrol", "Automatic", "Maruti"], ["Maruti Fronx", "Budget Cars", "₹2,250", 5, "Petrol", "Manual", "Maruti"], ["Maruti Brezza", "Budget Cars", "₹2,400", 5, "Petrol", "Manual", "Maruti"], ["Maruti Ignis", "Budget Cars", "₹2,550", 5, "Petrol", "Automatic", "Maruti"], ["Hyundai Grand i10 Nios", "Budget Cars", "₹2,700", 5, "Petrol", "Manual", "Hyundai"], ["Hyundai Aura", "Budget Cars", "₹2,850", 5, "Petrol", "Manual", "Hyundai"], ["Hyundai i20", "Budget Cars", "₹3,000", 5, "Petrol", "Automatic", "Hyundai"], ["Hyundai Exter", "Budget Cars", "₹3,150", 5, "Petrol", "Manual", "Hyundai"], ["Hyundai Venue", "Budget Cars", "₹3,300", 5, "Petrol", "Manual", "Hyundai"], ["Hyundai Verna", "Budget Cars", "₹3,450", 5, "Petrol", "Automatic", "Hyundai"], ["Kia Sonet", "Budget Cars", "₹3,600", 5, "Petrol", "Manual", "Kia"], ["Kia Seltos", "Budget Cars", "₹3,750", 5, "Petrol", "Manual", "Kia"], ["Tata Tiago", "Budget Cars", "₹1,200", 5, "Petrol", "Automatic", "Tata"], ["Tata Tigor", "Budget Cars", "₹1,350", 5, "Petrol", "Manual", "Tata"], ["Tata Altroz", "Budget Cars", "₹1,500", 5, "Petrol", "Manual", "Tata"], ["Tata Punch", "Budget Cars", "₹1,650", 5, "Petrol", "Automatic", "Tata"], ["Tata Nexon", "Budget Cars", "₹1,800", 5, "Petrol", "Manual", "Tata"], ["Toyota Glanza", "Budget Cars", "₹1,950", 5, "Petrol", "Manual", "Toyota"], ["Toyota Urban Cruiser", "Budget Cars", "₹2,100", 5, "Petrol", "Automatic", "Toyota"], ["Honda Amaze", "Budget Cars", "₹2,250", 5, "Petrol", "Manual", "Honda"], ["Honda City", "Budget Cars", "₹2,400", 5, "Petrol", "Manual", "Honda"], ["Renault Kwid", "Budget Cars", "₹2,550", 5, "Petrol", "Automatic", "Renault"], ["Renault Kiger", "Budget Cars", "₹2,700", 5, "Petrol", "Manual", "Renault"], ["Renault Triber", "Budget Cars", "₹2,850", 7, "Petrol", "Manual", "Renault"], ["Nissan Magnite", "Budget Cars", "₹3,000", 5, "Petrol", "Automatic", "Nissan"], ["Citroen C3", "Budget Cars", "₹3,150", 5, "Petrol", "Manual", "Citroen"], ["Citroen eC3", "Budget Cars", "₹3,300", 5, "Electric", "Manual", "Citroen"], ["Volkswagen Virtus", "Budget Cars", "₹3,450", 5, "Petrol", "Automatic", "Volkswagen"], ["Volkswagen Taigun", "Budget Cars", "₹3,600", 5, "Petrol", "Manual", "Volkswagen"], ["Skoda Slavia", "Budget Cars", "₹3,750", 5, "Petrol", "Manual", "Skoda"], ["Skoda Kushaq", "Budget Cars", "₹1,200", 5, "Petrol", "Automatic", "Skoda"], ["Mahindra XUV300", "Budget Cars", "₹1,350", 5, "Petrol", "Manual", "Mahindra"], ["Mahindra Bolero Neo", "Budget Cars", "₹1,500", 7, "Petrol", "Manual", "Mahindra"], ["MG Astor", "Budget Cars", "₹1,650", 5, "Petrol", "Automatic", "MG"], ["Toyota Innova Crysta", "Family Cars", "₹3,500", 7, "Diesel", "Automatic", "Toyota"], ["Toyota Innova Hycross", "Family Cars", "₹3,750", 7, "Hybrid", "Automatic", "Toyota"], ["Toyota Fortuner", "Family Cars", "₹4,000", 7, "Diesel", "Automatic", "Toyota"], ["Toyota Vellfire", "Family Cars", "₹4,250", 7, "Hybrid", "Automatic", "Toyota"], ["Maruti Ertiga", "Family Cars", "₹4,500", 7, "Diesel", "Automatic", "Maruti"], ["Maruti XL6", "Family Cars", "₹4,750", 7, "Diesel", "Automatic", "Maruti"], ["Kia Carens", "Family Cars", "₹5,000", 7, "Diesel", "Automatic", "Kia"], ["Kia Carnival", "Family Cars", "₹5,250", 7, "Diesel", "Automatic", "Kia"], ["Hyundai Alcazar", "Family Cars", "₹5,500", 7, "Diesel", "Automatic", "Hyundai"], ["Hyundai Tucson", "Family Cars", "₹5,750", 7, "Diesel", "Automatic", "Hyundai"], ["Mahindra XUV700", "Family Cars", "₹6,000", 7, "Diesel", "Automatic", "Mahindra"], ["Mahindra Scorpio N", "Family Cars", "₹6,250", 7, "Diesel", "Automatic", "Mahindra"], ["Tata Safari", "Family Cars", "₹6,500", 7, "Diesel", "Automatic", "Tata"], ["Tata Harrier", "Family Cars", "₹6,750", 7, "Diesel", "Automatic", "Tata"], ["MG Gloster", "Family Cars", "₹7,000", 7, "Diesel", "Automatic", "MG"], ["MG Hector Plus", "Family Cars", "₹7,250", 7, "Diesel", "Automatic", "MG"], ["Jeep Compass", "Family Cars", "₹7,500", 7, "Diesel", "Automatic", "Jeep"], ["Jeep Meridian", "Family Cars", "₹7,750", 7, "Diesel", "Automatic", "Jeep"], ["Skoda Kodiaq", "Family Cars", "₹3,500", 7, "Diesel", "Automatic", "Skoda"], ["Volkswagen Tiguan", "Family Cars", "₹3,750", 7, "Diesel", "Automatic", "Volkswagen"], ["Citroen C5 Aircross", "Family Cars", "₹4,000", 7, "Diesel", "Automatic", "Citroen"], ["Toyota Rumion", "Family Cars", "₹4,250", 7, "Diesel", "Automatic", "Toyota"], ["Mahindra Marazzo", "Family Cars", "₹4,500", 7, "Diesel", "Automatic", "Mahindra"], ["Isuzu MU-X", "Family Cars", "₹4,750", 7, "Diesel", "Automatic", "Isuzu"], ["Ford Endeavour", "Family Cars", "₹5,000", 7, "Diesel", "Automatic", "Ford"], ["Mahindra Thar", "SUV Cars", "₹4,000", 5, "Diesel", "Automatic", "Mahindra"], ["Force Gurkha", "SUV Cars", "₹4,300", 5, "Diesel", "Automatic", "Force"], ["Suzuki Jimny", "SUV Cars", "₹4,600", 5, "Diesel", "Automatic", "Suzuki"], ["Toyota Hilux", "SUV Cars", "₹4,900", 5, "Diesel", "Automatic", "Toyota"], ["Isuzu V-Cross", "SUV Cars", "₹5,200", 5, "Diesel", "Automatic", "Isuzu"], ["Nissan X-Trail", "SUV Cars", "₹5,500", 5, "Diesel", "Automatic", "Nissan"], ["Mitsubishi Pajero Sport", "SUV Cars", "₹5,800", 5, "Diesel", "Automatic", "Mitsubishi"], ["Land Rover Freelander", "SUV Cars", "₹6,100", 5, "Diesel", "Automatic", "Land"], ["Jeep Wrangler", "SUV Cars", "₹6,400", 5, "Diesel", "Automatic", "Jeep"], ["Toyota Land Cruiser Prado", "SUV Cars", "₹6,700", 5, "Diesel", "Automatic", "Toyota"], ["MG ZS EV", "SUV Cars", "₹7,000", 5, "Electric", "Automatic", "MG"], ["Hyundai Kona EV", "SUV Cars", "₹7,300", 5, "Electric", "Automatic", "Hyundai"], ["Kia EV6", "SUV Cars", "₹7,600", 5, "Electric", "Automatic", "Kia"], ["BYD Atto 3", "SUV Cars", "₹7,900", 5, "Electric", "Automatic", "BYD"], ["Tata Nexon EV", "SUV Cars", "₹8,200", 5, "Electric", "Automatic", "Tata"], ["Mahindra BE 6", "SUV Cars", "₹8,500", 5, "Electric", "Automatic", "Mahindra"], ["Mahindra XEV 9e", "SUV Cars", "₹8,800", 5, "Electric", "Automatic", "Mahindra"], ["Toyota Hyryder", "SUV Cars", "₹9,100", 5, "Hybrid", "Automatic", "Toyota"], ["Maruti Grand Vitara", "SUV Cars", "₹9,400", 5, "Hybrid", "Automatic", "Maruti"], ["Honda Elevate", "SUV Cars", "₹9,700", 5, "Diesel", "Automatic", "Honda"], ["BMW 3 Series", "Luxury Cars", "₹11,000", 5, "Petrol", "Automatic", "BMW"], ["BMW 5 Series", "Luxury Cars", "₹12,000", 5, "Petrol", "Automatic", "BMW"], ["BMW 7 Series", "Luxury Cars", "₹13,000", 5, "Petrol", "Automatic", "BMW"], ["BMW X1", "Luxury Cars", "₹14,000", 5, "Petrol", "Automatic", "BMW"], ["BMW X3", "Luxury Cars", "₹15,000", 5, "Petrol", "Automatic", "BMW"], ["BMW X5", "Luxury Cars", "₹16,000", 5, "Petrol", "Automatic", "BMW"], ["BMW X6", "Luxury Cars", "₹17,000", 5, "Petrol", "Automatic", "BMW"], ["BMW X7", "Luxury Cars", "₹18,000", 7, "Petrol", "Automatic", "BMW"], ["BMW i4", "Luxury Cars", "₹19,000", 5, "Electric", "Automatic", "BMW"], ["BMW i7", "Luxury Cars", "₹20,000", 5, "Electric", "Automatic", "BMW"], ["BMW M340i", "Luxury Cars", "₹21,000", 5, "Petrol", "Automatic", "BMW"], ["Mercedes-Benz A-Class", "Luxury Cars", "₹22,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz C-Class", "Luxury Cars", "₹23,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz E-Class", "Luxury Cars", "₹24,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz S-Class", "Luxury Cars", "₹25,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz GLA", "Luxury Cars", "₹26,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz GLC", "Luxury Cars", "₹27,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz GLE", "Luxury Cars", "₹28,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz GLS", "Luxury Cars", "₹29,000", 7, "Petrol", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz EQS", "Luxury Cars", "₹30,000", 5, "Electric", "Automatic", "Mercedes-Benz"], ["Mercedes-Benz G-Class", "Luxury Cars", "₹31,000", 5, "Petrol", "Automatic", "Mercedes-Benz"], ["Audi A4", "Luxury Cars", "₹32,000", 5, "Petrol", "Automatic", "Audi"], ["Audi A6", "Luxury Cars", "₹33,000", 5, "Petrol", "Automatic", "Audi"], ["Audi A8L", "Luxury Cars", "₹34,000", 5, "Petrol", "Automatic", "Audi"], ["Audi Q3", "Luxury Cars", "₹35,000", 5, "Petrol", "Automatic", "Audi"], ["Audi Q5", "Luxury Cars", "₹11,000", 5, "Petrol", "Automatic", "Audi"], ["Audi Q7", "Luxury Cars", "₹12,000", 7, "Petrol", "Automatic", "Audi"], ["Audi Q8", "Luxury Cars", "₹13,000", 5, "Petrol", "Automatic", "Audi"], ["Audi RS7", "Luxury Cars", "₹14,000", 5, "Petrol", "Automatic", "Audi"], ["Audi e-tron GT", "Luxury Cars", "₹15,000", 5, "Electric", "Automatic", "Audi"], ["Lexus ES", "Luxury Cars", "₹16,000", 5, "Hybrid", "Automatic", "Lexus"], ["Lexus RX", "Luxury Cars", "₹17,000", 5, "Hybrid", "Automatic", "Lexus"], ["Lexus LS", "Luxury Cars", "₹18,000", 5, "Hybrid", "Automatic", "Lexus"], ["Lexus LX", "Luxury Cars", "₹19,000", 7, "Hybrid", "Automatic", "Lexus"], ["Jaguar XF", "Luxury Cars", "₹20,000", 5, "Petrol", "Automatic", "Jaguar"], ["Jaguar F-Pace", "Luxury Cars", "₹21,000", 5, "Petrol", "Automatic", "Jaguar"], ["Jaguar I-Pace", "Luxury Cars", "₹22,000", 5, "Electric", "Automatic", "Jaguar"], ["Volvo S90", "Luxury Cars", "₹23,000", 5, "Petrol", "Automatic", "Volvo"], ["Volvo XC60", "Luxury Cars", "₹24,000", 5, "Petrol", "Automatic", "Volvo"], ["Volvo XC90", "Luxury Cars", "₹25,000", 7, "Petrol", "Automatic", "Volvo"], ["Range Rover Evoque", "Luxury Cars", "₹26,000", 5, "Petrol", "Automatic", "Range"], ["Range Rover Velar", "Luxury Cars", "₹27,000", 5, "Petrol", "Automatic", "Range"], ["Range Rover Sport", "Luxury Cars", "₹28,000", 5, "Petrol", "Automatic", "Range"], ["Range Rover Vogue", "Luxury Cars", "₹29,000", 5, "Petrol", "Automatic", "Range"], ["Land Rover Defender", "Luxury Cars", "₹30,000", 7, "Petrol", "Automatic", "Land"], ["Land Rover Discovery", "Luxury Cars", "₹31,000", 7, "Petrol", "Automatic", "Land"], ["Mini Cooper Countryman", "Luxury Cars", "₹32,000", 5, "Petrol", "Automatic", "Mini"], ["Toyota Camry Hybrid", "Luxury Cars", "₹33,000", 5, "Hybrid", "Automatic", "Toyota"], ["Genesis G90", "Luxury Cars", "₹34,000", 5, "Petrol", "Automatic", "Genesis"], ["Toyota Land Cruiser LC300", "Luxury Cars", "₹35,000", 5, "Petrol", "Automatic", "Toyota"], ["Rolls Royce Ghost", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Rolls"], ["Rolls Royce Phantom", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Rolls"], ["Rolls Royce Cullinan", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Rolls"], ["Rolls Royce Spectre", "Ultra Luxury Cars", "₹80,000", 4, "Electric", "Automatic", "Rolls"], ["Rolls Royce Dawn", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Rolls"], ["Rolls Royce Wraith", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Rolls"], ["Bentley Continental GT", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Bentley"], ["Bentley Bentayga", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Bentley"], ["Bentley Flying Spur", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Bentley"], ["Bentley Mulsanne", "Ultra Luxury Cars", "₹80,000", 4, "Petrol", "Automatic", "Bentley"], ["Lamborghini Urus", "Ultra Luxury Cars", "₹100,000", 4, "Petrol", "Automatic", "Lamborghini"], ["Lamborghini Huracan", "Ultra Luxury Cars", "₹100,000", 2, "Petrol", "Automatic", "Lamborghini"], ["Lamborghini Huracan Evo", "Ultra Luxury Cars", "₹100,000", 2, "Petrol", "Automatic", "Lamborghini"], ["Lamborghini Aventador", "Ultra Luxury Cars", "₹100,000", 2, "Petrol", "Automatic", "Lamborghini"], ["Lamborghini Revuelto", "Ultra Luxury Cars", "₹100,000", 4, "Hybrid", "Automatic", "Lamborghini"], ["Ferrari 488 Spider", "VIP Wedding & Supercars", "₹110,000", 2, "Petrol", "Automatic", "Ferrari"], ["McLaren 720S", "VIP Wedding & Supercars", "₹120,000", 2, "Petrol", "Automatic", "McLaren"], ["Lamborghini Huracán", "VIP Wedding & Supercars", "₹100,000", 2, "Petrol", "Automatic", "Lamborghini"], ["Porsche 911 Turbo S", "VIP Wedding & Supercars", "₹70,000", 2, "Petrol", "Automatic", "Porsche"], ["Mercedes Maybach S-Class", "VIP Wedding & Supercars", "₹65,000", 4, "Petrol", "Automatic", "Mercedes-Benz"]];

function getShopName(category){
  if(category === "Budget Cars") return "Kerala Budget Rentals";
  if(category === "Family Cars") return "Family Ride Kerala";
  if(category === "SUV Cars") return "Kerala SUV Rentals";
  if(category === "Luxury Cars") return "Royal Luxury Wheels";
  if(category === "Ultra Luxury Cars") return "Elite Supercar Kerala";
  if(category === "Modified Cars") return "Modified Garage Kerala";
  return "All Kerala Rental Cars";
}

const shopContact = "+91 8606151919";
const shopWhatsApp = "https://wa.me/918606151919";

const ownerNames = [
  "Akhil Varghese", "Nihal Rahman", "Vishnu Nair", "Arjun Menon", "Sanjay Thomas",
  "Faizal P K", "Rahul Krishnan", "Abin Jose", "Midhun Raj", "Shameer Ali",
  "Anand Babu", "Jithin Mathew", "Riyas K", "Vivek Mohan"
];

const ownerAreas = [
  "Kakkanad, Ernakulam", "Vyttila, Ernakulam", "Kaloor, Ernakulam", "Kozhikode Town",
  "Kalpetta, Wayanad", "Thrissur Round", "Kottayam Town", "Munnar Road, Idukki",
  "Malappuram Town", "Kannur City", "Kollam Beach Road", "Alappuzha Town",
  "Kazhakkoottam, Thiruvananthapuram", "Palakkad Town"
];

function getOwnerDetails(name, category){
  let total = 0;
  for(let i = 0; i < name.length; i++) total += name.charCodeAt(i);

  const owner = ownerNames[total % ownerNames.length];
  const area = ownerAreas[total % ownerAreas.length];
  const phone = "+91 " + String(8606100000 + (total % 89999)).padStart(10, "0");
  const isShop = category === "Luxury Cars" || category === "Ultra Luxury Cars" || category === "Modified Cars";

  return {
    owner,
    phone,
    area,
    type: isShop ? "Rental shop / verified fleet" : "Private owner / house listing",
    address: isShop ? getShopName(category) + ", " + area + ", Kerala" : owner + " House, " + area + ", Kerala",
    availability: total % 3 === 0 ? "Available today after 10:00 AM" : total % 3 === 1 ? "Available tomorrow morning" : "Call to confirm live availability",
    pickup: "Pickup from " + area + " or delivery to confirmed city/place"
  };
}


let activeCategory = "All";

let uploadedImages = JSON.parse(localStorage.getItem("keralaRentalUploadedImages") || "{}");
let lockedCars = JSON.parse(localStorage.getItem("keralaRentalLockedCars") || "{}");

let favoriteCars = JSON.parse(localStorage.getItem("keralaRentalFavorites") || "[]");

function isFavorite(name){
  return favoriteCars.includes(name);
}

function toggleFavorite(name){
  if(isFavorite(name)){
    favoriteCars = favoriteCars.filter(item => item !== name);
  }else{
    favoriteCars.push(name);
  }

  localStorage.setItem("keralaRentalFavorites", JSON.stringify(favoriteCars));
  renderFavoritePanel();
  renderCars();
renderFavoritePanel();
}

function renderFavoritePanel(){
  const panel = document.getElementById("favoriteList");
  if(!panel) return;

  if(favoriteCars.length === 0){
    panel.innerHTML = "<div style='color:#64748b;font-weight:800'>No favorite cars selected.</div>";
    return;
  }

  panel.innerHTML = favoriteCars.map(car => `
    <div class="favorite-chip">❤️ ${car}</div>
  `).join("");
}


function isCarLocked(name){
  return lockedCars[name] === true;
}

function setCarLock(name, locked){
  lockedCars[name] = locked;
  localStorage.setItem("keralaRentalLockedCars", JSON.stringify(lockedCars));
  renderCars();
renderFavoritePanel();
}
let carAvailability = JSON.parse(localStorage.getItem("keralaRentalAvailability") || JSON.stringify({
  "Maruti Alto K10":"Unavailable / Booked",
  "Hyundai i20":"Unavailable / Booked",
  "Toyota Innova Crysta":"Unavailable / Booked",
  "BMW 5 Series":"Unavailable / Booked",
  "Rolls Royce Ghost":"Unavailable / Booked"
}));


let customOwnerData = JSON.parse(localStorage.getItem("keralaRentalOwnerData") || "{}");

function getOwnerData(name, fallbackOwner){
  return customOwnerData[name] || {
    owner: fallbackOwner.owner,
    phone: fallbackOwner.phone,
    address: fallbackOwner.address,
    availability: fallbackOwner.availability
  };
}

function saveOwnerData(name){
  const ownerInput = document.getElementById("owner-name-" + btoa(name).replace(/=/g,""));
  const phoneInput = document.getElementById("owner-phone-" + btoa(name).replace(/=/g,""));

  if(!ownerInput || !phoneInput) return;

  customOwnerData[name] = {
    owner: ownerInput.value.trim() || "Owner",
    phone: phoneInput.value.trim() || "+91 8606151919"
  };

  localStorage.setItem("keralaRentalOwnerData", JSON.stringify(customOwnerData));
  alert("Owner details updated successfully.");
  renderCars();
renderFavoritePanel();
}



function toggleContactForm(name){
  const id = "contact-form-" + btoa(name).replace(/=/g,"");
  const form = document.getElementById(id);
  if(form) form.classList.toggle("open");
}

function saveFullContactData(name){
  const safeId = btoa(name).replace(/=/g,"");
  const ownerName = document.getElementById("contact-name-" + safeId);
  const ownerPhone = document.getElementById("contact-phone-" + safeId);
  const ownerAddress = document.getElementById("contact-address-" + safeId);
  const ownerTime = document.getElementById("contact-time-" + safeId);

  customOwnerData[name] = {
    owner: ownerName.value.trim() || "Owner",
    phone: ownerPhone.value.trim() || "+91 8606151919",
    address: ownerAddress.value.trim() || "Kerala",
    availability: ownerTime.value.trim() || "Call to confirm availability"
  };

  localStorage.setItem("keralaRentalOwnerData", JSON.stringify(customOwnerData));
  alert("Owner/contact details saved successfully.");
  renderCars();
renderFavoritePanel();
}

function getCarStatus(name){
  return carAvailability[name] || "Available";
}

function setCarStatus(name, status){
  carAvailability[name] = status;
  localStorage.setItem("keralaRentalAvailability", JSON.stringify(carAvailability));
  renderCars();
renderFavoritePanel();
}
let sidebarFilters = {
  categories: ["All"],
  fuels: [],
  gears: [],
  maxPrice: 150000
};

function parsePrice(priceText){
  return Number(String(priceText).replace(/[^\d]/g, "")) || 0;
}

function getCheckedValues(selector){
  return Array.from(document.querySelectorAll(selector + ":checked")).map(input => input.value);
}

function updatePriceLabel(){
  const value = Number(document.getElementById("priceRange").value);
  document.getElementById("priceValue").textContent = value >= 150000 ? "₹1,50,000+" : "₹" + value.toLocaleString("en-IN");
}

function applySidebarFilters(){
  const categories = getCheckedValues(".category-filter");
  const allCategory = categories.includes("All") || categories.length === 0;

  sidebarFilters = {
    categories: allCategory ? ["All"] : categories.filter(item => item !== "All"),
    fuels: getCheckedValues(".fuel-filter"),
    gears: getCheckedValues(".gear-filter"),
    maxPrice: Number(document.getElementById("priceRange").value)
  };

  activeCategory = "All";
  document.querySelectorAll(".tab").forEach(btn => btn.classList.remove("active"));
  const firstTab = document.querySelector(".tab");
  if(firstTab) firstTab.classList.add("active");

  renderCars();
renderFavoritePanel();
}

function clearSidebarFilters(){
  document.querySelectorAll(".category-filter,.fuel-filter,.gear-filter").forEach(input => input.checked = false);
  const all = document.querySelector('.category-filter[value="All"]');
  if(all) all.checked = true;
  document.getElementById("priceRange").value = 150000;
  updatePriceLabel();

  sidebarFilters = {
    categories: ["All"],
    fuels: [],
    gears: [],
    maxPrice: 150000
  };

  activeCategory = "All";
  document.querySelectorAll(".tab").forEach(btn => btn.classList.remove("active"));
  const firstTab = document.querySelector(".tab");
  if(firstTab) firstTab.classList.add("active");

  renderCars();
renderFavoritePanel();
}

function setupFilterCheckboxes(){
  document.querySelectorAll(".category-filter").forEach(input => {
    input.addEventListener("change", function(){
      const all = document.querySelector('.category-filter[value="All"]');

      if(this.value === "All" && this.checked){
        document.querySelectorAll(".category-filter").forEach(item => {
          if(item.value !== "All") item.checked = false;
        });
      }

      if(this.value !== "All" && this.checked && all){
        all.checked = false;
      }

      const selected = getCheckedValues(".category-filter");
      if(selected.length === 0 && all) all.checked = true;
    });
  });
}




function getBuyPrice(name, category, rentPrice){
  const rent = parsePrice(rentPrice);

  if(category === "Budget Cars") return "₹" + (450000 + rent * 80).toLocaleString("en-IN");
  if(category === "Family Cars") return "₹" + (900000 + rent * 110).toLocaleString("en-IN");
  if(category === "SUV Cars") return "₹" + (1200000 + rent * 130).toLocaleString("en-IN");
  if(category === "Luxury Cars") return "₹" + (4500000 + rent * 180).toLocaleString("en-IN");
  if(category === "Ultra Luxury Cars") return "₹" + (12000000 + rent * 220).toLocaleString("en-IN");
  if(category === "VIP Wedding & Supercars") return "₹" + (18000000 + rent * 250).toLocaleString("en-IN");
  if(category === "Modified Cars") return "₹" + (1500000 + rent * 150).toLocaleString("en-IN");

  return "Price on request";
}

function categoryClass(cat){
  if(cat.includes("Ultra")) return "ultra";
  if(cat.includes("Luxury")) return "premium";
  if(cat.includes("SUV")) return "suv";
  if(cat.includes("VIP")) return "ultra";
  if(cat.includes("Modified")) return "modified";
  return "budget";
}

function googleImageLink(name){
  return "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(name + " real car photo");
}

function uploadImage(input, name){
  const file = input.files && input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e){
    uploadedImages[name] = e.target.result;
    localStorage.setItem("keralaRentalUploadedImages", JSON.stringify(uploadedImages));
    renderCars();
renderFavoritePanel();
  };
  reader.readAsDataURL(file);
}

function filterCars(cat, ev){
  activeCategory = cat;
  sidebarFilters.categories = ["All"];
  document.querySelectorAll(".category-filter,.fuel-filter,.gear-filter").forEach(input => input.checked = false);
  const all = document.querySelector('.category-filter[value="All"]');
  if(all) all.checked = true;
  document.getElementById("priceRange").value = 150000;
  updatePriceLabel();

  document.querySelectorAll(".tab").forEach(btn => btn.classList.remove("active"));
  if(ev) ev.target.classList.add("active");
  renderCars();
renderFavoritePanel();
}

function renderCars(){
  const grid = document.getElementById("carGrid");

  const list = cars.filter(car => {
    const [name, cat, price, seats, fuel, gear, brand] = car;
    const priceNumber = parsePrice(price);

    const tabOk = activeCategory === "All" || cat === activeCategory;
    const categoryOk = sidebarFilters.categories.includes("All") || sidebarFilters.categories.includes(cat);
    const fuelOk = sidebarFilters.fuels.length === 0 || sidebarFilters.fuels.includes(fuel);
    const gearOk = sidebarFilters.gears.length === 0 || sidebarFilters.gears.includes(gear);
    const priceOk = priceNumber <= sidebarFilters.maxPrice;

    return tabOk && categoryOk && fuelOk && gearOk && priceOk;
  });

  const resultCount = document.getElementById("resultCount");
  if(resultCount){
    resultCount.textContent = "Showing " + list.length + " of " + cars.length + " cars";
  }

  if(list.length === 0){
    grid.innerHTML = `<div class="no-results">No cars found for selected filters.<br><small>Try Clear All or increase max price.</small></div>`;
    return;
  }

  grid.innerHTML = list.map((car) => {
    const [name, cat, price, seats, fuel, gear, brand] = car;
    const img = uploadedImages[name];
    const cls = categoryClass(cat);
    return `<article class="card">
      <div class="card-img">
        ${img ? `<img src="${img}" alt="${name}">` : `<div class="car-placeholder">${name}<br><small>No image uploaded</small></div>`}
        <span class="tag ${cls}">${cat.replace(" Cars","").toUpperCase()}</span>
        <span class="heart ${isFavorite(name) ? 'favorite-active' : ''}" onclick="toggleFavorite(\`${name}\`)">${isFavorite(name) ? "❤️" : "♡"}</span>${isCarLocked(name) ? `<span class="lock-badge">🔒 Locked</span>` : ""}<span class="status-badge ${getCarStatus(name) === 'Available' ? 'status-available' : 'status-unavailable'}">${getCarStatus(name)}</span>
      </div>
      <div class="card-body">
        <h3>${name}</h3>
        <div class="specs"><span>♙ ${seats} Seats</span><span>⛽ ${fuel}</span><span>⚙ ${gear}</span></div>
        <div class="price-row"><div class="price">${price} <small>/day</small></div><a class="details-btn" href="${googleImageLink(name)}" target="_blank">Real Image</a></div>

        <div class="purchase-box">
          <b>🛒 Purchase Contact Option</b>
          <small></small>
          <div class="purchase-actions">
            <a class="purchase-btn" href="tel:${getOwnerData(name, getOwnerDetails(name, cat)).phone.replace(/\s+/g,'')}">
              📞 Call Owner to Buy
            </a>
            <a class="purchase-btn" href="https://wa.me/${getOwnerData(name, getOwnerDetails(name, cat)).phone.replace(/[^\d]/g,'')}?text=${encodeURIComponent('Hi ' + getOwnerData(name, getOwnerDetails(name, cat)).owner + ', I am interested to buy ' + name + '. Please share price, documents and vehicle condition.')}" target="_blank">
              💬 WhatsApp Owner
            </a>
          </div>
        </div>
        
      </div>
    </article>`;
  }).join("");
}
setupFilterCheckboxes();
updatePriceLabel();
renderCars();
renderFavoritePanel();
updateAuthUI();