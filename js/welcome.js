import {
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

// Clickable Top Stat Cards & Reserved Overview Modal
const statTotalCard = document.getElementById("statTotalCard");
const statAvailableCard = document.getElementById("statAvailableCard");
const statOccupiedCard = document.getElementById("statOccupiedCard");
const statReservedCard = document.getElementById("statReservedCard");

const reservedOverviewModal = document.getElementById("reservedOverviewModal");
const closeReservedOverviewBtn = document.getElementById(
  "closeReservedOverviewBtn",
);
const doneReservedOverviewBtn = document.getElementById(
  "doneReservedOverviewBtn",
);
const allReservedRoomsContainer = document.getElementById(
  "allReservedRoomsContainer",
);

// Layout & User Elements
const authLoader = document.getElementById("authLoader");
const welcomeContent = document.getElementById("welcomeContent");
const userFullName = document.getElementById("userFullName");
const userRoleBadge = document.getElementById("userRoleBadge");
const userIdNumber = document.getElementById("userIdNumber");
const userInitials = document.getElementById("userInitials");
const logoutBtn = document.getElementById("logoutBtn");

// Dashboard Stat Counters
const totalRoomsCount = document.getElementById("totalRoomsCount");
const availableRoomsCount = document.getElementById("availableRoomsCount");
const occupiedRoomsCount = document.getElementById("occupiedRoomsCount");
const reservedRoomsCount = document.getElementById("reservedRoomsCount");

// Map & Directory Elements
const blueprintCanvas = document.getElementById("blueprintCanvas");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const zoomResetBtn = document.getElementById("zoomResetBtn");
const roomsListContainer = document.getElementById("roomsListContainer");
const roomSearchInput = document.getElementById("roomSearchInput");
const statusFilter = document.getElementById("statusFilter");

// Right Panel Elements
const noRoomSelected = document.getElementById("noRoomSelected");
const selectedRoomDetails = document.getElementById("selectedRoomDetails");
const detailRoomName = document.getElementById("detailRoomName");
const detailRoomType = document.getElementById("detailRoomType");
const detailStatusBadge = document.getElementById("detailStatusBadge");
const detailStatusText = document.getElementById("detailStatusText");
const detailUserName = document.getElementById("detailUserName");
const detailGradeSection = document.getElementById("detailGradeSection");
const detailPurpose = document.getElementById("detailPurpose");
const detailDate = document.getElementById("detailDate");
const detailTimeRange = document.getElementById("detailTimeRange");
const inspectorReservationsList = document.getElementById(
  "inspectorReservationsList",
);
const reopenModalBtn = document.getElementById("reopenModalBtn");

// Room Details Modal Elements
const roomModal = document.getElementById("roomModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const releaseRoomBtn = document.getElementById("releaseRoomBtn");
const roomDetailsForm = document.getElementById("roomDetailsForm");
const modalRoomIdLabel = document.getElementById("modalRoomIdLabel");
const modalRoomTitle = document.getElementById("modalRoomTitle");
const modalCurrentStatusBadge = document.getElementById(
  "modalCurrentStatusBadge",
);
const modalAlert = document.getElementById("modalAlert");
const activeRoomSummaryBox = document.getElementById("activeRoomSummaryBox");
const modalInfoUserName = document.getElementById("modalInfoUserName");
const modalInfoGradeSection = document.getElementById("modalInfoGradeSection");
const modalInfoPurpose = document.getElementById("modalInfoPurpose");
const modalInfoTimeRange = document.getElementById("modalInfoTimeRange");

const modalResCount = document.getElementById("modalResCount");
const modalReservationsList = document.getElementById("modalReservationsList");

const actionFieldsContainer = document.getElementById("actionFieldsContainer");
const modalRoomId = document.getElementById("modalRoomId");
const modalRoomNumber = document.getElementById("modalRoomNumber");
const modalStatusSelect = document.getElementById("modalStatusSelect");
const modalPurpose = document.getElementById("modalPurpose");

const reserveScheduleFields = document.getElementById("reserveScheduleFields");
const modalReserveDate = document.getElementById("modalReserveDate");
const modalStartTime = document.getElementById("modalStartTime");
const modalEndTime = document.getElementById("modalEndTime");

const occupiedDurationFields = document.getElementById(
  "occupiedDurationFields",
);
const modalOccupiedDate = document.getElementById("modalOccupiedDate");
const modalDurationSelect = document.getElementById("modalDurationSelect");
const occupiedEndPreview = document.getElementById("occupiedEndPreview");

const modalAutoUserName = document.getElementById("modalAutoUserName");
const modalAutoGradeSection = document.getElementById("modalAutoGradeSection");
const saveRoomBtn = document.getElementById("saveRoomBtn");
const professorSectionGroup = document.getElementById("professorSectionGroup");
const professorSectionLabel = document.getElementById("professorSectionLabel");
const modalProfessorSection = document.getElementById("modalProfessorSection");

let currentAuthUser = null;
let currentUserData = null;
let roomsMap = new Map();
let activeRoomId = null;
let currentZoom = 1;
let isSeedingRooms = false;
let isProcessingAutomation = false;
let automationTimer = null;

// 6 Rooms Only: LAB, LAB1, LAB2, 208, 209, 210, 211 (Direct SVG Coordinates)
const SECOND_FLOOR_ROOMS = [
  {
    roomId: "room-lab2",
    roomNumber: "LAB2",
    label: "LAB2",
    xMin: 225,
    xMax: 500,
    yMin: 800,
    yMax: 905,
    dotX: 362,
    dotY: 780,
  },
  {
    roomId: "room-lab",
    roomNumber: "LAB",
    label: "LAB",
    xMin: 130,
    xMax: 235,
    yMin: 530,
    yMax: 750,
    dotX: 260,
    dotY: 640,
  },
  {
    roomId: "room-lab1",
    roomNumber: "LAB1",
    label: "LAB1",
    xMin: 720,
    xMax: 940,
    yMin: 800,
    yMax: 905,
    dotX: 830,
    dotY: 780,
  },
  {
    roomId: "room-211",
    roomNumber: "211",
    label: "ROOM 211",
    xMin: 490,
    xMax: 690,
    yMin: 140,
    yMax: 245,
    dotX: 590,
    dotY: 265,
  },
  {
    roomId: "room-210",
    roomNumber: "210",
    label: "ROOM 210",
    xMin: 690,
    xMax: 890,
    yMin: 140,
    yMax: 245,
    dotX: 790,
    dotY: 265,
  },
  {
    roomId: "room-209",
    roomNumber: "209",
    label: "ROOM 209",
    xMin: 890,
    xMax: 1090,
    yMin: 140,
    yMax: 245,
    dotX: 990,
    dotY: 265,
  },
];

const ALLOWED_ROOM_IDS = new Set(SECOND_FLOOR_ROOMS.map((r) => r.roomId));

function getDefaultRoomDoc(def) {
  return {
    roomId: def.roomId,
    roomNumber: def.roomNumber,
    label: def.label,
    status: "AVAILABLE",
    ownerUid: null,
    userUid: null,
    userName: "",
    gradeAndSection: "",
    purpose: "",
    scheduleDate: "",
    startTimeMs: null,
    endTimeMs: null,
    durationMinutes: null,
    reservations: [],
    timeIn: null,
    updatedAt: serverTimestamp(),
  };
}

// Date & Time Helpers
function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getCurrentTimeInputString(offsetMinutes = 0) {
  const dt = new Date(Date.now() + offsetMinutes * 60000);
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function parseDateTimeToMs(dateStr, timeStr) {
  if (!dateStr || !timeStr) return NaN;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

function formatReadableDate(dateStrOrMs) {
  if (!dateStrOrMs) return "—";
  let dateObj = null;
  if (typeof dateStrOrMs === "number") {
    dateObj = new Date(dateStrOrMs);
  } else if (typeof dateStrOrMs === "string" && dateStrOrMs.includes("-")) {
    const [y, m, d] = dateStrOrMs.split("-").map(Number);
    dateObj = new Date(y, m - 1, d);
  }
  if (!dateObj || Number.isNaN(dateObj.getTime())) return "—";
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime12Hr(ms) {
  if (!ms || Number.isNaN(Number(ms))) return "—";
  return new Date(Number(ms)).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatRangeDisplay(startMs, endMs) {
  if (!startMs || !endMs) return "—";
  return `${formatTime12Hr(startMs)} – ${formatTime12Hr(endMs)}`;
}

// Compute Effective Real-Time Room Status
function getEffectiveRoomState(room) {
  const now = Date.now();
  const sortedRes = Array.isArray(room.reservations)
    ? [...room.reservations]
        .filter((r) => r && Number(r.endTimeMs) > now)
        .sort((a, b) => Number(a.startTimeMs) - Number(b.startTimeMs))
    : [];

  let status = String(room.status || "AVAILABLE").toUpperCase();
  if (status === "RESERVED") status = "RESERVE";

  let activeSession = null;

  // Check if currently OCCUPIED and still within duration
  if (status === "OCCUPIED") {
    const endMs = Number(room.endTimeMs || 0);
    if (!endMs || endMs > now) {
      activeSession = {
        status: "OCCUPIED",
        ownerUid: room.ownerUid || room.userUid || null,
        userName: room.userName || "",
        gradeAndSection: room.gradeAndSection || "",
        purpose: room.purpose || "",
        scheduleDate:
          room.scheduleDate ||
          (room.startTimeMs ? formatReadableDate(room.startTimeMs) : ""),
        startTimeMs: room.startTimeMs || null,
        endTimeMs: endMs || null,
      };
    } else {
      status = "AVAILABLE";
    }
  }

  // Check if any queued reservation has reached its start time right now
  if (!activeSession && sortedRes.length > 0) {
    const dueRes = sortedRes.find(
      (r) => Number(r.startTimeMs) <= now && Number(r.endTimeMs) > now,
    );
    if (dueRes) {
      status = "OCCUPIED";
      activeSession = {
        status: "OCCUPIED",
        ownerUid: dueRes.ownerUid,
        userName: dueRes.userName,
        gradeAndSection: dueRes.gradeAndSection,
        purpose: dueRes.purpose,
        scheduleDate: dueRes.date,
        startTimeMs: Number(dueRes.startTimeMs),
        endTimeMs: Number(dueRes.endTimeMs),
      };
    } else {
      // Room is free right now, but has upcoming reservations
      status = "RESERVE";
    }
  }

  if (!activeSession && sortedRes.length === 0) {
    status = "AVAILABLE";
  }

  return {
    effectiveStatus: status,
    activeSession,
    upcomingReservations: sortedRes.filter(
      (r) => !(activeSession && Number(r.startTimeMs) <= now),
    ),
  };
}

function getStatusColor(status) {
  if (status === "OCCUPIED") return "#dc2626";
  if (status === "RESERVE") return "#eab308";
  return "#16a34a";
}

function getStatusBadgeClass(status) {
  if (status === "OCCUPIED") return "badge-occupied";
  if (status === "RESERVE") return "badge-reserved";
  return "badge-available";
}

function formatRoomHeading(room) {
  return room.roomNumber === room.label
    ? room.label
    : `${room.label} (${room.roomNumber})`;
}

function getAccountUsername() {
  return (
    currentUserData?.username ||
    currentUserData?.fullName ||
    currentAuthUser?.displayName ||
    currentAuthUser?.email ||
    "User"
  ).trim();
}

function getAccountGradeAndSection() {
  if (
    currentUserData?.gradeAndSection &&
    currentUserData.gradeAndSection.trim()
  ) {
    return currentUserData.gradeAndSection.trim();
  }
  return currentUserData?.role ? `${currentUserData.role} (No Section)` : "—";
}

function getAccountTypeDisplay() {
  const role = String(currentUserData?.role || "").trim();
  if (role.toLowerCase() === "professor") {
    return "Professor";
  }
  if (role.toLowerCase() === "officer") {
    const position = String(currentUserData?.position || "").trim();
    return position ? `Officer - ${position}` : "Officer";
  }
  return role || "Member";
}

function isProfessorUser() {
  return String(currentUserData?.role || "").toLowerCase() === "professor";
}

function getResolvedGradeAndSection(requireProfessorInput = false) {
  if (isProfessorUser()) {
    const typedSection = (modalProfessorSection?.value || "").trim();
    if (requireProfessorInput && !typedSection) {
      return "";
    }
    return typedSection || getAccountGradeAndSection();
  }
  return (
    String(currentUserData?.gradeAndSection || "").trim() ||
    getAccountGradeAndSection()
  );
}

// 1. Firebase Auth Session Check
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentAuthUser = null;
    currentUserData = null;
    window.location.href = "index.html";
    return;
  }

  currentAuthUser = user;

  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (userSnap.exists()) {
      currentUserData = { uid: user.uid, ...userSnap.data() };
      const display = getAccountUsername();
      userFullName.textContent = display;
      userInitials.textContent = display.charAt(0).toUpperCase();
      userIdNumber.textContent = currentUserData.idNumber || "—";

      if (currentUserData.role === "Officer") {
        userRoleBadge.textContent = `${currentUserData.position || "Officer"}${currentUserData.gradeAndSection ? ` • ${currentUserData.gradeAndSection}` : ""}`;
      } else {
        userRoleBadge.textContent = currentUserData.role || "Professor";
      }
    } else {
      currentUserData = {
        uid: user.uid,
        fullName: user.displayName || user.email || "User",
        gradeAndSection: "—",
      };
      const fallback = getAccountUsername();
      userFullName.textContent = fallback;
      userInitials.textContent = fallback.charAt(0).toUpperCase();
      userRoleBadge.textContent = "Member";
    }

    authLoader.classList.add("hidden");
    welcomeContent.classList.remove("hidden");

    await loadInteractiveFloorPlan();
    subscribeToRooms();
    startAutomationLoop();
  } catch (error) {
    console.error("Failed to verify session:", error);
    authLoader.innerHTML =
      "<p>Unable to verify session. Please refresh or sign in again.</p>";
  }
});

logoutBtn.addEventListener("click", async () => {
  if (automationTimer) clearInterval(automationTimer);
  await signOut(auth);
  window.location.href = "index.html";
});

// Sidebar Navigation
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".nav-item")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const targetId =
      btn.dataset.tab === "directory" ? "directorySection" : "floorMapSection";
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  });
});

// Zoom Controls
function applyZoom() {
  blueprintCanvas.style.transform = `scale(${currentZoom})`;
}

zoomInBtn.addEventListener("click", () => {
  currentZoom = Math.min(1.6, Number((currentZoom + 0.15).toFixed(2)));
  applyZoom();
});

zoomOutBtn.addEventListener("click", () => {
  currentZoom = Math.max(0.75, Number((currentZoom - 0.15).toFixed(2)));
  applyZoom();
});

zoomResetBtn.addEventListener("click", () => {
  currentZoom = 1;
  applyZoom();
});

// 2. Load Existing SVG Floor Plan & Bind Clickable Room Areas + Status Circles
async function loadInteractiveFloorPlan() {
  try {
    const response = await fetch("img/second_floor_plan_designed.svg");
    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status} loading img/second_floor_plan_designed.svg`,
      );
    }

    const svgMarkup = await response.text();
    blueprintCanvas.innerHTML = svgMarkup;

    const svgEl = blueprintCanvas.querySelector("svg");
    if (!svgEl) {
      throw new Error(
        "Invalid SVG markup inside img/second_floor_plan_designed.svg",
      );
    }

    const rawW = parseFloat(svgEl.getAttribute("width")) || 1220;
    const rawH = parseFloat(svgEl.getAttribute("height")) || 1530;
    if (!svgEl.getAttribute("viewBox")) {
      svgEl.setAttribute("viewBox", `0 0 ${rawW} ${rawH}`);
    }
    svgEl.removeAttribute("width");
    svgEl.removeAttribute("height");
    svgEl.style.width = "100%";
    svgEl.style.height = "auto";
    svgEl.style.display = "block";

    svgEl.querySelectorAll("image").forEach((img) => {
      img.style.pointerEvents = "none";
    });

    svgEl
      .querySelectorAll(".interactive-room-layer")
      .forEach((el) => el.remove());

    const ns = "http://www.w3.org/2000/svg";
    const layer = document.createElementNS(ns, "g");
    layer.classList.add("interactive-room-layer");

    SECOND_FLOOR_ROOMS.forEach((def) => {
      const roomGroup = document.createElementNS(ns, "g");
      roomGroup.classList.add("map-room", "interactive-room-layer");
      roomGroup.dataset.roomId = def.roomId;
      roomGroup.setAttribute("role", "button");
      roomGroup.setAttribute("tabindex", "0");
      roomGroup.setAttribute("aria-label", `${def.label} (${def.roomNumber})`);

      const hitRect = document.createElementNS(ns, "rect");
      hitRect.classList.add("room-hit-area");
      hitRect.setAttribute("x", def.xMin);
      hitRect.setAttribute("y", def.yMin);
      hitRect.setAttribute("width", Math.max(10, def.xMax - def.xMin));
      hitRect.setAttribute("height", Math.max(10, def.yMax - def.yMin));
      hitRect.setAttribute("rx", 4);
      hitRect.setAttribute("fill", "#16a34a");
      hitRect.setAttribute("fill-opacity", "0.2");
      hitRect.setAttribute("stroke", "#334155");
      hitRect.setAttribute("stroke-width", 2.5);

      const circle = document.createElementNS(ns, "circle");
      circle.classList.add("room-status-circle");
      circle.setAttribute("cx", def.dotX);
      circle.setAttribute("cy", def.dotY);
      circle.setAttribute("r", 10);
      circle.setAttribute("fill", "#16a34a");
      circle.setAttribute("stroke", "#ffffff");
      circle.setAttribute("stroke-width", 2.5);

      roomGroup.appendChild(hitRect);
      roomGroup.appendChild(circle);

      const handleOpen = (e) => {
        e.stopPropagation();
        openRoomModal(def.roomId);
      };

      roomGroup.addEventListener("click", handleOpen);
      roomGroup.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen(e);
        }
      });

      layer.appendChild(roomGroup);
    });

    svgEl.appendChild(layer);
    syncFloorMapAndStats();
  } catch (error) {
    console.error("Failed to load SVG floor plan:", error);
    blueprintCanvas.innerHTML = `<p class="loading-text">Could not load floor plan: ${error.message}</p>`;
  }
}

// 3. Real-Time Firestore Listener (onSnapshot)
function subscribeToRooms() {
  const roomsCol = collection(db, "rooms");

  onSnapshot(
    roomsCol,
    async (snapshot) => {
      const nextMap = new Map();
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = data.roomId || docSnap.id;
        if (!ALLOWED_ROOM_IDS.has(id)) return;

        const def = SECOND_FLOOR_ROOMS.find((r) => r.roomId === id);

        nextMap.set(id, {
          id,
          roomId: id,
          roomNumber: data.roomNumber || def?.roomNumber || id,
          label: data.label || def?.label || id,
          status: String(data.status || "AVAILABLE").toUpperCase(),
          ownerUid: data.ownerUid || data.userUid || null,
          userUid: data.userUid || data.ownerUid || null,
          userName: data.userName || "",
          gradeAndSection: data.gradeAndSection || "",
          purpose: data.purpose || "",
          scheduleDate: data.scheduleDate || "",
          startTimeMs: data.startTimeMs || null,
          endTimeMs: data.endTimeMs || null,
          durationMinutes: data.durationMinutes || null,
          reservations: Array.isArray(data.reservations)
            ? data.reservations
            : [],
          timeIn: data.timeIn || null,
        });
      });

      const missingDefs = SECOND_FLOOR_ROOMS.filter(
        (def) => !nextMap.has(def.roomId),
      );
      if (missingDefs.length > 0 && !isSeedingRooms) {
        isSeedingRooms = true;
        try {
          for (const def of missingDefs) {
            await setDoc(doc(db, "rooms", def.roomId), getDefaultRoomDoc(def), {
              merge: true,
            });
          }
        } catch (seedErr) {
          console.error("Error initializing room documents:", seedErr);
        } finally {
          isSeedingRooms = false;
        }
      }

      SECOND_FLOOR_ROOMS.forEach((def) => {
        if (!nextMap.has(def.roomId)) {
          nextMap.set(def.roomId, {
            id: def.roomId,
            ...getDefaultRoomDoc(def),
          });
        }
      });

      roomsMap = nextMap;
      await runRoomAutomation();
      refreshAllViews();
    },
    (error) => {
      console.error("Firestore onSnapshot error:", error);
      roomsListContainer.innerHTML =
        "<p class='loading-text'>Error syncing rooms in real time. Check Firestore rules.</p>";
    },
  );
}

function refreshAllViews() {
  syncFloorMapAndStats();
  renderDirectory();

  if (activeRoomId && roomsMap.has(activeRoomId)) {
    const currentRoom = roomsMap.get(activeRoomId);
    renderInspectorSummary(currentRoom);
    if (
      !roomModal.classList.contains("hidden") &&
      modalRoomId.value === activeRoomId
    ) {
      syncModalWithRoomState(currentRoom, false);
    }
  }
}

// 4. Real-Time Automation Loop: Auto-Occupy on Reservation Start & Auto-Release on End
function startAutomationLoop() {
  if (automationTimer) clearInterval(automationTimer);
  automationTimer = setInterval(async () => {
    await runRoomAutomation();
    refreshAllViews();
  }, 5000);
}

async function runRoomAutomation() {
  if (isProcessingAutomation || !currentAuthUser || roomsMap.size === 0) return;
  isProcessingAutomation = true;

  try {
    const now = Date.now();

    for (const def of SECOND_FLOOR_ROOMS) {
      const room = roomsMap.get(def.roomId);
      if (!room) continue;

      let needsUpdate = false;
      let status = String(room.status || "AVAILABLE").toUpperCase();
      if (status === "RESERVED") status = "RESERVE";

      let ownerUid = room.ownerUid || null;
      let userUid = room.userUid || null;
      let userName = room.userName || "";
      let gradeAndSection = room.gradeAndSection || "";
      let purpose = room.purpose || "";
      let scheduleDate = room.scheduleDate || "";
      let startTimeMs = room.startTimeMs || null;
      let endTimeMs = room.endTimeMs || null;
      let durationMinutes = room.durationMinutes || null;

      let reservations = Array.isArray(room.reservations)
        ? [...room.reservations]
        : [];

      // Remove any expired reservations from queue
      const validReservations = reservations
        .filter((r) => r && Number(r.endTimeMs) > now)
        .sort((a, b) => Number(a.startTimeMs) - Number(b.startTimeMs));

      if (validReservations.length !== reservations.length) {
        reservations = validReservations;
        needsUpdate = true;
      }

      // Check if current OCCUPIED session has finished its duration
      if (status === "OCCUPIED" && endTimeMs && Number(endTimeMs) <= now) {
        status = "AVAILABLE";
        ownerUid = null;
        userUid = null;
        userName = "";
        gradeAndSection = "";
        purpose = "";
        scheduleDate = "";
        startTimeMs = null;
        endTimeMs = null;
        durationMinutes = null;
        needsUpdate = true;
      }

      // If room is not currently OCCUPIED, check if a reservation's start time has arrived
      if (status !== "OCCUPIED" && reservations.length > 0) {
        const dueIndex = reservations.findIndex(
          (r) => Number(r.startTimeMs) <= now && Number(r.endTimeMs) > now,
        );

        if (dueIndex !== -1) {
          const dueRes = reservations[dueIndex];
          reservations.splice(dueIndex, 1);

          status = "OCCUPIED";
          ownerUid = dueRes.ownerUid;
          userUid = dueRes.ownerUid;
          userName = dueRes.userName;
          gradeAndSection = dueRes.gradeAndSection;
          purpose = dueRes.purpose;
          scheduleDate = dueRes.date;
          startTimeMs = Number(dueRes.startTimeMs);
          endTimeMs = Number(dueRes.endTimeMs);
          durationMinutes = Math.round((endTimeMs - startTimeMs) / 60000);
          needsUpdate = true;
        } else if (status === "AVAILABLE") {
          status = "RESERVE";
          needsUpdate = true;
        }
      }

      // Ensure status is AVAILABLE if nothing is occupied and no reservations exist
      if (
        status !== "OCCUPIED" &&
        reservations.length === 0 &&
        status !== "AVAILABLE"
      ) {
        status = "AVAILABLE";
        ownerUid = null;
        userUid = null;
        userName = "";
        gradeAndSection = "";
        purpose = "";
        scheduleDate = "";
        startTimeMs = null;
        endTimeMs = null;
        durationMinutes = null;
        needsUpdate = true;
      }

      if (needsUpdate) {
        await updateDoc(doc(db, "rooms", room.roomId), {
          status,
          ownerUid,
          userUid,
          userName,
          gradeAndSection,
          purpose,
          scheduleDate,
          startTimeMs,
          endTimeMs,
          durationMinutes,
          reservations,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    console.error("Room automation sync warning:", err);
  } finally {
    isProcessingAutomation = false;
  }
}

// 5. Update Dashboard Statistics, SVG Circle Indicators & Room Highlights
function syncFloorMapAndStats() {
  const list = SECOND_FLOOR_ROOMS.map((def) => roomsMap.get(def.roomId)).filter(
    Boolean,
  );

  let available = 0;
  let occupied = 0;
  let reservedRoomsWithQueue = 0;

  list.forEach((room) => {
    const { effectiveStatus, upcomingReservations } =
      getEffectiveRoomState(room);

    if (effectiveStatus === "OCCUPIED") occupied++;
    else if (effectiveStatus === "AVAILABLE") available++;

    // Count room as having reservations if status is RESERVE OR it has upcoming reservations queued
    if (effectiveStatus === "RESERVE" || upcomingReservations.length > 0) {
      reservedRoomsWithQueue++;
    }

    const groupEl = blueprintCanvas.querySelector(
      `.map-room[data-room-id="${room.roomId}"]`,
    );
    if (!groupEl) return;

    const color = getStatusColor(effectiveStatus);
    const hitRect = groupEl.querySelector(".room-hit-area");
    const circle = groupEl.querySelector(".room-status-circle");
    const isSelected = activeRoomId === room.roomId;

    groupEl.classList.toggle("selected", isSelected);

    if (hitRect) {
      hitRect.setAttribute("fill", color);
      hitRect.setAttribute("fill-opacity", isSelected ? "0.38" : "0.2");
    }

    if (circle) {
      circle.setAttribute("fill", color);
    }
  });

  totalRoomsCount.textContent = list.length;
  availableRoomsCount.textContent = available;
  occupiedRoomsCount.textContent = occupied;
  reservedRoomsCount.textContent = reservedRoomsWithQueue;

  // Keep Reserved Overview Modal live if currently open
  if (
    reservedOverviewModal &&
    !reservedOverviewModal.classList.contains("hidden")
  ) {
    renderReservedOverviewList();
  }
}

// 6. Render Filterable Room Directory
function renderDirectory() {
  const query = roomSearchInput.value.toLowerCase().trim();
  const filter = statusFilter.value;

  const filtered = SECOND_FLOOR_ROOMS.map((def) =>
    roomsMap.get(def.roomId),
  ).filter((room) => {
    if (!room) return false;
    const { effectiveStatus, activeSession, upcomingReservations } =
      getEffectiveRoomState(room);

    const activeUser = activeSession?.userName || "";
    const activePurpose = activeSession?.purpose || "";
    const resMatch = upcomingReservations.some(
      (r) =>
        (r.userName || "").toLowerCase().includes(query) ||
        (r.purpose || "").toLowerCase().includes(query),
    );

    const matchesSearch =
      !query ||
      room.roomNumber.toLowerCase().includes(query) ||
      room.label.toLowerCase().includes(query) ||
      activePurpose.toLowerCase().includes(query) ||
      activeUser.toLowerCase().includes(query) ||
      resMatch;

    const matchesStatus = filter === "ALL" || effectiveStatus === filter;
    return matchesSearch && matchesStatus;
  });

  roomsListContainer.innerHTML = "";

  if (filtered.length === 0) {
    roomsListContainer.innerHTML =
      "<p class='loading-text'>No rooms match your filter.</p>";
    return;
  }

  filtered.forEach((room) => {
    const { effectiveStatus, activeSession, upcomingReservations } =
      getEffectiveRoomState(room);
    const badgeLabel =
      effectiveStatus === "RESERVE" ? "RESERVED" : effectiveStatus;

    const card = document.createElement("div");
    card.className = `dir-item ${activeRoomId === room.roomId ? "selected" : ""}`;
    card.innerHTML = `
      <div class="dir-item-top">
        <strong>${room.label}</strong>
        <span class="badge ${getStatusBadgeClass(effectiveStatus)}">${badgeLabel}</span>
      </div>
      <small>Room ${room.roomNumber}</small>
      ${
        activeSession
          ? `<small style="color:#b91c1c;font-weight:600;margin-top:0.2rem;">${activeSession.purpose} (until ${formatTime12Hr(activeSession.endTimeMs)})</small>
             <small>By: ${activeSession.userName}</small>`
          : ""
      }
      ${
        upcomingReservations.length > 0
          ? `<small style="color:#a16207;font-weight:600;margin-top:0.2rem;">${upcomingReservations.length} upcoming reservation(s)</small>`
          : ""
      }
    `;
    card.addEventListener("click", () => openRoomModal(room.roomId));
    roomsListContainer.appendChild(card);
  });
}

roomSearchInput.addEventListener("input", renderDirectory);
statusFilter.addEventListener("change", renderDirectory);

// Helper to render reservation items (used in both Right Panel & Modal)
function renderReservationsListHTML(
  roomId,
  reservations,
  containerEl,
  allowCancel = false,
) {
  containerEl.innerHTML = "";

  if (!reservations || reservations.length === 0) {
    containerEl.innerHTML =
      '<p class="empty-schedule-text">No scheduled reservations.</p>';
    return;
  }

  reservations.forEach((res) => {
    const isResOwner = currentAuthUser && res.ownerUid === currentAuthUser.uid;
    const item = document.createElement("div");
    item.className = "res-card";

    item.innerHTML = `
      <div class="res-card-info">
        <strong>${formatReadableDate(res.date)} • ${formatRangeDisplay(res.startTimeMs, res.endTimeMs)}</strong>
        <span>${res.purpose}</span>
        <small>${res.userName} (${res.gradeAndSection || "—"})</small>
      </div>
      ${
        allowCancel && isResOwner
          ? `<button type="button" class="btn-cancel-res" data-res-id="${res.id}">Cancel</button>`
          : ""
      }
    `;

    if (allowCancel && isResOwner) {
      const cancelBtn = item.querySelector(".btn-cancel-res");
      cancelBtn.addEventListener("click", () =>
        handleCancelReservation(roomId, res.id),
      );
    }

    containerEl.appendChild(item);
  });
}

// Right Panel Summary
function renderInspectorSummary(room) {
  noRoomSelected.classList.add("hidden");
  selectedRoomDetails.classList.remove("hidden");

  const { effectiveStatus, activeSession, upcomingReservations } =
    getEffectiveRoomState(room);
  const badgeLabel =
    effectiveStatus === "RESERVE" ? "RESERVED" : effectiveStatus;

  detailRoomName.textContent = formatRoomHeading(room);
  detailRoomType.textContent = `Room ID: ${room.roomId}`;
  detailStatusBadge.textContent = badgeLabel;
  detailStatusBadge.className = `badge ${getStatusBadgeClass(effectiveStatus)}`;

  detailStatusText.textContent = badgeLabel;

  if (activeSession) {
    detailUserName.textContent = activeSession.userName || "—";
    detailGradeSection.textContent = activeSession.gradeAndSection || "—";
    detailPurpose.textContent = activeSession.purpose || "—";
    detailDate.textContent = formatReadableDate(
      activeSession.scheduleDate || activeSession.startTimeMs,
    );
    detailTimeRange.textContent = formatRangeDisplay(
      activeSession.startTimeMs,
      activeSession.endTimeMs,
    );
  } else {
    detailUserName.textContent = "—";
    detailGradeSection.textContent = "—";
    detailPurpose.textContent = "—";
    detailDate.textContent = "—";
    detailTimeRange.textContent = "—";
  }

  renderReservationsListHTML(
    room.roomId,
    upcomingReservations,
    inspectorReservationsList,
    true,
  );
}

reopenModalBtn.addEventListener("click", () => {
  if (activeRoomId) {
    openRoomModal(activeRoomId);
  }
});

// 7. Room Details Modal, Mode Switching & Conflict Validation
function setModalAlert(message, type = "error") {
  modalAlert.textContent = message;
  modalAlert.className = `modal-alert ${type}`;
  modalAlert.classList.remove("hidden");
}

function clearModalAlert() {
  modalAlert.textContent = "";
  modalAlert.className = "modal-alert hidden";
}

function clearFormErrors() {
  [
    "purposeError",
    "dateError",
    "startTimeError",
    "endTimeError",
    "durationError",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  [modalPurpose, modalReserveDate, modalStartTime, modalEndTime].forEach((el) =>
    el?.classList.remove("input-invalid"),
  );
}

function updateOccupiedEndPreview() {
  const mins = parseInt(modalDurationSelect.value || "60", 10);
  const endMs = Date.now() + mins * 60000;
  occupiedEndPreview.textContent = `Auto-releases at: ${formatReadableDate(endMs)} • ${formatTime12Hr(endMs)}`;
}

function updateModeVisibility() {
  const mode = modalStatusSelect.value;
  if (mode === "OCCUPIED") {
    reserveScheduleFields.classList.add("hidden");
    occupiedDurationFields.classList.remove("hidden");
    modalOccupiedDate.value = getTodayDateString();
    updateOccupiedEndPreview();
    saveRoomBtn.textContent = "Occupy Room Now";
  } else {
    reserveScheduleFields.classList.remove("hidden");
    occupiedDurationFields.classList.add("hidden");
    saveRoomBtn.textContent = "Confirm Reservation";
  }
}

modalStatusSelect.addEventListener("change", () => {
  clearModalAlert();
  clearFormErrors();
  updateModeVisibility();
});

modalDurationSelect.addEventListener("change", updateOccupiedEndPreview);

function syncModalWithRoomState(room, resetInputs = true) {
  const { effectiveStatus, activeSession, upcomingReservations } =
    getEffectiveRoomState(room);
  const badgeLabel =
    effectiveStatus === "RESERVE" ? "RESERVED" : effectiveStatus;

  modalCurrentStatusBadge.textContent = badgeLabel;
  modalCurrentStatusBadge.className = `badge ${getStatusBadgeClass(effectiveStatus)}`;

  modalAutoUserName.value = getAccountUsername();
  modalAutoGradeSection.value = getAccountTypeDisplay();

  const isProf = isProfessorUser();

  if (professorSectionGroup) {
    professorSectionGroup.classList.remove("hidden");
  }

  if (professorSectionLabel) {
    professorSectionLabel.textContent = isProf
      ? "Handled Section (Professor) *"
      : "Grade & Section";
  }

  if (modalProfessorSection) {
    if (isProf) {
      modalProfessorSection.readOnly = false;
      modalProfessorSection.disabled = false;
      modalProfessorSection.placeholder = "e.g., BSCPE 1A";
      if (resetInputs) {
        modalProfessorSection.value = "";
        modalProfessorSection.classList.remove("input-invalid");
        const errEl = document.getElementById("professorSectionError");
        if (errEl) errEl.textContent = "";
      }
    } else {
      modalProfessorSection.value =
        String(currentUserData?.gradeAndSection || "").trim() || "";
      modalProfessorSection.placeholder = "Grade & Section";
      modalProfessorSection.readOnly = true;
      modalProfessorSection.disabled = true;
      modalProfessorSection.classList.remove("input-invalid");
      const errEl = document.getElementById("professorSectionError");
      if (errEl) errEl.textContent = "";
    }
  }

  // Render upcoming reservations with Cancel button for owner
  modalResCount.textContent = upcomingReservations.length;
  renderReservationsListHTML(
    room.roomId,
    upcomingReservations,
    modalReservationsList,
    true,
  );

  // Configure OCCUPIED vs RESERVE options
  const occupyOption = modalStatusSelect.querySelector(
    'option[value="OCCUPIED"]',
  );
  const isOccupiedNow = effectiveStatus === "OCCUPIED" && activeSession;
  const isOccupiedOwner =
    isOccupiedNow &&
    currentAuthUser &&
    activeSession.ownerUid === currentAuthUser.uid;

  if (isOccupiedNow) {
    activeRoomSummaryBox.classList.remove("hidden");
    modalInfoUserName.textContent = activeSession.userName || "—";
    modalInfoGradeSection.textContent = activeSession.gradeAndSection || "—";
    modalInfoPurpose.textContent = activeSession.purpose || "—";
    modalInfoTimeRange.textContent = `${formatReadableDate(activeSession.scheduleDate || activeSession.startTimeMs)} • ${formatRangeDisplay(activeSession.startTimeMs, activeSession.endTimeMs)}`;

    // Room is currently occupied -> User can STILL reserve future time slots!
    if (occupyOption) occupyOption.disabled = true;
    modalStatusSelect.value = "RESERVE";

    if (isOccupiedOwner) {
      releaseRoomBtn.classList.remove("hidden");
    } else {
      releaseRoomBtn.classList.add("hidden");
    }
  } else {
    activeRoomSummaryBox.classList.add("hidden");
    releaseRoomBtn.classList.add("hidden");
    if (occupyOption) occupyOption.disabled = false;
  }

  if (resetInputs) {
    clearModalAlert();
    clearFormErrors();
    modalPurpose.value = "";
    modalStatusSelect.value = "RESERVE";

    const todayStr = getTodayDateString();
    modalReserveDate.min = todayStr;
    modalReserveDate.value = todayStr;
    modalOccupiedDate.value = todayStr;
    modalStartTime.value = getCurrentTimeInputString(15);
    modalEndTime.value = getCurrentTimeInputString(75);
  }

  updateModeVisibility();
}

function openRoomModal(roomId) {
  const room = roomsMap.get(roomId);
  if (!room) return;

  activeRoomId = roomId;
  syncFloorMapAndStats();
  renderDirectory();
  renderInspectorSummary(room);

  modalRoomId.value = room.roomId;
  modalRoomNumber.value = room.roomNumber;
  modalRoomIdLabel.textContent = `ROOM ID: ${room.roomId}`;
  modalRoomTitle.textContent = formatRoomHeading(room);

  syncModalWithRoomState(room, true);
  roomModal.classList.remove("hidden");
}

function closeRoomModal() {
  roomModal.classList.add("hidden");
  clearModalAlert();
  clearFormErrors();
}

closeModalBtn.addEventListener("click", closeRoomModal);
cancelModalBtn.addEventListener("click", closeRoomModal);

roomModal.addEventListener("click", (e) => {
  if (e.target === roomModal) {
    closeRoomModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !roomModal.classList.contains("hidden")) {
    closeRoomModal();
  }
});

// 8. Cancel an Upcoming Reservation (Owner Only)
async function handleCancelReservation(roomId, reservationId) {
  const room = roomsMap.get(roomId);
  if (!room || !currentAuthUser) return;

  const existing = Array.isArray(room.reservations) ? room.reservations : [];
  const target = existing.find((r) => r.id === reservationId);

  if (!target) return;
  if (target.ownerUid !== currentAuthUser.uid) {
    setModalAlert(
      "You can only cancel reservations created by your account.",
      "error",
    );
    return;
  }

  const updatedReservations = existing.filter((r) => r.id !== reservationId);
  const { activeSession } = getEffectiveRoomState(room);

  const nextStatus = activeSession
    ? "OCCUPIED"
    : updatedReservations.length > 0
      ? "RESERVE"
      : "AVAILABLE";

  try {
    await updateDoc(doc(db, "rooms", roomId), {
      status: nextStatus,
      reservations: updatedReservations,
      updatedAt: serverTimestamp(),
    });

    if (!roomModal.classList.contains("hidden")) {
      setModalAlert("Reservation cancelled.", "success");
    }
  } catch (error) {
    console.error("Failed to cancel reservation:", error);
    setModalAlert("Unable to cancel reservation. Please try again.", "error");
  }
}

// 9. End Active Occupancy Early (Owner Only)
releaseRoomBtn.addEventListener("click", async () => {
  clearModalAlert();

  const roomId = modalRoomId.value;
  const room = roomsMap.get(roomId);
  if (!roomId || !room || !currentAuthUser) return;

  const { activeSession, upcomingReservations } = getEffectiveRoomState(room);

  if (!activeSession || activeSession.ownerUid !== currentAuthUser.uid) {
    setModalAlert(
      "Access denied: Only the account currently occupying this room can end it early.",
      "error",
    );
    return;
  }

  releaseRoomBtn.disabled = true;
  saveRoomBtn.disabled = true;
  releaseRoomBtn.textContent = "Releasing...";

  try {
    const nextStatus =
      upcomingReservations.length > 0 ? "RESERVE" : "AVAILABLE";

    await updateDoc(doc(db, "rooms", roomId), {
      status: nextStatus,
      ownerUid: null,
      userUid: null,
      userName: "",
      gradeAndSection: "",
      purpose: "",
      scheduleDate: "",
      startTimeMs: null,
      endTimeMs: null,
      durationMinutes: null,
      timeIn: null,
      updatedAt: serverTimestamp(),
    });

    setModalAlert("Occupancy ended. Room released!", "success");
    setTimeout(() => {
      closeRoomModal();
    }, 550);
  } catch (error) {
    console.error("Failed to release room:", error);
    setModalAlert("Unable to release room. Check permissions.", "error");
  } finally {
    releaseRoomBtn.disabled = false;
    saveRoomBtn.disabled = false;
    releaseRoomBtn.textContent = "End Occupancy Now";
  }
});

// 10. Save RESERVE or OCCUPIED with Time-Overlap Check
roomDetailsForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearModalAlert();
  clearFormErrors();

  const roomId = modalRoomId.value;
  const room = roomsMap.get(roomId);
  if (!roomId || !room || !currentAuthUser) return;

  const mode = String(modalStatusSelect.value || "RESERVE").toUpperCase();
  const purpose = modalPurpose.value.trim();

  if (!purpose) {
    document.getElementById("purposeError").textContent =
      "Please select a purpose.";
    modalPurpose.classList.add("input-invalid");
    setModalAlert("Purpose is required.", "error");
    return;
  }

  const resolvedSection = getResolvedGradeAndSection(true);
  if (isProfessorUser() && !resolvedSection) {
    const errEl = document.getElementById("professorSectionError");
    if (errEl) {
      errEl.textContent = "Please enter the section handling this room.";
    }
    modalProfessorSection.classList.add("input-invalid");
    setModalAlert("Handled section is required for professors.", "error");
    return;
  }

  const now = Date.now();
  const { activeSession, upcomingReservations } = getEffectiveRoomState(room);

  // Build list of all busy time blocks (current active occupied + all upcoming reservations)
  const busyBlocks = [];
  if (activeSession && activeSession.endTimeMs) {
    busyBlocks.push({
      start: Number(activeSession.startTimeMs || now),
      end: Number(activeSession.endTimeMs),
      label: `Occupied by ${activeSession.userName} (${formatRangeDisplay(activeSession.startTimeMs, activeSession.endTimeMs)})`,
    });
  }
  upcomingReservations.forEach((r) => {
    busyBlocks.push({
      start: Number(r.startTimeMs),
      end: Number(r.endTimeMs),
      label: `Reserved by ${r.userName} on ${formatReadableDate(r.date)} (${formatRangeDisplay(r.startTimeMs, r.endTimeMs)})`,
    });
  });

  if (mode === "OCCUPIED") {
    if (activeSession) {
      setModalAlert(
        "This room is currently occupied. You can still reserve it for a later time!",
        "error",
      );
      return;
    }

    const durationMins = parseInt(modalDurationSelect.value || "60", 10);
    const startMs = now;
    const endMs = now + durationMins * 60000;

    // Check if immediate occupancy overlaps with an upcoming reservation
    const conflict = busyBlocks.find((b) => startMs < b.end && endMs > b.start);
    if (conflict) {
      setModalAlert(
        `Duration conflicts with an upcoming schedule: ${conflict.label}. Choose a shorter duration.`,
        "error",
      );
      return;
    }

    saveRoomBtn.disabled = true;
    saveRoomBtn.textContent = "Saving...";

    try {
      await updateDoc(doc(db, "rooms", roomId), {
        status: "OCCUPIED",
        ownerUid: currentAuthUser.uid,
        userUid: currentAuthUser.uid,
        userName: getAccountUsername(),
        gradeAndSection: resolvedSection,
        purpose,
        scheduleDate: getTodayDateString(),
        startTimeMs: startMs,
        endTimeMs: endMs,
        durationMinutes: durationMins,
        timeIn: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setModalAlert("Room is now OCCUPIED!", "success");
      setTimeout(() => {
        closeRoomModal();
      }, 550);
    } catch (error) {
      console.error("Failed to occupy room:", error);
      setModalAlert("Unable to save occupancy. Check connection.", "error");
    } finally {
      saveRoomBtn.disabled = false;
      updateModeVisibility();
    }
    return;
  }

  // MODE === "RESERVE"
  const dateVal = modalReserveDate.value;
  const startVal = modalStartTime.value;
  const endVal = modalEndTime.value;

  if (!dateVal) {
    document.getElementById("dateError").textContent = "Date is required.";
    modalReserveDate.classList.add("input-invalid");
    return;
  }
  if (!startVal) {
    document.getElementById("startTimeError").textContent =
      "Start time is required.";
    modalStartTime.classList.add("input-invalid");
    return;
  }
  if (!endVal) {
    document.getElementById("endTimeError").textContent =
      "End time is required.";
    modalEndTime.classList.add("input-invalid");
    return;
  }

  const startMs = parseDateTimeToMs(dateVal, startVal);
  const endMs = parseDateTimeToMs(dateVal, endVal);

  if (endMs <= startMs) {
    document.getElementById("endTimeError").textContent =
      "End time must be after start time.";
    modalEndTime.classList.add("input-invalid");
    setModalAlert("End time must be later than start time.", "error");
    return;
  }

  if (endMs <= now) {
    setModalAlert("Cannot reserve a schedule in the past.", "error");
    return;
  }

  // Overlap validation against current active occupancy & existing reservations
  const conflict = busyBlocks.find((b) => startMs < b.end && endMs > b.start);
  if (conflict) {
    setModalAlert(
      `Time slot is not available. Overlaps with: ${conflict.label}`,
      "error",
    );
    return;
  }

  const newReservation = {
    id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ownerUid: currentAuthUser.uid,
    userName: getAccountUsername(),
    gradeAndSection: resolvedSection,
    purpose,
    date: dateVal,
    startTimeMs: startMs,
    endTimeMs: endMs,
  };

  const nextReservations = [...upcomingReservations, newReservation].sort(
    (a, b) => Number(a.startTimeMs) - Number(b.startTimeMs),
  );

  // If reservation start time is right now or earlier (and room isn't occupied), occupy immediately
  const shouldOccupyNow = !activeSession && startMs <= now && endMs > now;

  saveRoomBtn.disabled = true;
  saveRoomBtn.textContent = "Reserving...";

  try {
    if (shouldOccupyNow) {
      await updateDoc(doc(db, "rooms", roomId), {
        status: "OCCUPIED",
        ownerUid: currentAuthUser.uid,
        userUid: currentAuthUser.uid,
        userName: getAccountUsername(),
        gradeAndSection: resolvedSection,
        purpose,
        scheduleDate: dateVal,
        startTimeMs: startMs,
        endTimeMs: endMs,
        durationMinutes: Math.round((endMs - startMs) / 60000),
        reservations: upcomingReservations,
        timeIn: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, "rooms", roomId), {
        status: activeSession ? "OCCUPIED" : "RESERVE",
        reservations: nextReservations,
        updatedAt: serverTimestamp(),
      });
    }

    setModalAlert("Reservation confirmed!", "success");
    setTimeout(() => {
      closeRoomModal();
    }, 550);
  } catch (error) {
    console.error("Failed to save reservation:", error);
    setModalAlert("Unable to save reservation. Check connection.", "error");
  } finally {
    saveRoomBtn.disabled = false;
    updateModeVisibility();
  }
});

// ==========================================================================
// CLICKABLE STAT CARDS & RESERVED ROOMS OVERVIEW MODAL LOGIC
// ==========================================================================
function renderReservedOverviewList() {
  if (!allReservedRoomsContainer) return;
  allReservedRoomsContainer.innerHTML = "";

  const reservedEntries = [];

  SECOND_FLOOR_ROOMS.forEach((def) => {
    const room = roomsMap.get(def.roomId);
    if (!room) return;
    const { effectiveStatus, upcomingReservations } =
      getEffectiveRoomState(room);

    upcomingReservations.forEach((res) => {
      reservedEntries.push({
        room,
        effectiveStatus,
        res,
      });
    });
  });

  // Sort chronologically by start time
  reservedEntries.sort(
    (a, b) => Number(a.res.startTimeMs) - Number(b.res.startTimeMs),
  );

  if (reservedEntries.length === 0) {
    allReservedRoomsContainer.innerHTML =
      '<p class="empty-schedule-text">No rooms are currently reserved.</p>';
    return;
  }

  reservedEntries.forEach(({ room, effectiveStatus, res }) => {
    const isResOwner = currentAuthUser && res.ownerUid === currentAuthUser.uid;
    const statusNote =
      effectiveStatus === "OCCUPIED"
        ? '<span class="badge badge-occupied">CURRENTLY OCCUPIED</span>'
        : '<span class="badge badge-reserved">RESERVED</span>';

    const card = document.createElement("div");
    card.className = "reserved-overview-item";
    card.innerHTML = `
      <div class="reserved-overview-top">
        <strong>${formatRoomHeading(room)}</strong>
        ${statusNote}
      </div>
      <div class="reserved-overview-details">
        <span><strong>Date:</strong> ${formatReadableDate(res.date)}</span>
        <span><strong>Time:</strong> ${formatRangeDisplay(res.startTimeMs, res.endTimeMs)}</span>
        <span><strong>Purpose:</strong> ${res.purpose}</span>
        <span><strong>Reserved By:</strong> ${res.userName} (${res.gradeAndSection || "—"})</span>
      </div>
      <div class="reserved-overview-actions">
        <button type="button" class="btn-view-on-map">Inspect Room</button>
        ${
          isResOwner
            ? `<button type="button" class="btn-cancel-res">Cancel Reservation</button>`
            : ""
        }
      </div>
    `;

    card.querySelector(".btn-view-on-map").addEventListener("click", () => {
      closeReservedOverviewModal();
      openRoomModal(room.roomId);
    });

    if (isResOwner) {
      card
        .querySelector(".btn-cancel-res")
        .addEventListener("click", async () => {
          await handleCancelReservation(room.roomId, res.id);
          renderReservedOverviewList();
        });
    }

    allReservedRoomsContainer.appendChild(card);
  });
}

function openReservedOverviewModal() {
  renderReservedOverviewList();
  reservedOverviewModal.classList.remove("hidden");
}

function closeReservedOverviewModal() {
  reservedOverviewModal.classList.add("hidden");
}

if (statReservedCard) {
  statReservedCard.addEventListener("click", openReservedOverviewModal);
  statReservedCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openReservedOverviewModal();
    }
  });
}

// Optional quick-filter when clicking Total, Available, or Occupied cards
function jumpToDirectoryWithFilter(filterValue) {
  statusFilter.value = filterValue;
  renderDirectory();
  document
    .getElementById("directorySection")
    ?.scrollIntoView({ behavior: "smooth" });
}

statTotalCard?.addEventListener("click", () =>
  jumpToDirectoryWithFilter("ALL"),
);
statAvailableCard?.addEventListener("click", () =>
  jumpToDirectoryWithFilter("AVAILABLE"),
);
statOccupiedCard?.addEventListener("click", () =>
  jumpToDirectoryWithFilter("OCCUPIED"),
);

closeReservedOverviewBtn?.addEventListener("click", closeReservedOverviewModal);
doneReservedOverviewBtn?.addEventListener("click", closeReservedOverviewModal);
reservedOverviewModal?.addEventListener("click", (e) => {
  if (e.target === reservedOverviewModal) {
    closeReservedOverviewModal();
  }
});
