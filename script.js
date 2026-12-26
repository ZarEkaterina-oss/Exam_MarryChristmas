var passwordInput = document.getElementById("password");
var copyBtn = document.getElementById("copy");
var generateBtn = document.getElementById("generate");
var lengthRange = document.getElementById("length");
var lengthVal = document.getElementById("length-val");

var chkUpper = document.getElementById("upper");
var chkLower = document.getElementById("lower");
var chkNumbers = document.getElementById("numbers");
var chkSymbols = document.getElementById("symbols");

var errorMsg = document.getElementById("error-msg");
var strengthDiv = document.getElementById("strength");
var themeToggle = document.getElementById("theme-toggle");

var UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var LOWER = "abcdefghijklmnopqrstuvwxyz";
var NUMBERS = "0123456789";
var SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

function playBeep() {
    try {
        var audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        var oscillator = audioCtx.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = 800;
        oscillator.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.log("Звук не поддерживается");
    }
}

function generatePassword() {
    if (!chkUpper.checked && !chkLower.checked && !chkNumbers.checked && !chkSymbols.checked) {
        errorMsg.innerText = "Выбери блин бака хотя бы один тип символов";
        passwordInput.value = "";
        strengthDiv.innerText = "Надежность: датебае";
        return;
    } else {
        errorMsg.innerText = "";
    }

    var length = parseInt(lengthRange.value);
    lengthVal.innerText = length;

    var allChars = "";
    var typesCount = 0;

    if (chkUpper.checked) { allChars += UPPER; typesCount++; }
    if (chkLower.checked) { allChars += LOWER; typesCount++; }
    if (chkNumbers.checked) { allChars += NUMBERS; typesCount++; }
    if (chkSymbols.checked) { allChars += SYMBOLS; typesCount++; }

    var password = "";
    for (var i = 0; i < length; i++) {
        var randomIndex = Math.floor(Math.random() * allChars.length);
        password += allChars[randomIndex];
    }

    passwordInput.value = password;
    playBeep();
    updateStrength(length, typesCount);
    saveState();
}

function updateStrength(length, typesCount) {
    var text = "";
    if (length < 8 || typesCount === 1) {
        text = "Слабый";
        strengthDiv.style.color = "red";
    } else if (length >= 8 && length < 14 && typesCount >= 2) {
        text = "Средний";
        strengthDiv.style.color = "orange";
    } else if (length >= 14 && typesCount >= 3) {
        text = "Сильный";
        strengthDiv.style.color = "green";
    } else {
        text = "Средний";
        strengthDiv.style.color = "orange";
    }
    strengthDiv.innerText = "Надежность: " + text;
}

function fallbackCopy() {
    passwordInput.select();
    document.execCommand("copy");
    errorMsg.style.color = "green";
    errorMsg.innerText = "Пароль скопирован!";
    playBeep();
    setTimeout(function() {
        errorMsg.innerText = "";
        errorMsg.style.color = "red";
    }, 2000);
}

copyBtn.onclick = function() {
    if (passwordInput.value === "") {
        errorMsg.innerText = "Нечего копировать! Сначала сгенерируйте пароль.";
        return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(passwordInput.value).then(function() {
            errorMsg.style.color = "green";
            errorMsg.innerText = "Пароль скопирован!";
            playBeep();
            setTimeout(function() {
                errorMsg.innerText = "";
                errorMsg.style.color = "red";
            }, 2000);
        }).catch(function() {
            fallbackCopy();
        });
    } else {
        fallbackCopy();
    }
};

lengthRange.oninput = function() {
    lengthVal.innerText = this.value;
    generatePassword();
};

chkUpper.onchange = generatePassword;
chkLower.onchange = generatePassword;
chkNumbers.onchange = generatePassword;
chkSymbols.onchange = generatePassword;

generateBtn.onclick = generatePassword;

function saveState() {
    localStorage.setItem("pass_length", lengthRange.value);
    localStorage.setItem("pass_upper", chkUpper.checked);
    localStorage.setItem("pass_lower", chkLower.checked);
    localStorage.setItem("pass_numbers", chkNumbers.checked);
    localStorage.setItem("pass_symbols", chkSymbols.checked);
    localStorage.setItem("pass_last", passwordInput.value);
}

function loadState() {
    if (localStorage.getItem("pass_length")) {
        lengthRange.value = localStorage.getItem("pass_length");
        lengthVal.innerText = lengthRange.value;
    }
    if (localStorage.getItem("pass_upper") !== null) {
        chkUpper.checked = (localStorage.getItem("pass_upper") === "true");
    }
    if (localStorage.getItem("pass_lower") !== null) {
        chkLower.checked = (localStorage.getItem("pass_lower") === "true");
    }
    if (localStorage.getItem("pass_numbers") !== null) {
        chkNumbers.checked = (localStorage.getItem("pass_numbers") === "true");
    }
    if (localStorage.getItem("pass_symbols") !== null) {
        chkSymbols.checked = (localStorage.getItem("pass_symbols") === "true");
    }
    if (localStorage.getItem("pass_last")) {
        passwordInput.value = localStorage.getItem("pass_last");
    }
}

themeToggle.onclick = function() {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
};

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

loadState();

if (passwordInput.value === "") {
    generatePassword();
}