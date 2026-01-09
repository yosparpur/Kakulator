let prevNumber = "",
  calculationOperator = "",
  currentNumber = "";

const MAX_DIGITS = 12;
// Menghitung jumlah digit (0-9) dari sebuah string angka (tanpa tanda dan titik)
const countDigits = (value) => value.replace(/[^0-9]/g, "").length;
// Memotong string angka agar total digit maksimal sesuai MAX_DIGITS (tetap mempertahankan '-' dan satu '.')
const trimToMaxDigits = (value) => {
  const sign = value.startsWith("-") ? "-" : "";
  const raw = value.replace("-", "");

  let out = "";
  let digits = 0;
  let hasDot = false;

  for (const ch of raw) {
    if (ch >= "0" && ch <= "9") {
      if (digits >= MAX_DIGITS) break;
      out += ch;
      digits += 1;
      continue;
    }
    if (ch === "." && !hasDot) {
      out += ch;
      hasDot = true;
    }
  }

  return sign + out;
};

// Memformat angka untuk ditampilkan di layar (maksimal 12 digit, bisa ke notasi ilmiah)
const formatForScreen = (value) => {
  if (value === "" || value === "Error") return value;

  if (countDigits(value) <= MAX_DIGITS) return value;

  const n = Number(value);
  if (!Number.isFinite(n) || Number.isNaN(n)) return "Error";

  const abs = Math.abs(n);
  if (abs === 0) return "0";

  const integerDigits = abs >= 1 ? Math.floor(Math.log10(abs)) + 1 : 0;
  if (integerDigits > MAX_DIGITS) return n.toExponential(MAX_DIGITS - 1);

  const decimals = Math.max(0, MAX_DIGITS - integerDigits);
  let out = n.toFixed(decimals);
  out = out.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");

  if (countDigits(out) > MAX_DIGITS) return n.toExponential(MAX_DIGITS - 1);
  return out;
};

// 1. CALCULATOR SCREEN
const calculatorScreen = document.querySelector(".calc__screen");
// Mengupdate tampilan layar kalkulator + memicu animasi kecil
const updateScreen = (number) => {
  calculatorScreen.value = formatForScreen(number);
  calculatorScreen.classList.remove("is-animated");
  requestAnimationFrame(() => {
    calculatorScreen.classList.add("is-animated");
  });
  return calculatorScreen.value;
};

const allButtons = document.querySelectorAll(".calc__btn");
allButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.add("is-pressed");
    window.setTimeout(() => button.classList.remove("is-pressed"), 120);
  });
});

// 2. NUMBERS
const numbers = document.querySelectorAll(".number");
numbers.forEach((number) => {
  number.addEventListener("click", (event) => {
    inputNumber(event.target.value);
    updateScreen(currentNumber);
  });
});
// Menambahkan digit ke angka yang sedang diketik (dibatasi maksimal 12 digit)
const inputNumber = (number) => {
  const next =
    currentNumber === "0" ? number : (currentNumber ?? "").toString() + number;

  if (countDigits(next) > MAX_DIGITS) return currentNumber;

  currentNumber = next;
  return currentNumber;
};

// 3. OPERATORS
const operators = document.querySelectorAll(".operand");
// Menghapus status highlight operator yang sedang aktif
const clearActiveOperator = () => {
  operators.forEach((btn) => btn.classList.remove("is-active-operator"));
};
operators.forEach((operand) => {
  operand.addEventListener("click", (event) => {
    inputOperator(event.target.value, event.target);
  });
});
// Menyimpan operator yang dipilih dan memindahkan currentNumber ke prevNumber
const inputOperator = (operand, btnEl) => {
  if (currentNumber === "" && prevNumber === "") return;
  if (currentNumber === "" && prevNumber !== "") {
    calculationOperator = operand;
    clearActiveOperator();
    btnEl?.classList.add("is-active-operator");
    return;
  }

  prevNumber = currentNumber;
  calculationOperator = operand;
  currentNumber = "";
  clearActiveOperator();
  btnEl?.classList.add("is-active-operator");
};

// 4. EQUAL SIGN
const equalSign = document.querySelector(".equal__sign");
equalSign.addEventListener("click", () => {
  updateScreen(calculate());
  clear();
  clearActiveOperator();
});
// Menghitung hasil berdasarkan operator (+, -, X, /) dari prevNumber dan currentNumber
const calculate = () => {
  let result = 0;
  switch (calculationOperator) {
    case "+":
      result = parseFloat(prevNumber) + parseFloat(currentNumber);
      break;
    case "-":
      result = parseFloat(prevNumber) - parseFloat(currentNumber);
      break;
    case "X":
      result = parseFloat(prevNumber) * parseFloat(currentNumber);
      break;
    case "/":
      result = parseFloat(prevNumber) / parseFloat(currentNumber);
      break;
    default:
      result = "";
      break;
  }
  if (!Number.isFinite(result) || Number.isNaN(result)) return "Error";
  return result.toString();
};

// 5. CLEAR ALL
const allClear = document.querySelector(".all__clear");
allClear.addEventListener("click", () => {
  clear();
  updateScreen(currentNumber);
  clearActiveOperator();
});
// Mereset semua state kalkulator (prevNumber, operator, currentNumber)
const clear = () => {
  (prevNumber = ""), (calculationOperator = ""), (currentNumber = "");
};

// 6. DECIMAL
const dcml = document.querySelector(".decimal");
dcml.addEventListener("click", (event) => {
  inputDecimal(event.target.value);
  updateScreen(currentNumber);
});
// Menambahkan / mengelola titik desimal pada currentNumber (tetap tunduk pada batas 12 digit)
const inputDecimal = (dot) => {
  if (currentNumber === "") {
    return;
  } else {
    let dotTemp = currentNumber.split("");
    if (!dotTemp.includes(dot)) {
      dotTemp.push(dot);
      currentNumber = trimToMaxDigits(dotTemp.join(""));
      return currentNumber;
    } else {
      const indexDecimal = [];
      dotTemp.forEach((value, index) => {
        if (value == ".") {
          return indexDecimal.push(index);
        }
      });
      dotTemp.splice(indexDecimal[0], 1);
      currentNumber = trimToMaxDigits(dotTemp.join(""));
      return currentNumber;
    }
  }
};

// 7. PLUS MINUS
const plusMinus = document.querySelector(".plus__minus__sign");
plusMinus.addEventListener("click", () => {
  updateScreen(toPlusOrMinus());
});
// Mengubah tanda angka menjadi plus/minus (menambah atau menghapus '-')
const toPlusOrMinus = () => {
  if (currentNumber === "") {
    return currentNumber;
  } else {
    let currentNumberArr = currentNumber.split("");
    currentNumberArr.includes("-")
      ? currentNumberArr.shift("-")
      : currentNumberArr.unshift("-");
    currentNumber = trimToMaxDigits(currentNumberArr.join(""));
    return currentNumber;
  }
};

// 8. PERCENT
const percent = document.querySelector(".percent__sign");
percent.addEventListener("click", (event) => {
  toUpdateDisplayPercent(event.target.value);
  updateScreen(toPercent());
});

// Mengubah tampilan input persen (menambah/menghapus karakter '%')
const toUpdateDisplayPercent = (evenTargetValue) => {
  if (currentNumber === "") {
    return;
  } else {
    let currentNumberArr = currentNumber.split("");
    currentNumberArr.includes("%")
      ? currentNumberArr.pop()
      : currentNumberArr.push(evenTargetValue);
    return (currentNumber = currentNumberArr.join(""));
  }
};
// Mengonversi currentNumber menjadi nilai persen (berdasarkan prevNumber jika ada)
const toPercent = () => {
  let cn = currentNumber.split("");
  if (prevNumber === "") {
    cn = cn.includes("%") ? parseFloat(currentNumber) / 100 : cn.join();
  } else {
    cn = cn.includes("%")
      ? (parseFloat(currentNumber) / 100) * prevNumber
      : cn.join();
  }

  currentNumber = formatForScreen(cn.toString());
  return currentNumber;
};

// Menangani input keyboard untuk angka, operator, enter(=), escape(clear), titik, dan persen
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    inputNumber(key);
    updateScreen(currentNumber);
    return;
  }

  if (key === ".") {
    inputDecimal(".");
    updateScreen(currentNumber);
    return;
  }

  if (key === "Enter" || key === "=") {
    updateScreen(calculate());
    clear();
    clearActiveOperator();
    return;
  }

  if (key === "Escape") {
    clear();
    updateScreen(currentNumber);
    clearActiveOperator();
    return;
  }

  if (key === "%") {
    toUpdateDisplayPercent("%");
    updateScreen(toPercent());
    return;
  }

  const operatorMap = {
    "+": "+",
    "-": "-",
    "/": "/",
    "*": "X",
    x: "X",
    X: "X",
  };
  const mappedOperator = operatorMap[key];
  if (mappedOperator) {
    const btn = Array.from(operators).find((b) => b.value === mappedOperator);
    inputOperator(mappedOperator, btn);
    return;
  }
});
