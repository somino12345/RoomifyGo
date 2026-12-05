import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth } from "./firebase-config.js";

// DOM Elements
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberMeCheckbox = document.getElementById("rememberMe");
const loginBtn = document.getElementById("loginBtn");
const alertBox = document.getElementById("alertBox");

// Forgot Password Modal Elements
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
const resetModal = document.getElementById("resetModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelResetBtn = document.getElementById("cancelResetBtn");
const resetForm = document.getElementById("resetForm");
const resetEmailInput = document.getElementById("resetEmail");
const sendResetBtn = document.getElementById("sendResetBtn");
const resetAlertBox = document.getElementById("resetAlertBox");

// Redirect if user is already logged in
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "welcome.html";
  }
});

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

// Utility: Display Alert
function showAlert(element, message, type = "error") {
  element.textContent = message;
  element.className = `alert alert-${type}`;
}

function hideAlert(element) {
  element.className = "alert hidden";
  element.textContent = "";
}

// Utility: Toggle Loading State
function setLoading(button, isLoading) {
  const btnText = button.querySelector(".btn-text");
  const spinner = button.querySelector(".spinner");
  button.disabled = isLoading;
  if (isLoading) {
    spinner.classList.remove("hidden");
    btnText.style.opacity = "0.8";
  } else {
    spinner.classList.add("hidden");
    btnText.style.opacity = "1";
  }
}

// Utility: Field Validation
function validateLoginInputs() {
  let isValid = true;
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");

  emailError.textContent = "";
  passwordError.textContent = "";
  emailInput.classList.remove("input-invalid");
  passwordInput.classList.remove("input-invalid");

  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value;

  if (!emailValue) {
    emailError.textContent = "Email address is required.";
    emailInput.classList.add("input-invalid");
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    emailError.textContent = "Please enter a valid email address.";
    emailInput.classList.add("input-invalid");
    isValid = false;
  }

  if (!passwordValue) {
    passwordError.textContent = "Password is required.";
    passwordInput.classList.add("input-invalid");
    isValid = false;
  }

  return isValid;
}

// Handle Login Submission
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert(alertBox);

  if (!validateLoginInputs()) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const persistenceType = rememberMeCheckbox.checked
    ? browserLocalPersistence
    : browserSessionPersistence;

  setLoading(loginBtn, true);
  try {
    await setPersistence(auth, persistenceType);
    await signInWithEmailAndPassword(auth, email, password);
    showAlert(alertBox, "Login successful! Redirecting...", "success");
    setTimeout(() => {
      window.location.href = "welcome.html";
    }, 800);
  } catch (error) {
    setLoading(loginBtn, false);
    showAlert(alertBox, mapAuthError(error.code), "error");
  }
});

// Forgot Password Modal Controls
forgotPasswordBtn.addEventListener("click", () => {
  hideAlert(resetAlertBox);
  resetEmailInput.value = emailInput.value.trim();
  resetModal.classList.remove("hidden");
  resetEmailInput.focus();
});

function closeResetModal() {
  resetModal.classList.add("hidden");
}

closeModalBtn.addEventListener("click", closeResetModal);
cancelResetBtn.addEventListener("click", closeResetModal);

resetModal.addEventListener("click", (e) => {
  if (e.target === resetModal) closeResetModal();
});

// Handle Password Reset Submission
resetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert(resetAlertBox);

  const email = resetEmailInput.value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAlert(resetAlertBox, "Please enter a valid email address.", "error");
    return;
  }

  setLoading(sendResetBtn, true);

  try {
    await sendPasswordResetEmail(auth, email);
    setLoading(sendResetBtn, false);
    showAlert(
      resetAlertBox,
      "If an account exists with this email, a password reset link has been sent.",
      "success",
    );
  } catch (error) {
    setLoading(sendResetBtn, false);
    showAlert(resetAlertBox, mapAuthError(error.code), "error");
  }
});

// User-Friendly Firebase Error Messages
function mapAuthError(errorCode) {
  switch (errorCode) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Invalid email address or password. Please try again.";
    case "auth/invalid-email":
      return "The email address format is invalid.";
    case "auth/user-disabled":
      return "This account has been disabled. Contact your system administrator.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please wait a few minutes before trying again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return "Authentication failed. Please try again.";
  }
}
