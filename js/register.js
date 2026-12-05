import {
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  doc,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

// DOM Elements
const registerForm = document.getElementById("registerForm");
const fullNameInput = document.getElementById("fullName");
const accountTypeSelect = document.getElementById("accountType");
const officerExtraGroup = document.getElementById("officerExtraGroup");
const officerPositionSelect = document.getElementById("officerPosition");
const gradeAndSectionInput = document.getElementById("gradeAndSection");
const idNumberInput = document.getElementById("idNumber");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const registerBtn = document.getElementById("registerBtn");
const alertBox = document.getElementById("alertBox");

const ALLOWED_ROLES = ["Professor", "Officer"];

// Conditional UI Behavior: Magpapakita ang Officer Position at Grade & Section kapag Officer ang pinili
if (accountTypeSelect) {
  accountTypeSelect.addEventListener("change", (e) => {
    const selectedRole = e.target.value;
    if (selectedRole === "Officer") {
      officerExtraGroup.classList.remove("hidden");
      officerPositionSelect.setAttribute("required", "true");
      gradeAndSectionInput.setAttribute("required", "true");
    } else {
      officerExtraGroup.classList.add("hidden");
      officerPositionSelect.removeAttribute("required");
      gradeAndSectionInput.removeAttribute("required");
      officerPositionSelect.value = "";
      gradeAndSectionInput.value = "";
    }
  });
}

// Show/Hide Password Toggle
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const targetInput = document.getElementById(button.dataset.target);
    const isPassword = targetInput.type === "password";
    targetInput.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
    button.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password",
    );
  });
});

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type}`;
  alertBox.classList.remove("hidden");
  alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideAlert() {
  alertBox.className = "alert hidden";
  alertBox.textContent = "";
}

function setLoading(isLoading) {
  const btnText = registerBtn.querySelector(".btn-text");
  const spinner = registerBtn.querySelector(".spinner");
  registerBtn.disabled = isLoading;
  if (isLoading) {
    spinner.classList.remove("hidden");
    btnText.textContent = "Creating Account...";
  } else {
    spinner.classList.add("hidden");
    btnText.textContent = "Create Account";
  }
}

function setFieldError(inputEl, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (message) {
    errorEl.textContent = message;
    inputEl.classList.add("input-invalid");
  } else {
    errorEl.textContent = "";
    inputEl.classList.remove("input-invalid");
  }
}

function validateForm() {
  let isValid = true;

  const fullName = fullNameInput.value.trim();
  const accountType = accountTypeSelect.value;
  const officerPosition = officerPositionSelect.value;
  const gradeAndSection = gradeAndSectionInput.value.trim();
  const idNumber = idNumberInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!fullName || fullName.length < 2) {
    setFieldError(
      fullNameInput,
      "fullNameError",
      "Please enter your full name.",
    );
    isValid = false;
  } else {
    setFieldError(fullNameInput, "fullNameError", "");
  }

  if (!ALLOWED_ROLES.includes(accountType)) {
    setFieldError(
      accountTypeSelect,
      "accountTypeError",
      "Please select Professor or Officer.",
    );
    isValid = false;
  } else {
    setFieldError(accountTypeSelect, "accountTypeError", "");
  }

  // Kung Officer, i-validate ang position at grade & section
  if (accountType === "Officer") {
    if (!officerPosition) {
      setFieldError(
        officerPositionSelect,
        "officerPositionError",
        "Please select an officer position.",
      );
      isValid = false;
    } else {
      setFieldError(officerPositionSelect, "officerPositionError", "");
    }

    if (!gradeAndSection) {
      setFieldError(
        gradeAndSectionInput,
        "gradeAndSectionError",
        "Please enter your grade and section.",
      );
      isValid = false;
    } else {
      setFieldError(gradeAndSectionInput, "gradeAndSectionError", "");
    }
  }

  if (!idNumber || !/^[a-zA-Z0-9-]{4,20}$/.test(idNumber)) {
    setFieldError(
      idNumberInput,
      "idNumberError",
      "Enter a valid ID (4–20 alphanumeric characters).",
    );
    isValid = false;
  } else {
    setFieldError(idNumberInput, "idNumberError", "");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(
      emailInput,
      "emailError",
      "Please enter a valid email address.",
    );
    isValid = false;
  } else {
    setFieldError(emailInput, "emailError", "");
  }

  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!strongPasswordRegex.test(password)) {
    setFieldError(
      passwordInput,
      "passwordError",
      "Must be at least 8 chars with uppercase, lowercase & number.",
    );
    isValid = false;
  } else {
    setFieldError(passwordInput, "passwordError", "");
  }

  if (!confirmPassword || password !== confirmPassword) {
    setFieldError(
      confirmPasswordInput,
      "confirmPasswordError",
      "Passwords do not match.",
    );
    isValid = false;
  } else {
    setFieldError(confirmPasswordInput, "confirmPasswordError", "");
  }

  return isValid;
}

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert();

  if (!validateForm()) return;

  const fullName = fullNameInput.value.trim();
  const role = accountTypeSelect.value;
  const position = role === "Officer" ? officerPositionSelect.value : "";
  const gradeAndSection =
    role === "Officer" ? gradeAndSectionInput.value.trim() : "";
  const idNumber = idNumberInput.value.trim().toUpperCase();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!ALLOWED_ROLES.includes(role)) {
    showAlert("Invalid account type selected.", "error");
    return;
  }

  setLoading(true);

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;

    await updateProfile(user, { displayName: fullName });

    // Save sa Firestore kasama ang position at gradeAndSection
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      fullName: fullName,
      idNumber: idNumber,
      email: email,
      role: role,
      position: position,
      gradeAndSection: gradeAndSection,
      createdAt: serverTimestamp(),
    });

    await signOut(auth);

    showAlert(
      "Account created successfully! Redirecting to login...",
      "success",
    );
    registerForm.reset();
    officerExtraGroup.classList.add("hidden");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
  } catch (error) {
    setLoading(false);
    showAlert(mapRegisterError(error.code), "error");
  }
});

function mapRegisterError(errorCode) {
  switch (errorCode) {
    case "auth/email-already-in-use":
      return "An account with this email address already exists.";
    case "auth/invalid-email":
      return "Please provide a valid email address.";
    case "auth/weak-password":
      return "Password is too weak. Please choose a stronger password.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return "Registration failed. Please verify your details and try again.";
  }
}
