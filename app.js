const stages = [
  "Request received",
  "Files received",
  "Metadata checking",
  "Quality control",
  "Analysis ongoing",
  "Review and validation",
  "Report generation",
  "Completed",
];

const statuses = ["In progress", "Needs input", "On hold", "Delayed", "Completed"];
const priorities = ["High", "Medium", "Routine"];
const giuLabName = "Genomics and Innovation Unit";
const legacyGiuLabName = "Genomics Informatics Unit";
const laboratories = [
  "NRL Dengue and Other Arboviruses",
  "NRL Influenza and Other Respiratory Viruses",
  "NRL Rotavirus and Other Enteric Viruses",
  "NRL Measles, Rubella and Other Exanthems",
  "NRL Polio and Other Enteroviruses",
  "Routine Diagnostics (RDS)",
  "HIV",
];
const requestUnits = [giuLabName, ...laboratories];
const legacyLabNameMap = new Map([
  [legacyGiuLabName, giuLabName],
  ["National Reference Laboratory for Dengue and Other Arboviruses", laboratories[0]],
  ["National Reference Laboratory for Influenza and Other Respiratory Viruses", laboratories[1]],
  ["National Rotavirus Laboratory", laboratories[2]],
  ["National Reference Laboratory for Measles, Rubella, and Other Exanthems", laboratories[3]],
  ["National Reference Laboratory for Polio and Other Enteroviruses", laboratories[4]],
  ["National Reference Laboratory for HIV/AIDS and Other Sexually Transmitted Infections", laboratories[6]],
]);
const labColorClassMap = new Map([
  [laboratories[0], "lab-dengue"],
  [laboratories[1], "lab-influenza"],
  [laboratories[2], "lab-rotavirus"],
  [laboratories[3], "lab-measles"],
  [laboratories[4], "lab-polio"],
  [laboratories[5], "lab-default"],
  [laboratories[6], "lab-hiv"],
]);
const diseasePrograms = [
  "Dengue",
  "Other Arboviruses",
  "Influenza",
  "Other Respiratory Viruses",
  "Measles",
  "Rubella",
  "Other Exanthems",
  "Polio",
  "Other Enteroviruses",
  "Rotavirus",
  "HIV/AIDS",
  "Other Sexually Transmitted Infections",
];
const staffOptions = [
  "GIU - Marlon",
  "GIU - Bea",
  "GIU - Sharlene",
  "GIU - Iona",
  "GIU - Kim",
];
const assistanceOptions = [
  "Sequencing analysis",
  "Sequencing preparation",
  "Assay optimization",
  "PCR troubleshooting",
  "Reagent verification",
  "Staff orientation",
  "Training",
  "Others",
];
const storageKey = "giu-nrl-status-tracker";
const requesterCacheKey = "giu-requester-details-cache";
const userCacheKey = "giu-nrl-user-manager-cache";
const lastViewedKey = "giu-nrl-last-viewed";
const requestPageSize = 4;
let previousLastViewed = localStorage.getItem(lastViewedKey) || "";

function displayLabName(lab) {
  const normalizedLab = (lab || "").trim();
  return legacyLabNameMap.get(normalizedLab) || normalizedLab;
}

const sampleRequests = [
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-001",
    lab: laboratories[1],
    program: "Influenza",
    project: "WGS analysis for May surveillance batch",
    stage: "Quality control",
    status: "In progress",
    priority: "High",
    assignee: "GIU - Marlon",
    received: "2026-05-13",
    target: "2026-05-29",
    updated: "2026-05-25",
    notes: "FASTQ files received. QC summary is being reviewed for low-depth samples.",
    nextStep: "Confirm sample exclusions with the NRL before assembly and lineage analysis.",
    requisitionerName: "Influenza NRL focal person",
    requisitionerSection: laboratories[1],
    requiredAssistance: "Sequencing analysis",
  },
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-002",
    lab: laboratories[0],
    program: "Other Arboviruses",
    project: "Phylogenetic analysis support",
    stage: "Analysis ongoing",
    status: "In progress",
    priority: "Medium",
    assignee: "GIU - Kim",
    received: "2026-05-09",
    target: "2026-05-30",
    updated: "2026-05-24",
    notes: "Reference dataset curated. Tree building is underway with updated metadata labels.",
    nextStep: "Generate annotated tree and send draft interpretation for review.",
    requisitionerName: "Arbovirus surveillance team",
    requisitionerSection: laboratories[0],
    requiredAssistance: "Sequencing analysis",
  },
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-003",
    lab: laboratories[0],
    program: "Dengue",
    project: "Serotype confirmation sequencing run",
    stage: "Metadata checking",
    status: "Needs input",
    priority: "High",
    assignee: "GIU - Kim",
    received: "2026-05-18",
    target: "2026-05-27",
    updated: "2026-05-25",
    notes: "Sample sheet has mismatched collection dates for six records.",
    nextStep: "Await corrected metadata file from the NRL focal person.",
    requisitionerName: "Dengue NRL focal person",
    requisitionerSection: laboratories[0],
    requiredAssistance: "PCR troubleshooting",
  },
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-004",
    lab: laboratories[4],
    program: "Enteric viruses",
    project: "Protocol consultation for amplicon sequencing",
    stage: "Review and validation",
    status: "On hold",
    priority: "Routine",
    assignee: "GIU - Sharlene",
    received: "2026-05-02",
    target: "2026-05-31",
    updated: "2026-05-22",
    notes: "Draft workflow reviewed. Hold requested while lab finalizes reagent availability.",
    nextStep: "Resume once updated reagent list and planned batch size are available.",
    requisitionerName: "Enterovirus laboratory staff",
    requisitionerSection: laboratories[3],
    requiredAssistance: "Assay optimization",
  },
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-005",
    lab: laboratories[3],
    program: "Measles/Rubella",
    project: "Monthly genotyping report",
    stage: "Report generation",
    status: "Delayed",
    priority: "Medium",
    assignee: "GIU - Bea",
    received: "2026-05-06",
    target: "2026-05-23",
    updated: "2026-05-25",
    notes: "Analysis complete. Report delayed pending final validation comments.",
    nextStep: "Incorporate validator comments and publish final PDF.",
    requisitionerName: "Exanthems reporting team",
    requisitionerSection: laboratories[2],
    requiredAssistance: "Sequencing analysis",
  },
  {
    id: crypto.randomUUID(),
    displayId: "GIU-2026-006",
    lab: laboratories[2],
    program: "Rotavirus",
    project: "Variant surveillance summary",
    stage: "Completed",
    status: "Completed",
    priority: "Routine",
    assignee: "GIU - Iona",
    received: "2026-05-01",
    target: "2026-05-20",
    updated: "2026-05-20",
    notes: "Final report transmitted to laboratory focal person.",
    nextStep: "Archive analysis files and include in monthly GIU accomplishment summary.",
    requisitionerName: "Rotavirus laboratory staff",
    requisitionerSection: laboratories[4],
    requiredAssistance: "Reagent verification",
  },
];

let requests = [];
let activeView = "queue";
let currentPage = 1;
let metricFilter = "all";
let supabaseClient = null;
let currentUser = null;
let currentSession = null;
let cachedAccessToken = "";
let currentProfile = null;
let syncTimer = null;
let isSyncing = false;
let profileError = "";
let suggestedDisplayId = "";
let editingRequestUpdatedAt = "";
let originalDisplayId = "";
let newRequestId = "";
let profileNoticeShownForUser = "";
let authMode = "sign-in";
let authActionPending = false;
let signInPending = false;
let signOutNoticeTimer;
let successToastTimer;
let passwordRecoveryPending = false;

const els = {
  activeCount: document.querySelector("#activeCount"),
  holdCount: document.querySelector("#holdCount"),
  doneCount: document.querySelector("#doneCount"),
  signInLanding: document.querySelector("#signInLanding"),
  landingSignIn: document.querySelector("#landingSignIn"),
  landingSignInMessage: document.querySelector("#landingSignInMessage"),
  landingCreateAccount: document.querySelector("#landingCreateAccount"),
  summaryGrid: document.querySelector("#summaryGrid"),
  metricButtons: document.querySelectorAll("[data-metric-filter]"),
  workspace: document.querySelector("#workspace"),
  resultCount: document.querySelector("#resultCount"),
  queueList: document.querySelector("#queueList"),
  nrlBoard: document.querySelector("#nrlBoard"),
  paginationControls: document.querySelector("#paginationControls"),
  detailDialog: document.querySelector("#requestDetailDialog"),
  detailTitle: document.querySelector("#detailTitle"),
  detailBody: document.querySelector("#detailBody"),
  detailEdit: document.querySelector("#detailEdit"),
  closeDetailDialog: document.querySelector("#closeDetailDialog"),
  closeDetailSummary: document.querySelector("#closeDetailSummary"),
  searchInput: document.querySelector("#searchInput"),
  labFilter: document.querySelector("#labFilter"),
  stageFilter: document.querySelector("#stageFilter"),
  statusFilter: document.querySelector("#statusFilter"),
  priorityFilter: document.querySelector("#priorityFilter"),
  clearFilters: document.querySelector("#clearFilters"),
  viewToggle: document.querySelector(".view-toggle"),
  queueView: document.querySelector("#queueView"),
  nrlView: document.querySelector("#nrlView"),
  newRequest: document.querySelector("#newRequest"),
  resetData: document.querySelector("#resetData"),
  syncBadge: document.querySelector("#syncBadge"),
  accountName: document.querySelector("#accountName"),
  accountInitials: document.querySelector("#accountInitials"),
  authButton: document.querySelector("#authButton"),
  manageUsers: document.querySelector("#manageUsers"),
  adminNote: document.querySelector("#adminNote"),
  patientInfoReminder: document.querySelector("#patientInfoReminder"),
  sessionInfo: document.querySelector("#sessionInfo"),
  toastRegion: document.querySelector("#toastRegion"),
  dialog: document.querySelector("#requestDialog"),
  form: document.querySelector("#requestForm"),
  dialogTitle: document.querySelector("#dialogTitle"),
  closeRequestDialog: document.querySelector("#closeRequestDialog"),
  cancelRequest: document.querySelector("#cancelRequest"),
  requestId: document.querySelector("#requestId"),
  displayId: document.querySelector("#displayId"),
  displayIdHelp: document.querySelector("#displayIdHelp"),
  displayIdError: document.querySelector("#displayIdError"),
  changeDisplayId: document.querySelector("#changeDisplayId"),
  labName: document.querySelector("#labName"),
  programName: document.querySelector("#programName"),
  projectName: document.querySelector("#projectName"),
  requisitionerName: document.querySelector("#requisitionerName"),
  requiredAssistance: document.querySelector("#requiredAssistance"),
  stageName: document.querySelector("#stageName"),
  stagePreview: document.querySelector("#stagePreview"),
  statusName: document.querySelector("#statusName"),
  priorityName: document.querySelector("#priorityName"),
  assigneeOptions: document.querySelector("#assigneeOptions"),
  assigneeError: document.querySelector("#assigneeError"),
  receivedDate: document.querySelector("#receivedDate"),
  targetDate: document.querySelector("#targetDate"),
  notesText: document.querySelector("#notesText"),
  nextStepText: document.querySelector("#nextStepText"),
  requestSaveMessage: document.querySelector("#requestSaveMessage"),
  deleteRequest: document.querySelector("#deleteRequest"),
  saveRequest: document.querySelector("#saveRequest"),
  userDialog: document.querySelector("#userDialog"),
  userForm: document.querySelector("#userForm"),
  userList: document.querySelector("#userList"),
  userMessage: document.querySelector("#userMessage"),
  refreshUsers: document.querySelector("#refreshUsers"),
  approveAllUsers: document.querySelector("#approveAllUsers"),
  closeUserDialog: document.querySelector("#closeUserDialog"),
  cancelUsers: document.querySelector("#cancelUsers"),
  authDialog: document.querySelector("#authDialog"),
  authForm: document.querySelector("#authForm"),
  authSubmit: document.querySelector("#authSubmit"),
  authPasswordField: document.querySelector("#authPasswordField"),
  authPasswordLabel: document.querySelector("#authPasswordLabel"),
  authPasswordHint: document.querySelector("#authPasswordHint"),
  authSignInLinks: document.querySelector("#authSignInLinks"),
  signInLoader: document.querySelector("#signInLoader"),
  signInLoaderTitle: document.querySelector("#signInLoaderTitle"),
  signInProgress: document.querySelector("#signInProgress"),
  closeAuthDialog: document.querySelector("#closeAuthDialog"),
  cancelAuth: document.querySelector("#cancelAuth"),
  authTitle: document.querySelector("#authTitle"),
  authCopy: document.querySelector("#authCopy"),
  authModeCreate: document.querySelector("#authModeCreate"),
  authNameLabel: document.querySelector("#authNameLabel"),
  authName: document.querySelector("#authName"),
  authEmail: document.querySelector("#authEmail"),
  authPassword: document.querySelector("#authPassword"),
  authPasswordToggle: document.querySelector("#authPasswordToggle"),
  authConfirmPasswordLabel: document.querySelector("#authConfirmPasswordLabel"),
  authConfirmPassword: document.querySelector("#authConfirmPassword"),
  authMessage: document.querySelector("#authMessage"),
  forgotPassword: document.querySelector("#forgotPassword"),
};

const authViews = {
  "sign-in": {
    title: "GIU Tracker Sign In",
    copy: "Use your registered email and password.",
    action: "Sign in",
    submit: passwordSignIn,
  },
  create: {
    title: "Create account",
    copy: "Confirm your email if prompted, then wait for a GIU administrator to approve your access.",
    action: "Create account",
    pending: "Creating your account…",
    submit: createAccount,
  },
  recover: {
    title: "Reset your password",
    copy: "Enter the email address registered to your account.",
    action: "Send reset link",
    pending: "Sending reset link…",
    submit: resetPassword,
  },
  reset: {
    title: "Set a new password",
    copy: "Choose a new password for your GIU Tracker account.",
    action: "Save new password",
    pending: "Saving your password…",
    submit: saveNewPassword,
  },
  "check-email": { title: "Check your email" },
  "pending-approval": { title: "Awaiting GIU approval" },
};

initialize();

async function initialize() {
  document.querySelector("#retryStartup").addEventListener("click", () => window.location.reload());
  try {
    await prepareTracker();
    document.body.classList.remove("is-starting");
    if (!window.location.hash) window.scrollTo(0, 0);
  } catch {
    document.querySelector("#startupMessage").textContent = "The tracker couldn’t start. Check your connection and try again.";
    document.querySelector("#retryStartup").classList.remove("hidden");
  }
}

async function prepareTracker() {
  localStorage.setItem(lastViewedKey, new Date().toISOString());
  fillSelect(els.stageName, stages);
  fillSelect(els.statusName, statuses);
  fillSelect(els.priorityName, priorities);
  fillSelect(els.labName, requestUnits);
  fillSelect(els.programName, diseasePrograms);
  renderAssigneeOptions();
  fillSelect(els.requiredAssistance, assistanceOptions);
  els.requiredAssistance.insertAdjacentHTML(
    "afterbegin",
    '<option value="">Select assistance type</option>'
  );
  els.requiredAssistance.value = "";
  bindEvents();
  await initializeDataSource();
  render();
}

function bindEvents() {
  [els.searchInput, els.labFilter, els.stageFilter, els.statusFilter, els.priorityFilter].forEach((el) => {
    el.addEventListener("input", () => {
      resetCurrentPage();
      render();
    });
  });

  els.clearFilters.addEventListener("click", () => {
    els.searchInput.value = "";
    els.labFilter.value = "All";
    els.stageFilter.value = "All";
    els.statusFilter.value = "All";
    els.priorityFilter.value = "All";
    metricFilter = "all";
    resetCurrentPage();
    render();
  });

  els.metricButtons.forEach((button) => {
    button.addEventListener("click", () => applyMetricFilter(button.dataset.metricFilter));
  });

  els.queueView.addEventListener("click", () => switchView("queue"));
  els.nrlView.addEventListener("click", () => switchView("nrl"));
  els.paginationControls.addEventListener("click", handlePaginationClick);
  els.newRequest.addEventListener("click", openNewRequest);
  els.resetData.addEventListener("click", resetData);
  els.saveRequest.addEventListener("click", saveRequest);
  els.deleteRequest.addEventListener("click", deleteRequest);
  els.closeRequestDialog.addEventListener("click", closeRequestDialog);
  els.changeDisplayId.addEventListener("click", () => {
    els.displayId.readOnly = false;
    els.displayIdHelp.classList.remove("hidden");
    els.changeDisplayId.classList.add("hidden");
    els.displayId.focus();
    els.displayId.select();
  });
  els.displayId.addEventListener("input", () => setDisplayIdError());
  els.cancelRequest.addEventListener("click", closeRequestDialog);
  els.closeDetailDialog.addEventListener("click", closeRequestSummary);
  els.closeDetailSummary.addEventListener("click", closeRequestSummary);
  els.detailEdit.addEventListener("click", () => {
    const id = els.detailEdit.dataset.edit;
    closeRequestSummary();
    openExistingRequest(id);
  });
  els.manageUsers.addEventListener("click", openUserManager);
  els.refreshUsers.addEventListener("click", loadUserManager);
  els.approveAllUsers.addEventListener("click", approveAllReadyUsers);
  els.closeUserDialog.addEventListener("click", closeUserManager);
  els.cancelUsers.addEventListener("click", closeUserManager);
  els.authButton.addEventListener("click", handleAuthButton);
  els.landingSignIn.addEventListener("click", () => openAuthDialog("sign-in"));
  els.authPasswordToggle.addEventListener("click", () => {
    setAuthPasswordVisible(els.authPassword.type === "password");
  });
  els.landingCreateAccount.addEventListener("click", () => openAuthDialog("create"));
  els.authForm.addEventListener("submit", handleAuthSubmit);
  els.authDialog.addEventListener("cancel", (event) => {
    if (authActionPending) event.preventDefault();
  });
  els.authModeCreate.addEventListener("click", () => setAuthMode("create"));
  els.forgotPassword.addEventListener("click", () => setAuthMode("recover"));
  els.closeAuthDialog.addEventListener("click", closeAuthDialog);
  els.cancelAuth.addEventListener("click", () => {
    if (["create", "recover", "check-email"].includes(authMode)) {
      setAuthMode("sign-in");
    } else {
      closeAuthDialog();
    }
  });
  els.authDialog.addEventListener("close", () => {
    if (!els.authDialog.open) {
      els.authForm.reset();
      setAuthPasswordVisible(false);
    }
  });
  els.stageName.addEventListener("input", updateStagePreview);
  els.assigneeOptions.addEventListener("change", () => {
    if (selectedAssignees().length) clearAssigneeValidation();
  });
}

async function initializeDataSource() {
  const config = window.GIU_SUPABASE_CONFIG || {};
  if (!config.url || !config.anonKey) {
    const { protocol, hostname } = window.location;
    const localPreview = protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
    if (!localPreview) throw new Error("Tracker configuration is unavailable.");

    requests = loadLocalRequests();
    setMode("Demo mode", "Local browser storage");
    return;
  }

  if (!window.supabase) throw new Error("Supabase client script did not load.");

  passwordRecoveryPending = hasPasswordRecoveryRedirect();
  supabaseClient = window.supabase.createClient(config.url, config.anonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  });
  listenForAuthChanges();
  await finishAuthRedirect();
  const sessionResult = await withTimeout(
    supabaseClient.auth.getSession(),
    2500,
    "Supabase session check took too long."
  );
  currentSession = sessionResult.data?.session || null;
  cachedAccessToken = currentSession?.access_token || readStoredAccessToken();
  currentUser = currentSession?.user || null;
  if (hasPasswordRecoveryRedirect()) {
    passwordRecoveryPending = true;
  }
  // loadProfile repairs a missing profile after the first read.
  await loadProfile();
  await loadSupabaseRequests();
  setupPassiveSync();
  if (passwordRecoveryPending && currentSession) {
    openPasswordRecoveryDialog();
  }
}

function listenForAuthChanges() {
  supabaseClient.auth.onAuthStateChange(async (event, session) => {
    // Startup restores the session explicitly, and the password form handles its own sign-in.
    if (event === "INITIAL_SESSION" || (signInPending && event === "SIGNED_IN")) return;
    currentSession = session || null;
    cachedAccessToken = session?.access_token || "";
    currentUser = session?.user || null;
    if (event === "PASSWORD_RECOVERY") {
      passwordRecoveryPending = true;
      openPasswordRecoveryDialog();
    }
    await loadProfile();
    await loadSupabaseRequests();
    render();
  });
}

function clearSignedInState() {
  currentSession = null;
  cachedAccessToken = "";
  currentUser = null;
  currentProfile = null;
  profileError = "";
  profileNoticeShownForUser = "";
  requests = [];
  setMode("Sign in required", "Signed out");
  updateAccessControls();
  render();
}

function setupPassiveSync() {
  window.addEventListener("focus", syncFromSupabase);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncFromSupabase();
    }
  });

  if (syncTimer) window.clearInterval(syncTimer);
  syncTimer = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      syncFromSupabase();
    }
  }, 60000);
}

async function syncFromSupabase() {
  if (!supabaseClient || isSyncing || signInPending) return;
  if (!currentUser || !currentProfile || currentProfile.role === "pending") return;

  isSyncing = true;
  try {
    await loadSupabaseRequests();
    render();
  } finally {
    isSyncing = false;
  }
}

async function loadProfile() {
  profileError = "";

  if (!currentUser) {
    currentProfile = null;
    setMode("Sign in required", "Supabase connected");
    updateAccessControls();
    return;
  }

  const { data, error } = await fetchCurrentProfileDirect();

  if (error) {
    profileError = error.message;
    if (!currentProfile) {
      setMode("Profile error", error.message);
    }
  } else if (!data) {
    await ensurePendingProfile();
    const retry = await fetchCurrentProfileDirect();

    if (retry.data) {
      currentProfile = retry.data;
      const label = retry.data.role === "pending" ? "Pending approval" : retry.data.role === "nrl" ? displayLabName(retry.data.lab) : `${retry.data.role.toUpperCase()} view`;
      setMode(label, currentUser.email);
      if (retry.data.role === "pending" && profileNoticeShownForUser !== currentUser.id) {
        profileNoticeShownForUser = currentUser.id;
        showToast(
          "Account pending approval",
          "Your tracker profile was created. A GIU admin needs to assign your access.",
          "warning"
        );
      }
    } else {
      currentProfile = null;
      profileError = retry.error?.message || "No profile row was found for this signed-in user.";
      setMode("Profile setup needed", "Ask a GIU admin to check profile access");
      if (profileNoticeShownForUser !== currentUser.id) {
        profileNoticeShownForUser = currentUser.id;
        showToast(
          "Profile setup needed",
          "You signed in, but no tracker profile was found yet. Please wait for GIU approval.",
          "warning"
        );
      }
    }
  } else {
    currentProfile = data;
    const label = data.role === "pending" ? "Pending approval" : data.role === "nrl" ? displayLabName(data.lab) : `${data.role.toUpperCase()} view`;
    setMode(label, currentUser.email);
  }

  updateAccessControls();
}

async function fetchCurrentProfileDirect() {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken("No active Supabase session was found. Please sign in again.");
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token || !currentUser?.id) {
    return {
      data: null,
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const url = `${config.url}/rest/v1/profiles?select=id,full_name,lab,role&id=eq.${encodeURIComponent(currentUser.id)}&limit=1`;
    const response = await fetch(url, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: null,
        error: { message: body?.message || `Supabase returned ${response.status} while loading your profile.` },
      };
    }

    return { data: Array.isArray(body) ? body[0] || null : null, error: null };
  } catch (error) {
    return {
      data: null,
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to load your profile. Please retry, or sign out and sign back in if the app was idle."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function loadSupabaseRequests() {
  if (!currentUser || !currentProfile) {
    requests = [];
    return;
  }

  const { data, error } = await fetchRequestsDirect();

  if (error) {
    requests = [];
    setMode("Load error", error.message);
    return;
  }

  requests = data.map(fromSupabaseRow).map(mergeRequesterDetails);
}

async function fetchRequestsDirect() {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken("No active Supabase session was found. Please sign in again.");
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      data: null,
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 7000);

  try {
    const url = `${config.url}/rest/v1/giu_requests?select=*&order=updated_at.desc`;
    const response = await fetch(url, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: null,
        error: { message: body?.message || `Supabase returned ${response.status} while loading requests.` },
      };
    }

    return { data: body || [], error: null };
  } catch (error) {
    return {
      data: null,
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to load requests. Please retry, or sign out and sign back in if the app was idle."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function finishAuthRedirect() {
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const code = params.get("code");
  const errorDescription = params.get("error_description") || hashParams.get("error_description");
  const errorCode = params.get("error_code") || hashParams.get("error_code");
  const isRecoveryRedirect = params.get("type") === "recovery"
    || params.get("password_reset") === "1"
    || hashParams.get("type") === "recovery";

  if (errorDescription) {
    handleAuthRedirectError(errorDescription, errorCode);
    return;
  }

  if (!code) return;

  const { error } = await supabaseClient.auth.exchangeCodeForSession(code);
  if (error) {
    if (isRecoveryRedirect) {
      passwordRecoveryPending = false;
      handleAuthRedirectError(error.message);
    } else {
      setMode("Sign-in error", error.message);
    }
    return;
  }

  if (isRecoveryRedirect) {
    passwordRecoveryPending = true;
  }
  window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}`);
}

function handleAuthRedirectError(errorDescription = "", errorCode = "") {
  const message = friendlyAuthError(errorDescription, "reset");
  setMode("Password reset issue", message);
  window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}`);
  openAuthDialog("recover");
  setAuthMessage(message, "error");
}

function passwordResetRedirectUrl() {
  const url = new URL(`${window.location.origin}${window.location.pathname}`);
  url.searchParams.set("password_reset", "1");
  return url.toString();
}

function hasPasswordRecoveryRedirect() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  return searchParams.get("password_reset") === "1"
    || searchParams.get("type") === "recovery"
    || hashParams.get("type") === "recovery";
}

function openPasswordRecoveryDialog() {
  openAuthDialog("reset");
  setAuthMessage("Enter and confirm your new password.", "info");
}

function supabaseProjectRef() {
  const url = window.GIU_SUPABASE_CONFIG?.url || "";
  try {
    return new URL(url).hostname.split(".")[0] || "";
  } catch {
    return "";
  }
}

function readStoredAccessToken() {
  const projectRef = supabaseProjectRef();
  const preferredKeys = projectRef ? [`sb-${projectRef}-auth-token`] : [];
  const checkedKeys = new Set();

  const readKey = (key) => {
    checkedKeys.add(key);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return "";
      const parsed = JSON.parse(raw);
      return parsed?.access_token
        || parsed?.currentSession?.access_token
        || parsed?.session?.access_token
        || "";
    } catch {
      return "";
    }
  };

  for (const key of preferredKeys) {
    const token = readKey(key);
    if (token) return token;
  }

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || checkedKeys.has(key) || !key.includes("auth-token")) continue;
    const token = readKey(key);
    if (token) return token;
  }

  return "";
}

async function getAccessToken(message = "No active Supabase session was found. Please sign in again.") {
  const storedToken = currentSession?.access_token || cachedAccessToken || readStoredAccessToken();
  if (storedToken) {
    cachedAccessToken = storedToken;
    return { token: storedToken, error: null };
  }

  const sessionResult = await withTimeout(
    supabaseClient.auth.getSession(),
    2500,
    message
  );
  const session = sessionResult.data?.session || null;
  const token = session?.access_token || "";

  if (token) {
    currentSession = session;
    cachedAccessToken = token;
    currentUser = session.user || currentUser;
    return { token, error: null };
  }

  return {
    token: "",
    error: sessionResult.error || { message },
  };
}

function loadLocalRequests() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return sampleRequests.map(normalizeRequestLabels);

  try {
    return JSON.parse(saved).map(normalizeRequestLabels);
  } catch {
    return sampleRequests.map(normalizeRequestLabels);
  }
}

function persistLocal() {
  localStorage.setItem(storageKey, JSON.stringify(requests));
}

function readRequesterCache() {
  try {
    return JSON.parse(localStorage.getItem(requesterCacheKey) || "{}");
  } catch {
    return {};
  }
}

function writeRequesterCache(cache) {
  localStorage.setItem(requesterCacheKey, JSON.stringify(cache));
}

function cacheRequesterDetails(record) {
  const cache = readRequesterCache();
  const existing = cache[record.id] || {};
  cache[record.id] = {
    ...existing,
    requisitionerName: record.requisitionerName || "",
    requisitionerSection: record.requisitionerSection || "",
    requiredAssistance: record.requiredAssistance || "",
  };
  writeRequesterCache(cache);
}

function mergeRequesterDetails(record) {
  const cached = readRequesterCache()[record.id];
  if (!cached) return normalizeRequestLabels(record);

  return normalizeRequestLabels({
    ...record,
    requisitionerName: record.requisitionerName || cached.requisitionerName || "",
    requisitionerSection: record.requisitionerSection || cached.requisitionerSection || "",
    requiredAssistance: record.requiredAssistance || cached.requiredAssistance || "",
  });
}

function normalizeRequestLabels(record) {
  return {
    ...record,
    lab: displayLabName(record.lab),
    requisitionerSection: displayLabName(record.requisitionerSection || ""),
  };
}

function setMode(label, title = "") {
  const accountRoles = { "ADMIN view": "GIU administrator", "GIU view": "GIU staff" };
  els.syncBadge.textContent = accountRoles[label] ?? label;
  els.syncBadge.title = title;
}

function updateSessionInfo() {
  if (!els.sessionInfo) return;

  const viewedText = previousLastViewed
    ? `Last viewed ${formatDateTime(previousLastViewed)}`
    : "First view in this browser";

  if (!currentUser) {
    els.sessionInfo.textContent = viewedText;
    return;
  }

  const loginText = currentUser.last_sign_in_at
    ? `Last login ${formatDateTime(currentUser.last_sign_in_at)}`
    : "Last login just now";
  els.sessionInfo.textContent = `${currentUser.email} | ${loginText} | ${viewedText}`;
}

function showToast(title, message = "", type = "info") {
  if (!els.toastRegion) return;

  els.toastRegion.innerHTML = "";
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  const icon = type === "warning" || type === "signed-out" ? "!" : "+";
  toast.innerHTML = `
    <div class="toast-icon" aria-hidden="true">${icon}</div>
    <div class="toast-text">
      <strong>${escapeHtml(title)}</strong>
      ${message ? `<span>${escapeHtml(message)}</span>` : ""}
    </div>
  `;
  els.toastRegion.appendChild(toast);
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "toast-dismiss secondary";
  dismiss.setAttribute("aria-label", "Dismiss notification");
  dismiss.textContent = "×";
  dismiss.addEventListener("click", () => toast.remove());
  toast.appendChild(dismiss);
}

function setRequestSaveMessage(message = "", type = "info") {
  if (!els.requestSaveMessage) return;

  els.requestSaveMessage.textContent = message;
  els.requestSaveMessage.className = `form-message ${type}`;
  if (message && type === "error" && els.dialog.open) {
    els.requestSaveMessage.focus();
  }
}

function setAuthMessage(message = "", type = "info") {
  if (!els.authMessage) return;

  els.authMessage.textContent = message;
  els.authMessage.className = `form-message auth-alert ${type}`;
}

function canEditRequests() {
  return !supabaseClient || ["admin", "giu"].includes(currentProfile?.role);
}

function canDeleteRequests() {
  return !supabaseClient || currentProfile?.role === "admin";
}

function updateAccountIdentity() {
  const email = currentUser?.email ?? "";
  const profileName = currentProfile?.full_name?.trim();
  const name = currentUser ? profileName || email || "GIU account" : "";
  const initials = (profileName || email.split("@")[0]).split(/[\s._-]+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0].toUpperCase())
    .join("");

  els.accountName.textContent = name;
  els.accountName.classList.toggle("hidden", !currentUser);
  els.accountInitials.textContent = currentUser ? initials || "GIU" : "";
  els.accountInitials.classList.toggle("hidden", !currentUser);
}

function updateAccessControls() {
  const canEdit = canEditRequests();
  const showViewToggle = canEdit;
  const showSignInLanding = Boolean(supabaseClient && !currentUser);

  if (!showViewToggle && activeView !== "queue") {
    activeView = "queue";
  }

  document.body.classList.toggle("show-signin", showSignInLanding);
  els.signInLanding.classList.toggle("hidden", !showSignInLanding);
  els.summaryGrid.classList.toggle("hidden", showSignInLanding);
  els.workspace.classList.toggle("hidden", showSignInLanding);
  els.viewToggle.classList.toggle("hidden", !showViewToggle);
  els.queueView.classList.toggle("active", activeView === "queue");
  els.queueView.setAttribute("aria-pressed", String(activeView === "queue"));
  els.nrlView.classList.toggle("active", activeView === "nrl");
  els.nrlView.setAttribute("aria-pressed", String(activeView === "nrl"));
  els.newRequest.classList.toggle("hidden", !canEdit);
  els.resetData.classList.toggle("hidden", Boolean(supabaseClient));
  els.manageUsers.classList.toggle("hidden", currentProfile?.role !== "admin");
  els.adminNote.classList.toggle("hidden", currentProfile?.role !== "admin");
  els.patientInfoReminder?.classList.toggle("hidden", !canEdit);
  updateAccountIdentity();
  els.authButton.textContent = currentUser ? "Sign out" : "Sign in";
  els.authButton.classList.toggle("is-signed-in", Boolean(currentUser));
  els.authButton.classList.toggle("is-signed-out", !currentUser);
}

function render() {
  updateFilterOptions();
  updateAccessControls();
  updateSessionInfo();
  const filtered = getFilteredRequests();
  const sorted = sortRequestsForView(filtered);
  renderSummary();
  els.resultCount.textContent = resultCountText(sorted.length);

  if (activeView === "queue") {
    renderQueue(sorted);
  } else {
    renderNrlBoard(sorted);
  }
}

function getPagedItems(items) {
  const totalPages = Math.max(1, Math.ceil(items.length / requestPageSize));
  currentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const start = (currentPage - 1) * requestPageSize;
  return {
    pageItems: items.slice(start, start + requestPageSize),
    start,
    totalPages,
  };
}

function renderPagination(items) {
  if (!items.length || items.length <= requestPageSize) {
    els.paginationControls.classList.add("hidden");
    els.paginationControls.innerHTML = "";
    return;
  }

  const { start, totalPages } = getPagedItems(items);
  const end = Math.min(start + requestPageSize, items.length);
  els.paginationControls.classList.remove("hidden");
  els.paginationControls.innerHTML = `
    <span class="pagination-status">Showing ${start + 1}-${end} of ${items.length}</span>
    <div class="pagination-actions">
      <button class="secondary page-button" type="button" data-page-action="prev" ${currentPage === 1 ? "disabled" : ""}>Previous</button>
      <span class="pagination-page">Page ${currentPage} of ${totalPages}</span>
      <button class="secondary page-button" type="button" data-page-action="next" ${currentPage === totalPages ? "disabled" : ""}>Next</button>
    </div>
  `;
}

function handlePaginationClick(event) {
  const button = event.target.closest("[data-page-action]");
  if (!button) return;

  if (button.dataset.pageAction === "prev") {
    currentPage = Math.max(1, currentPage - 1);
  } else {
    currentPage += 1;
  }

  render();
  document.querySelector(".content-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetCurrentPage() {
  currentPage = 1;
}

function applyMetricFilter(filter) {
  metricFilter = metricFilter === filter ? "all" : filter;
  resetCurrentPage();
  render();
  document.querySelector(".content-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function matchesMetricFilter(item) {
  if (metricFilter === "active") return isActiveRequest(item);
  if (metricFilter === "hold") return item.status === "On hold" || item.status === "Needs input";
  if (metricFilter === "completed") return item.status === "Completed";
  return true;
}

function isActiveRequest(item) {
  return item.status !== "Completed" && item.status !== "On hold" && item.status !== "Needs input";
}

function metricFilterLabel() {
  const labels = {
    active: "active requests",
    hold: "on-hold or needs-input requests",
    completed: "completed requests",
  };
  return labels[metricFilter] || "";
}

function resultCountText(count) {
  const base = `Showing ${count} ${count === 1 ? "request" : "requests"}`;
  const label = metricFilterLabel();
  return label ? `${base} - ${label}` : base;
}

function updateFilterOptions() {
  const current = {
    lab: els.labFilter.value || "All",
    stage: els.stageFilter.value || "All",
    status: els.statusFilter.value || "All",
    priority: els.priorityFilter.value || "All",
  };

  fillSelect(els.labFilter, uniqueValues(requests.map((item) => item.lab)), "All");
  fillSelect(els.stageFilter, stages, "All");
  fillSelect(els.statusFilter, statuses, "All");
  fillSelect(els.priorityFilter, priorities, "All");

  els.labFilter.value = hasOption(els.labFilter, current.lab) ? current.lab : "All";
  els.stageFilter.value = current.stage;
  els.statusFilter.value = current.status;
  els.priorityFilter.value = current.priority;
}

function getFilteredRequests() {
  const query = els.searchInput.value.trim().toLowerCase();

  return requests.filter((item) => {
    const searchable = [item.displayId, item.lab, item.program, item.project, item.assignee, item.notes]
      .join(" ")
      .toLowerCase();

    return (
      (!query || searchable.includes(query)) &&
      matches(els.labFilter.value, item.lab) &&
      matches(els.stageFilter.value, item.stage) &&
      matches(els.statusFilter.value, item.status) &&
      matches(els.priorityFilter.value, item.priority) &&
      matchesMetricFilter(item)
    );
  });
}

function sortRequestsForView(items) {
  return activeView === "nrl" ? sortRequestsForNrlBoard(items) : sortRequestsForQueue(items);
}

function sortRequestsForQueue(items) {
  return [...items].sort(compareRequestIdDesc);
}

function sortRequestsForNrlBoard(items) {
  return [...items].sort((a, b) => {
    const labDiff = labSortIndex(a.lab) - labSortIndex(b.lab);
    if (labDiff) return labDiff;
    return compareRequestIdDesc(a, b);
  });
}

function compareRequestIdDesc(a, b) {
  const aYear = requestYear(a.displayId);
  const bYear = requestYear(b.displayId);
  if (aYear !== bYear) return bYear - aYear;

  const numberDiff = requestNumber(b.displayId) - requestNumber(a.displayId);
  if (numberDiff) return numberDiff;

  return String(b.displayId || "").localeCompare(String(a.displayId || ""));
}

function requestYear(displayId) {
  const match = /^GIU-(\d{4})-\d+$/i.exec(String(displayId || ""));
  return match ? Number(match[1]) : 0;
}

function requestNumber(displayId) {
  const match = /^GIU-\d{4}-(\d+)$/i.exec(String(displayId || ""));
  return match ? Number(match[1]) : 0;
}

function labSortIndex(lab) {
  const index = requestUnits.indexOf(displayLabName(lab));
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

function renderSummary() {
  const active = requests.filter(isActiveRequest).length;
  const hold = requests.filter((item) => item.status === "On hold" || item.status === "Needs input").length;
  const done = requests.filter((item) => item.status === "Completed").length;

  els.activeCount.textContent = active;
  els.holdCount.textContent = hold;
  els.doneCount.textContent = done;
  els.metricButtons.forEach((button) => {
    const isActive = metricFilter === button.dataset.metricFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderQueue(items) {
  els.queueList.classList.remove("hidden");
  els.nrlBoard.classList.add("hidden");

  if (!currentUser && supabaseClient) {
    renderPagination([]);
    els.queueList.innerHTML = `<p class="empty-state">Sign in to view GIU request statuses.</p>`;
    return;
  }

  if (currentUser && !currentProfile && supabaseClient) {
    const detail = profileError ? ` ${escapeHtml(profileError)}` : "";
    renderPagination([]);
    els.queueList.innerHTML = `<p class="empty-state"><strong>Your account is signed in, but the profile setup did not finish.</strong><br />Please sign out, sign in again, or ask a GIU admin to press Refresh Users and approve your account.${detail}</p>`;
    return;
  }

  if (currentProfile?.role === "pending") {
    renderPagination([]);
    els.queueList.innerHTML = `<p class="empty-state"><strong>Account created. Pending GIU approval.</strong><br />Your profile is waiting for an admin to assign your role and laboratory access.</p>`;
    return;
  }

  if (!items.length) {
    renderPagination([]);
    els.queueList.innerHTML = `<p class="empty-state">No requests match the current filters.</p>`;
    return;
  }

  const { pageItems } = getPagedItems(items);
  renderPagination(items);
  els.queueList.innerHTML = pageItems.map(requestRowTemplate).join("");
  els.queueList.querySelectorAll("[data-view]").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      openRequestSummary(row.dataset.view);
    });
    row.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (event.target.closest("button")) return;
      event.preventDefault();
      openRequestSummary(row.dataset.view);
    });
  });
  els.queueList.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => openExistingRequest(button.dataset.edit));
  });
  els.queueList.querySelectorAll("[data-delete-row]").forEach((button) => {
    button.addEventListener("click", () => deleteRequestById(button.dataset.deleteRow));
  });
}

function renderNrlBoard(items) {
  els.queueList.classList.add("hidden");
  els.nrlBoard.classList.remove("hidden");

  if (!items.length) {
    renderPagination([]);
    els.nrlBoard.innerHTML = `<p class="empty-state">No NRL work items match the current filters.</p>`;
    return;
  }

  const { pageItems } = getPagedItems(items);
  renderPagination(items);

  const grouped = pageItems.reduce((acc, item) => {
    acc[item.lab] ||= [];
    acc[item.lab].push(item);
    return acc;
  }, {});

  els.nrlBoard.innerHTML = Object.entries(grouped)
    .map(([lab, labItems]) => {
      const active = labItems.filter(isActiveRequest).length;
      const labClass = labClassName(lab);
      return `
        <article class="nrl-column ${labClass}">
          <div class="nrl-heading">
            <h2>${escapeHtml(lab)}</h2>
            <p class="meta">${active} active of ${labItems.length} total</p>
          </div>
          <div class="nrl-items">
            ${labItems.map(miniRequestTemplate).join("")}
          </div>
        </article>
      `;
    })
    .join("");

  els.nrlBoard.querySelectorAll("[data-edit]").forEach((item) => {
    item.addEventListener("click", () => openExistingRequest(item.dataset.edit));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openExistingRequest(item.dataset.edit);
      }
    });
  });
}

function requestRowTemplate(item) {
  const progress = stageProgress(item.stage);
  const progressClass = stageProgressClass(item.stage);
  const due = dueState(item);
  const labClass = labClassName(item.lab);
  const requester = requesterMetaTemplate(item);
  const action = canEditRequests()
    ? `
      <button class="secondary edit-button" data-edit="${item.id}" type="button">Update</button>
      ${canDeleteRequests() ? `<button class="secondary danger delete-row-button" data-delete-row="${item.id}" type="button">Delete</button>` : ""}
    `
    : `<span class="view-only">View only</span>`;

  return `
    <article
      class="request-row ${due.rowClass} ${labClass}"
      data-view="${escapeHtml(item.id)}"
      role="button"
      tabindex="0"
      aria-label="View summary for ${escapeHtml(item.displayId)}"
    >
      <div class="request-title">
        <div class="ticket-meta">
          <span class="request-id">${escapeHtml(item.displayId)}</span>
          <span class="lab-name ${labClass}">${escapeHtml(item.lab)}</span>
        </div>
        <strong>${escapeHtml(item.project)}</strong>
        ${requester}
        <span class="notes">${escapeHtml(item.notes || "")}</span>
        <span class="next-step">Next: ${escapeHtml(item.nextStep || "No next step recorded")}</span>
      </div>
      <div class="request-program">
        <span class="field-label">Program</span>
        <strong>${escapeHtml(item.program)}</strong>
        <p class="meta">${escapeHtml(item.assignee)}</p>
      </div>
      <div class="stage">
        <span class="field-label">GIU stage</span>
        <span class="meta">${escapeHtml(item.stage)}</span>
        <span class="progress-track ${progressClass}" aria-label="${progress}% complete">
          <span class="progress-bar" style="width: ${progress}%"></span>
        </span>
      </div>
      <div class="row-actions">${action}</div>
    </article>
  `;
}

function openRequestSummary(id) {
  const item = requests.find((request) => request.id === id);
  if (!item) return;

  els.detailTitle.textContent = `${item.displayId} Summary`;
  els.detailBody.innerHTML = requestSummaryTemplate(item);
  els.detailEdit.dataset.edit = item.id;
  els.detailEdit.classList.toggle("hidden", !canEditRequests());
  els.detailDialog.showModal();
}

function closeRequestSummary() {
  els.detailDialog.close();
  els.detailBody.innerHTML = "";
  els.detailEdit.dataset.edit = "";
}

function requestSummaryTemplate(item) {
  const progress = stageProgress(item.stage);
  const progressClass = stageProgressClass(item.stage);
  const due = dueState(item);
  const requestedBy = item.requisitionerName || "Not recorded";
  const assistance = item.requiredAssistance || "Not recorded";

  return `
    <section class="detail-hero ${labClassName(item.lab)}">
      <div>
        <span class="request-id">${escapeHtml(item.displayId)}</span>
        <h3>${escapeHtml(item.project)}</h3>
        <p>${escapeHtml(item.lab)}</p>
      </div>
      <span class="pill ${statusClass(item.status)}">${escapeHtml(item.status)}</span>
    </section>

    <section class="detail-grid" aria-label="Request details">
      ${detailItemTemplate("Requested by", requestedBy)}
      ${detailItemTemplate("Required assistance", assistance)}
      ${detailItemTemplate("Disease program", item.program)}
      ${detailItemTemplate("Assigned to", item.assignee)}
      ${detailItemTemplate("Priority", `${item.priority} priority`)}
      ${detailItemTemplate("Date received", formatDate(item.received))}
      ${detailItemTemplate("Target date", formatDate(item.target))}
      ${detailItemTemplate("Last updated", formatDate(item.updated))}
    </section>

    <section class="detail-stage">
      <div>
        <span class="field-label">GIU Stage</span>
        <strong>${escapeHtml(item.stage)}</strong>
        <span class="meta">${progress}% complete - ${escapeHtml(due.label)}</span>
      </div>
      <span class="progress-track ${progressClass}" aria-label="${progress}% complete">
        <span class="progress-bar" style="width: ${progress}%"></span>
      </span>
    </section>

    <section class="detail-notes">
      <div>
        <span class="field-label">Status summary</span>
        <p>${escapeHtml(item.notes || "No status notes recorded.")}</p>
      </div>
      <div>
        <span class="field-label">Next step</span>
        <p>${escapeHtml(item.nextStep || "No next step recorded.")}</p>
      </div>
    </section>
  `;
}

function detailItemTemplate(label, value) {
  return `
    <div class="detail-item">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "Not recorded")}</strong>
    </div>
  `;
}

function miniRequestTemplate(item) {
  const due = dueState(item);
  const labClass = labClassName(item.lab);
  const progress = stageProgress(item.stage);
  const progressClass = stageProgressClass(item.stage);
  const editable = canEditRequests();
  const requester = requesterMetaTemplate(item, "mini");
  return `
    <article
      class="mini-request ${due.rowClass} ${labClass} ${editable ? "is-clickable" : ""}"
      ${editable ? `data-edit="${item.id}" role="button" tabindex="0" aria-label="Update ${escapeHtml(item.project)}"` : ""}
    >
      <strong>${escapeHtml(item.project)}</strong>
      <span class="pill ${statusClass(item.status)}">${escapeHtml(item.status)}</span>
      <div class="mini-stage">
        <span class="meta">${escapeHtml(item.stage)} - ${escapeHtml(due.label)}</span>
        <span class="progress-track ${progressClass}" aria-label="${progress}% complete">
          <span class="progress-bar" style="width: ${progress}%"></span>
        </span>
      </div>
      <span class="notes">${escapeHtml(item.nextStep || "")}</span>
      ${requester}
    </article>
  `;
}

function requesterMetaTemplate(item, variant = "row") {
  const name = item.requisitionerName?.trim();
  const assistance = item.requiredAssistance?.trim();
  const section = item.requisitionerSection?.trim();
  if (!name && !assistance && !section) return "";

  const requestedBy = name || section || "Not specified";
  const details = [
    `Requested by: ${requestedBy}`,
    assistance ? `Assistance: ${assistance}` : "",
  ].filter(Boolean);

  return `<span class="requester-meta ${variant === "mini" ? "compact" : ""}">${details
    .map(escapeHtml)
    .join(" | ")}</span>`;
}

function switchView(view) {
  activeView = view;
  resetCurrentPage();
  els.queueView.classList.toggle("active", view === "queue");
  els.nrlView.classList.toggle("active", view === "nrl");
  render();
}

async function openNewRequest() {
  if (!canEditRequests()) return;

  els.newRequest.disabled = true;
  try {
    els.dialogTitle.textContent = "New Request";
    els.saveRequest.textContent = "Create Request";
    els.deleteRequest.classList.add("hidden");
    els.form.reset();
    renderAssigneeOptions();
    setRequestSaveMessage();
    els.requestId.value = "";
    editingRequestUpdatedAt = "";
    newRequestId = crypto.randomUUID();
    suggestedDisplayId = nextDisplayId();
    prepareDisplayIdField(suggestedDisplayId, false);
    els.receivedDate.valueAsDate = new Date();
    els.targetDate.valueAsDate = addDays(new Date(), 14);
    updateStagePreview();
    els.dialog.showModal();
  } finally {
    els.newRequest.disabled = false;
  }
}

function openExistingRequest(id) {
  if (!canEditRequests()) return;
  const item = requests.find((request) => request.id === id);
  if (!item) return;

  suggestedDisplayId = "";
  setRequestSaveMessage();
  els.dialogTitle.textContent = "Update Request";
  els.saveRequest.textContent = "Save Update";
  els.deleteRequest.classList.toggle("hidden", !canDeleteRequests());
  els.requestId.value = item.id;
  editingRequestUpdatedAt = item.serverUpdatedAt || "";
  newRequestId = "";
  prepareDisplayIdField(item.displayId, true);
  els.labName.value = item.lab;
  els.programName.value = item.program;
  els.projectName.value = item.project;
  els.requisitionerName.value = item.requisitionerName || "";
  setSelectValue(els.requiredAssistance, item.requiredAssistance || "");
  els.stageName.value = item.stage;
  els.statusName.value = item.status;
  els.priorityName.value = item.priority;
  renderAssigneeOptions(item.assignee);
  els.receivedDate.value = item.received;
  els.targetDate.value = item.target;
  els.notesText.value = item.notes || "";
  els.nextStepText.value = item.nextStep || "";
  updateStagePreview();
  els.dialog.showModal();
}

function prepareDisplayIdField(value, canChange) {
  originalDisplayId = value;
  els.displayId.value = value;
  els.displayId.readOnly = true;
  els.displayIdHelp.classList.add("hidden");
  els.changeDisplayId.classList.toggle("hidden", !canChange);
  setDisplayIdError();
}

function setDisplayIdError(message = "") {
  els.displayIdError.textContent = message;
  els.displayIdError.classList.toggle("hidden", !message);
  if (message) {
    els.displayId.setAttribute("aria-invalid", "true");
    els.displayId.focus();
  } else {
    els.displayId.removeAttribute("aria-invalid");
  }
}

function updateStagePreview() {
  if (!els.stagePreview) return;
  const progress = stageProgress(els.stageName.value);
  const progressClass = stageProgressClass(els.stageName.value);
  els.stagePreview.innerHTML = `
    <span class="stage-preview-meta">${progress}% complete</span>
    <span class="progress-track ${progressClass}" aria-label="${progress}% complete">
      <span class="progress-bar" style="width: ${progress}%"></span>
    </span>
  `;
}

function closeRequestDialog() {
  suggestedDisplayId = "";
  editingRequestUpdatedAt = "";
  newRequestId = "";
  setRequestSaveMessage();
  els.form.reset();
  renderAssigneeOptions();
  els.dialog.close();
}

async function openUserManager() {
  if (currentProfile?.role !== "admin") return;

  els.userMessage.textContent = "";
  const cachedUsers = readUserCache();
  if (cachedUsers.length) {
    renderUserManager(cachedUsers);
    els.userMessage.textContent = "Refreshing users...";
  } else {
    els.userList.innerHTML = `<p class="empty-state compact-state">Loading users...</p>`;
  }
  els.userDialog.showModal();
  loadUserManager();
}

function closeUserManager() {
  els.userMessage.textContent = "";
  els.userDialog.close();
}

async function loadUserManager() {
  if (!supabaseClient || currentProfile?.role !== "admin") return;

  let { data, error } = await fetchUserProfiles();

  if (error) {
    ({ data, error } = await fetchUserProfiles());
  }

  if (error) {
    const cachedUsers = readUserCache();
    if (cachedUsers.length) {
      renderUserManager(cachedUsers);
      els.userMessage.textContent = error.message;
    } else {
      els.userList.innerHTML = `<p class="empty-state compact-state">${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  writeUserCache(data || []);
  els.userMessage.textContent = "";
  renderUserManager(data || []);
}

function fetchUserProfiles() {
  return fetchUserProfilesDirect();
}

async function fetchUserProfilesDirect() {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before opening Manage Users."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      data: null,
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const url = `${config.url}/rest/v1/profiles?select=id,full_name,lab,role,created_at&order=role.asc&order=created_at.desc`;
    const response = await fetch(url, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: null,
        error: { message: body?.message || `Supabase returned ${response.status} while loading users.` },
      };
    }

    return { data: body || [], error: null };
  } catch (error) {
    return {
      data: null,
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to load users. Click Refresh Users, or sign out and sign back in if the app was idle."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function renderUserManager(users) {
  if (!users.length) {
    els.userList.innerHTML = `<p class="empty-state compact-state">No user profiles found.</p>`;
    return;
  }

  els.userList.innerHTML = users.map(userRowTemplate).join("");

  els.userList.querySelectorAll("[data-save-user]").forEach((button) => {
    button.addEventListener("click", () => saveUserProfile(button.dataset.saveUser));
  });

  els.userList.querySelectorAll("[data-remove-user]").forEach((button) => {
    button.addEventListener("click", () => removeUserProfile(button.dataset.removeUser));
  });
}

async function approveAllReadyUsers() {
  const pendingRows = Array.from(els.userList.querySelectorAll(".user-row.is-pending-user"));
  const readyRows = pendingRows
    .map((row) => {
      const userId = row.dataset.userRow;
      const name = row.querySelector(`[data-user-name="${cssEscape(userId)}"]`)?.value.trim();
      const selectedRole = row.querySelector(`[data-user-role="${cssEscape(userId)}"]`)?.value || "pending";
      const selectedLab = row.querySelector(`[data-user-lab="${cssEscape(userId)}"]`)?.value || "Pending assignment";
      return {
        row,
        userId,
        updates: {
          full_name: name,
          role: selectedRole === "pending" ? "nrl" : selectedRole,
          lab: selectedLab,
        },
      };
    })
    .filter(({ updates }) => updates.full_name && updates.lab !== "Pending assignment");

  if (!pendingRows.length) {
    els.userMessage.textContent = "No pending accounts to approve.";
    showToast("No pending accounts", "There are no users ready for approval.", "warning");
    return;
  }

  if (!readyRows.length) {
    els.userMessage.textContent = "Choose a name and laboratory for each pending user before approving.";
    showToast("Approval paused", "Choose a name and laboratory for each pending user first.", "warning");
    return;
  }

  els.approveAllUsers.disabled = true;
  els.userMessage.textContent = `Approving ${readyRows.length} pending account${readyRows.length === 1 ? "" : "s"}...`;

  for (const item of readyRows) {
    const { error } = await updateUserProfileDirect(item.userId, item.updates);
    if (error) {
      els.userMessage.textContent = error.message;
      showToast("Approval failed", error.message, "warning");
      els.approveAllUsers.disabled = false;
      return;
    }
  }

  els.userMessage.textContent = `${readyRows.length} pending account${readyRows.length === 1 ? "" : "s"} approved.`;
  showToast("Users approved", `${readyRows.length} account${readyRows.length === 1 ? "" : "s"} updated.`, "success");
  await loadUserManager();
  els.approveAllUsers.disabled = false;
}

function readUserCache() {
  try {
    const parsed = JSON.parse(localStorage.getItem(userCacheKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUserCache(users) {
  localStorage.setItem(userCacheKey, JSON.stringify(users));
}

function userRowTemplate(user) {
  const safeId = escapeHtml(user.id);
  const role = user.role || "pending";
  const lab = displayLabName(user.lab || "Pending assignment");
  const name = user.full_name || "Unnamed user";
  const isPending = role === "pending";
  const summary = isPending ? "Waiting for GIU approval" : lab;

  return `
    <article class="user-row ${isPending ? "is-pending-user" : ""}" data-user-row="${safeId}">
      <div>
        <span class="pill role-pill ${roleClass(role)}">${escapeHtml(roleLabel(role))}</span>
        <strong data-user-display-name="${safeId}">${escapeHtml(name)}</strong>
        <p class="meta user-summary">${escapeHtml(summary)}</p>
      </div>
      <label>
        Name
        <input data-user-name="${safeId}" type="text" value="${escapeHtml(name)}" placeholder="Full name" />
      </label>
      <label>
        Role
        <select data-user-role="${safeId}">
          ${roleOptions(role)}
        </select>
      </label>
      <label>
        Laboratory
        <select data-user-lab="${safeId}">
          ${labOptions(lab)}
        </select>
      </label>
      <div class="user-row-actions">
        <button type="button" data-save-user="${safeId}">${isPending ? "Approve" : "Update"}</button>
        <button class="secondary danger" type="button" data-remove-user="${safeId}">Remove</button>
      </div>
    </article>
  `;
}

function roleOptions(selected) {
  return ["pending", "nrl", "giu", "admin"]
    .map((role) => `<option value="${role}" ${role === selected ? "selected" : ""}>${roleLabel(role)}</option>`)
    .join("");
}

function roleLabel(role) {
  const labels = {
    pending: "Pending",
    nrl: "NRL",
    giu: "GIU",
    admin: "Admin",
  };
  return labels[role] || "Pending";
}

function roleClass(role) {
  return `role-${role || "pending"}`;
}

function labOptions(selected) {
  const normalizedSelected = displayLabName(selected);
  const values = ["Pending assignment", ...requestUnits];
  return values
    .map((lab) => `<option value="${escapeHtml(lab)}" ${lab === normalizedSelected ? "selected" : ""}>${escapeHtml(lab)}</option>`)
    .join("");
}

async function saveUserProfile(userId) {
  const row = els.userList.querySelector(`[data-user-row="${cssEscape(userId)}"]`);
  if (!row) return;

  const name = row.querySelector(`[data-user-name="${cssEscape(userId)}"]`).value.trim();
  const role = row.querySelector(`[data-user-role="${cssEscape(userId)}"]`).value;
  const lab = row.querySelector(`[data-user-lab="${cssEscape(userId)}"]`).value;
  const savedRole = role === "pending" && lab !== "Pending assignment" ? "nrl" : role;
  const button = row.querySelector(`[data-save-user="${cssEscape(userId)}"]`);

  if (!name) {
    els.userMessage.textContent = "Enter a name before saving this user.";
    showToast("Name needed", "Enter a name before saving this user.", "warning");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Saving";
  }
  els.userMessage.textContent = "Saving user...";

  const { error } = await updateUserProfileDirect(userId, { full_name: name, role: savedRole, lab });

  if (error) {
    els.userMessage.textContent = error.message;
    showToast("User update failed", error.message, "warning");
    if (button) {
      button.disabled = false;
      button.textContent = role === "pending" ? "Approve" : "Update";
    }
    return;
  }

  els.userMessage.textContent = "User updated.";
  showToast(
    savedRole === "pending" ? "User saved" : "User updated",
    savedRole === "pending" ? `${name} remains pending.` : `${name} can now access the assigned role.`,
    "success"
  );
  const pill = row.querySelector(".pill");
  if (pill) {
    pill.textContent = roleLabel(savedRole);
    pill.className = `pill role-pill ${roleClass(savedRole)}`;
  }
  const summary = row.querySelector(".user-summary");
  if (summary) {
    summary.textContent = savedRole === "pending" ? "Waiting for GIU approval" : lab;
  }
  const displayName = row.querySelector(`[data-user-display-name="${cssEscape(userId)}"]`);
  if (displayName) {
    displayName.textContent = name;
  }
  row.classList.toggle("is-pending-user", savedRole === "pending");
  if (button) {
    button.disabled = false;
    button.textContent = savedRole === "pending" ? "Approve" : "Update";
  }
}

async function updateUserProfileDirect(userId, updates) {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before updating users."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${config.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(updates),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        error: { message: body?.message || `Supabase returned ${response.status} while updating this user.` },
      };
    }

    return { error: null };
  } catch (error) {
    return {
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to update this user. Please retry once, or sign out and sign back in if the app was idle."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function removeUserProfile(userId) {
  const row = els.userList.querySelector(`[data-user-row="${cssEscape(userId)}"]`);
  if (!row) return;

  if (userId === currentUser?.id) {
    els.userMessage.textContent = "You cannot remove your own signed-in admin profile.";
    showToast("Remove blocked", "You cannot remove your own signed-in admin profile.", "warning");
    return;
  }

  const name = row.querySelector(`[data-user-name="${cssEscape(userId)}"]`)?.value?.trim() || "this user";
  const confirmed = window.confirm(`Remove ${name} from the GIU tracker? This removes their app access, but does not delete their Supabase Auth account.`);
  if (!confirmed) return;

  const buttons = row.querySelectorAll("button");
  buttons.forEach((button) => {
    button.disabled = true;
  });
  els.userMessage.textContent = `Removing ${name}...`;

  const { error } = await deleteUserProfileDirect(userId);

  if (error) {
    els.userMessage.textContent = error.message;
    showToast("Remove failed", error.message, "warning");
    buttons.forEach((button) => {
      button.disabled = false;
    });
    return;
  }

  row.remove();
  els.userMessage.textContent = `${name} was removed from the tracker.`;
  showToast("User removed", `${name} no longer has tracker profile access.`, "success");
  if (!els.userList.querySelector(".user-row")) {
    els.userList.innerHTML = `<p class="empty-state compact-state">No user profiles found.</p>`;
  }
}

async function deleteUserProfileDirect(userId) {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before removing users."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${config.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        Prefer: "return=minimal",
      },
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        error: { message: body?.message || `Supabase returned ${response.status} while removing this user.` },
      };
    }

    return { error: null };
  } catch (error) {
    return {
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to remove this user. Please retry once, or sign out and sign back in if the app was idle."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function saveRequest() {
  if (els.saveRequest.disabled) return;
  const isExisting = Boolean(els.requestId.value);
  let displayId = els.displayId.value.trim();
  setDisplayIdError();
  if (isExisting && displayId !== originalDisplayId) {
    const parts = /^GIU-(\d{4})-0*([1-9]\d{0,2})$/i.exec(displayId);
    if (!parts) {
      setDisplayIdError("Enter an ID like GIU-2026-024, with a sequence number from 001 to 999.");
      return;
    }
    displayId = `GIU-${parts[1]}-${parts[2].padStart(3, "0")}`;
    if (hasDuplicateDisplayId(displayId, els.requestId.value)) {
      setDisplayIdError(`${displayId} is already assigned to another request.`);
      return;
    }
  }
  if (!els.form.reportValidity()) return;
  if (!validateAssigneeSelection({ focus: true })) return;

  els.saveRequest.disabled = true;
  els.saveRequest.textContent = "Saving...";
  setRequestSaveMessage("Saving request...", "info");
  let saveWarning = "";

  try {
    const id = els.requestId.value || (newRequestId ||= crypto.randomUUID());
    const record = {
      id,
      serverUpdatedAt: editingRequestUpdatedAt,
      displayId,
      lab: els.labName.value.trim(),
      program: els.programName.value.trim(),
      project: els.projectName.value.trim(),
      requisitionerName: els.requisitionerName.value.trim(),
      requisitionerSection: els.labName.value.trim(),
      requiredAssistance: els.requiredAssistance.value.trim(),
      stage: els.stageName.value,
      status: els.statusName.value,
      priority: els.priorityName.value,
      assignee: serializeAssignees(selectedAssignees()),
      received: els.receivedDate.value,
      target: els.targetDate.value,
      updated: todayString(),
      notes: els.notesText.value.trim(),
      nextStep: els.nextStepText.value.trim(),
    };

    if (supabaseClient && !isExisting && record.displayId === suggestedDisplayId) {
      const reserved = await reserveNextDisplayId();
      if (reserved.error) {
        showToast("Request ID unavailable", reserved.error.message, "warning");
        setRequestSaveMessage(reserved.error.message, "error");
        return;
      }
      record.displayId = reserved.data;
      els.displayId.value = record.displayId;
    }

    if (!supabaseClient && !isExisting && hasDuplicateDisplayId(record.displayId, id)) {
      showToast(
        "Duplicate request ID",
        `${record.displayId} is already used. Use the suggested next request ID or choose a unique ID.`,
        "warning"
      );
      setRequestSaveMessage("Choose a unique request ID before saving.", "error");
      els.displayId.focus();
      return;
    }

    if (supabaseClient) {
      const saved = await saveSupabaseRequest(record, isExisting);
      if (!saved) return;
      saveWarning = saved.warning;
      if (saved.keepOpen) {
        els.requestId.value = saved.record.id;
        editingRequestUpdatedAt = saved.record.serverUpdatedAt;
        newRequestId = "";
        els.dialogTitle.textContent = "Update Request";
        prepareDisplayIdField(saved.record.displayId, true);
        setRequestSaveMessage(saveWarning, "error");
        showToast("Request partly saved", saveWarning, "warning");
        return;
      }
    } else {
      saveLocalRequest(record, id);
    }

    suggestedDisplayId = "";
    els.dialog.close();
    setRequestSaveMessage();
    showToast(isExisting ? "Request updated" : "Request created", saveWarning || `${record.displayId} was saved successfully.`, saveWarning ? "warning" : "success");
    if (!isExisting) resetCurrentPage();
    render();
  } catch (error) {
    const message = error?.message || "Something went wrong while saving this request.";
    showToast("Save failed", message, "warning");
    setRequestSaveMessage(message, "error");
  } finally {
    els.saveRequest.disabled = false;
    els.saveRequest.textContent = els.requestId.value ? "Save Update" : "Create Request";
  }
}

async function saveSupabaseRequest(record, isExisting) {
  const payload = toSupabaseRow(record);
  if (currentUser?.id) {
    if (!isExisting) payload.created_by = currentUser.id;
    payload.updated_by = currentUser.id;
  }

  const result = await saveSupabaseRequestDirect(payload, record.id, isExisting, record.serverUpdatedAt);

  if (result.error) {
    if (result.error.requestIdConflict) {
      if (isExisting) {
        els.displayId.readOnly = false;
        els.displayIdHelp.classList.remove("hidden");
        els.changeDisplayId.classList.add("hidden");
        setRequestSaveMessage();
        setDisplayIdError(result.error.message);
        return false;
      }
      // A confirmed ID collision lets the next attempt reserve a fresh number.
      suggestedDisplayId = record.displayId;
    }
    showToast("Save failed", result.error.message, "warning");
    setRequestSaveMessage(result.error.message, "error");
    return false;
  }

  const savedRecord = result.warning
    ? { ...record, serverUpdatedAt: result.data.updated_at }
    : fromSupabaseRow(result.data);
  upsertRequestInMemory(savedRecord);
  let warning = result.warning || "";
  let keepOpen = false;
  try {
    cacheRequesterDetails(savedRecord);
  } catch {
    keepOpen = Boolean(result.warning);
    warning = keepOpen
      ? "The shared request was saved, but its requester details could not be saved to the database or this browser. Copy those entries before closing this form."
      : "The shared request was saved, but this browser could not store its requester-details copy.";
  }
  window.setTimeout(syncFromSupabase, 800);
  return { warning, keepOpen, record: savedRecord };
}

async function saveSupabaseRequestDirect(payload, requestId, isExisting, expectedUpdatedAt = "") {
  if (isExisting && !expectedUpdatedAt) {
    return { error: { message: "Refresh the work queue and reopen this request before saving. Its saved version is unavailable." } };
  }
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before saving."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);
  const url = isExisting
    ? `${config.url}/rest/v1/giu_requests?id=eq.${encodeURIComponent(requestId)}&updated_at=eq.${encodeURIComponent(expectedUpdatedAt)}`
    : `${config.url}/rest/v1/giu_requests`;
  const method = isExisting ? "PATCH" : "POST";
  const savePayload = async (bodyPayload) => {
    const response = await fetch(url, {
      method,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      const requestIdConflict = body?.code === "23505" && body.message?.includes('"giu_requests_display_id_key"');
      const message = requestIdConflict
        ? `${payload.display_id} is already assigned to another request. ${isExisting ? "Choose a different ID." : "Select Create Request again to get a new ID."}`
        : body?.message || `Supabase returned ${response.status} while saving this request.`;
      return { error: { message, requestIdConflict } };
    }

    if (!Array.isArray(body) || body.length !== 1 || body[0]?.id !== requestId || !body[0].updated_at) {
      return {
        error: {
          message: isExisting
            ? "This request changed, was removed, or is no longer editable. Your entries are still in this form. Copy any changes you need, then refresh the queue and reopen the request."
            : "The database did not confirm the saved request. Check the queue before retrying. Your entries are still in this form.",
        },
      };
    }
    return { data: body[0], error: null };
  };

  try {
    const result = await savePayload(payload);
    if (!result.error) return result;

    if (isMissingRequesterColumnError(result.error.message)) {
      const compatiblePayload = withoutRequesterColumns(payload);
      const retry = await savePayload(compatiblePayload);
      if (!retry.error) {
        return {
          data: retry.data,
          error: null,
          warning: "Request saved, but requester details were not synced because the Supabase table is missing those columns.",
        };
      }
      return {
        error: retry.error,
      };
    }

    return result;
  } catch (error) {
    return {
      error: {
        message: error.name === "AbortError"
          ? "The save could not be confirmed before the timeout. Check the queue before retrying; the database may have received it."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function isMissingRequesterColumnError(message = "") {
  const normalized = message.toLowerCase();
  return [
    "requisitioner_name",
    "requisitioner_section",
    "required_assistance",
  ].some((column) => normalized.includes(column) && normalized.includes("schema cache"));
}

function withoutRequesterColumns(payload) {
  const {
    requisitioner_name: _requisitionerName,
    requisitioner_section: _requisitionerSection,
    required_assistance: _requiredAssistance,
    ...compatiblePayload
  } = payload;
  return compatiblePayload;
}

function upsertRequestInMemory(record) {
  const index = requests.findIndex((item) => item.id === record.id);
  if (index >= 0) {
    requests[index] = record;
  } else {
    requests.unshift(record);
  }
}

function saveLocalRequest(record, id) {
  cacheRequesterDetails(record);
  upsertRequestInMemory(record);
  persistLocal();
}

async function deleteRequest() {
  await deleteRequestById(els.requestId.value, editingRequestUpdatedAt);
}

function confirmRequestDeletion(item) {
  const dialog = document.querySelector("#deleteConfirmDialog");
  if (dialog.open) return Promise.resolve(false);
  document.querySelector("#deleteConfirmDescription").textContent =
    `Delete ${item.displayId} — ${item.project}? This removes the request from the work queue.`;
  dialog.returnValue = "cancel";
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "delete"), { once: true });
    dialog.showModal();
  });
}

async function deleteRequestById(id, expectedUpdatedAt) {
  const item = requests.find((request) => request.id === id);
  if (!id || !item) return;
  if (!canDeleteRequests()) return;

  const version = expectedUpdatedAt ?? item.serverUpdatedAt;
  const confirmed = await confirmRequestDeletion(item);
  if (!confirmed) return;

  if (supabaseClient) {
    const { error } = await deleteSupabaseRequestDirect(id, version);
    if (error) {
      showToast("Delete failed", error.message, "warning");
      if (els.dialog.open) setRequestSaveMessage(error.message, "error");
      return;
    }
    requests = requests.filter((request) => request.id !== id);
    window.setTimeout(syncFromSupabase, 800);
  } else {
    requests = requests.filter((item) => item.id !== id);
    persistLocal();
  }

  if (els.dialog.open) {
    els.dialog.close();
  }
  render();
  showToast("Request deleted", `${item.displayId} was removed from the work queue.`, "success");
}

async function deleteSupabaseRequestDirect(id, expectedUpdatedAt = "") {
  if (!expectedUpdatedAt) {
    return { error: { message: "Refresh the work queue and reopen this request before deleting. Its saved version is unavailable." } };
  }
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before deleting."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return {
      error: tokenResult.error || { message: "No active Supabase session was found. Please sign in again." },
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${config.url}/rest/v1/giu_requests?id=eq.${encodeURIComponent(id)}&updated_at=eq.${encodeURIComponent(expectedUpdatedAt)}&select=id`, {
      method: "DELETE",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        Prefer: "return=representation",
      },
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        error: { message: body?.message || `Supabase returned ${response.status} while deleting this request.` },
      };
    }

    if (!Array.isArray(body) || body.length !== 1 || body[0]?.id !== id) {
      return { error: { message: "This request changed, was already removed, or is no longer deletable. Refresh the queue before trying again." } };
    }
    return { error: null };
  } catch (error) {
    return {
      error: {
        message: error.name === "AbortError"
          ? "The deletion could not be confirmed before the timeout. Refresh the queue to check whether the request is still present."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function resetData() {
  requests = sampleRequests.map((item) => ({ ...item, id: crypto.randomUUID() }));
  requests.forEach(cacheRequesterDetails);
  persistLocal();
  render();
}

async function handleAuthButton() {
  if (!supabaseClient) {
    showToast(
      "Supabase not configured",
      "Add your project URL and anon key in supabase-config.js.",
      "warning"
    );
    return;
  }

  if (currentUser) {
    els.authButton.disabled = true;
    const { error } = await withTimeout(
      supabaseClient.auth.signOut(),
      2500,
      "Supabase sign out took too long."
    );
    els.authButton.disabled = false;
    if (error) {
      showToast("Sign out issue", error.message, "warning");
    } else {
      els.toastRegion.replaceChildren();
      window.clearTimeout(signOutNoticeTimer);
      els.landingSignInMessage.textContent = "You signed out.";
      signOutNoticeTimer = window.setTimeout(() => {
        els.landingSignInMessage.textContent = "";
      }, 5000);
    }
    clearSignedInState();
    return;
  }

  openAuthDialog("sign-in");
}

function openAuthDialog(mode = "sign-in") {
  els.authEmail.value = "";
  els.authPassword.value = "";
  els.authConfirmPassword.value = "";
  els.authName.value = "";
  setAuthMessage();
  setAuthMode(mode);
  els.authDialog.showModal();
  focusAuthView();
}

function closeAuthDialog() {
  els.authForm.reset();
  if (authMode === "reset") {
    passwordRecoveryPending = false;
  }
  setAuthMessage();
  els.authDialog.close();
}

function setAuthMode(mode, copy) {
  const view = authViews[mode];
  authMode = mode;
  const usesPassword = ["sign-in", "create", "reset"].includes(mode);
  const needsNewPassword = mode === "create" || mode === "reset";
  const usesEmail = ["sign-in", "create", "recover"].includes(mode);
  els.authPassword.value = "";
  els.authConfirmPassword.value = "";
  setAuthPasswordVisible(false);
  els.authTitle.textContent = view.title;
  els.authCopy.textContent = copy ?? view.copy;
  els.authNameLabel.classList.toggle("hidden", mode !== "create");
  els.authEmail.closest("label").classList.toggle("hidden", !usesEmail);
  els.authPasswordField.classList.toggle("hidden", !usesPassword);
  els.authPasswordLabel.textContent = mode === "reset" ? "New password" : "Password";
  els.authPasswordHint.classList.toggle("hidden", !needsNewPassword);
  if (needsNewPassword) els.authPassword.setAttribute("aria-describedby", "authPasswordHint");
  else els.authPassword.removeAttribute("aria-describedby");
  els.authConfirmPasswordLabel.classList.toggle("hidden", mode !== "reset");
  els.authSignInLinks.classList.toggle("hidden", mode !== "sign-in");
  els.authPassword.autocomplete = needsNewPassword ? "new-password" : "current-password";
  els.authEmail.autocomplete = mode === "sign-in" ? "username" : "email";
  els.authSubmit.classList.toggle("hidden", !view.submit);
  els.authSubmit.textContent = view.action ?? "";
  els.cancelAuth.textContent = mode === "sign-in" ? "Cancel"
    : mode === "reset" || mode === "pending-approval" ? "Close" : "Back to sign in";
  setAuthMessage();
  if (els.authDialog.open) focusAuthView();
}

function focusAuthView() {
  const target = authMode === "create" ? els.authName
    : authMode === "reset" ? els.authPassword
    : authViews[authMode].submit ? els.authEmail : els.authTitle;
  target.focus();
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const view = authViews[authMode];
  if (!view.submit || authActionPending || !supabaseClient) return;
  if (["sign-in", "create", "recover"].includes(authMode)
      && (!els.authEmail.value.trim() || !els.authEmail.validity.valid)) {
    setAuthMessage("Enter a valid email address.", "error");
    els.authEmail.focus();
    return;
  }

  authActionPending = true;
  const controls = [els.authSubmit, els.cancelAuth, els.closeAuthDialog, els.forgotPassword, els.authModeCreate];
  controls.forEach((control) => { control.disabled = true; });
  if (view.pending) setAuthMessage(view.pending);
  try {
    await view.submit();
  } catch {
    setAuthMessage("We couldn’t complete that request. Please try again.", "error");
  } finally {
    authActionPending = false;
    controls.forEach((control) => { control.disabled = false; });
  }
}

function setAuthPasswordVisible(visible) {
  els.authPassword.type = visible ? "text" : "password";
  els.authPasswordToggle.textContent = visible ? "Hide password" : "Show password";
}

async function passwordSignIn() {
  const { authEmail: emailInput, authPassword: passwordInput } = els;
  const setMessage = setAuthMessage;
  if (signInPending || !supabaseClient) return;
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) {
    setMessage("Enter both email and password.", "error");
    return;
  }

  signInPending = true;
  setMessage();
  setSignInLoading(true);
  const slowTimer = window.setTimeout(() => {
    els.signInProgress.textContent = "This is taking longer than usual. Please wait.";
  }, 12000);
  let completed = false;
  try {
    const timeoutMessage = "Sign-in took too long. Please try again.";
    const { data, error } = await withTimeout(
      supabaseClient.auth.signInWithPassword({ email, password }),
      8000,
      timeoutMessage
    );
    if (error) {
      const message = error.message === timeoutMessage
        ? timeoutMessage
        : error.status === 429
          ? "Too many attempts. Wait a moment and try again."
          : !error.status || error.status >= 500
            ? "Unable to sign in right now. Check your connection and try again."
            : "Check your email and password, then try again. If you just registered, confirm your email first.";
      setMessage(message, "error");
      return;
    }
    const session = data?.session;
    if (!session?.user) {
      setMessage("Unable to finish signing in. Please try again.", "error");
      return;
    }

    currentSession = session;
    cachedAccessToken = session.access_token;
    currentUser = session.user;
    passwordInput.value = "";
    setAuthPasswordVisible(false);
    els.signInProgress.textContent = "Loading your workspace…";
    await loadProfile();
    await loadSupabaseRequests();
    render();
    completed = true;
  } catch {
    setMessage("Unable to finish signing in. Please try again.", "error");
  } finally {
    window.clearTimeout(slowTimer);
    signInPending = false;
    if (completed) closeAuthDialog();
    setSignInLoading(false);
    if (completed) {
      document.querySelector("#mainContent").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else {
      els.authMessage.focus();
    }
  }
}

function setSignInLoading(loading) {
  els.authDialog.classList.toggle("is-signing-in", loading);
  els.authDialog.setAttribute("aria-labelledby", loading ? "signInLoaderTitle" : "authTitle");
  els.authForm.classList.toggle("hidden", loading);
  els.signInLoader.classList.toggle("hidden", !loading);
  els.signInProgress.textContent = loading ? "Signing in…" : "";
  if (loading) els.signInLoaderTitle.focus();
}

async function createAccount() {
  const fullName = els.authName.value.trim();
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;

  if (!fullName) {
    setAuthMessage("Enter your full name so the GIU admin can identify your account.", "error");
    return;
  }

  if (!email) {
    setAuthMessage("Enter an email address first.", "error");
    return;
  }

  if (!password || password.length < 8) {
    setAuthMessage("Use a password with at least 8 characters.", "error");
    return;
  }

  const { data, error } = await withTimeout(
    supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
        data: { full_name: fullName },
      },
    }),
    8000,
    "Supabase took too long to create this account. Please retry once."
  );

  if (error) {
    const message = /already registered|already exists/i.test(error.message)
      ? "If you already have an account, sign in or request a password reset."
      : friendlyAuthError(error.message, "create");
    setAuthMessage(message, "error");
    return;
  }

  if (data?.session) {
    await ensurePendingProfile();
    setAuthMode("pending-approval", "Your account has been created. A GIU administrator will review your access.");
  } else {
    setAuthMode("check-email", "If a confirmation email arrives, follow the link and sign in. A GIU administrator reviews new accounts before granting access.");
  }
}

async function resetPassword() {
  const { error } = await withTimeout(
    supabaseClient.auth.resetPasswordForEmail(els.authEmail.value.trim(), {
      redirectTo: passwordResetRedirectUrl(),
    }),
    8000,
    "Password recovery took too long. Please try again."
  );

  if (error) {
    setAuthMessage(error.status === 429
      ? "Too many requests. Wait a moment and try again."
      : "We couldn’t request a reset link right now. Please try again.", "error");
    els.authMessage.focus();
    return;
  }

  setAuthMode("check-email", "If an account exists for this email address, you’ll receive a reset link. Open the most recent email to continue.");
}

async function saveNewPassword() {
  const password = els.authPassword.value;
  const confirmPassword = els.authConfirmPassword.value;

  if (!currentSession) {
    setAuthMessage("This reset link has expired. Please request a new password reset email.", "error");
    return;
  }

  if (!password || password.length < 8) {
    setAuthMessage("Use a new password with at least 8 characters.", "error");
    els.authPassword.focus();
    return;
  }

  if (password !== confirmPassword) {
    setAuthMessage("Passwords do not match. Please re-enter the confirmation password.", "error");
    els.authConfirmPassword.focus();
    return;
  }

  const { error } = await withTimeout(
    supabaseClient.auth.updateUser({ password }),
    8000,
    "Supabase took too long to update your password. Please retry once."
  );

  if (error) {
    const message = friendlyAuthError(error.message, "reset");
    setAuthMessage(message, "error");
    return;
  }

  passwordRecoveryPending = false;
  window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}`);
  els.authDialog.close();
  showToast("Password updated", "Your new password has been saved.", "success");
  await ensurePendingProfile();
  await loadProfile();
  await loadSupabaseRequests();
  render();
}

function friendlyAuthError(message = "", mode = "sign-in") {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("otp_expired")
    || normalized.includes("expired")
    || normalized.includes("invalid or has expired")
  ) {
    return mode === "reset"
      ? "This password reset link is expired or was already used. Please request a new reset email and open the newest link."
      : "This sign-in link is expired or invalid. Please request a new link.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check your details and try again.";
  }

  if (normalized.includes("already registered") || normalized.includes("already exists")) {
    return "This email is already registered. Please sign in instead, or use another email address.";
  }

  if (normalized.includes("email") && normalized.includes("invalid")) {
    return "Enter a valid email address.";
  }

  if (normalized.includes("password")) {
    return mode === "create"
      ? "Use a valid password with at least 8 characters."
      : "The password entered is incorrect. Please try again.";
  }

  return message || "Something went wrong. Please try again.";
}

async function ensurePendingProfile() {
  const { data } = await withTimeout(
    supabaseClient.auth.getUser(),
    4000,
    "Supabase took too long to check this user."
  );
  const user = data?.user;
  if (!user) return;

  const { data: existing } = await withTimeout(
    supabaseClient
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle(),
    5000,
    "Supabase took too long to check this profile."
  );

  if (existing) return;

  const nameFromForm = els.authName?.value?.trim();
  const nameFromMetadata = user.user_metadata?.full_name || user.user_metadata?.name;

  await withTimeout(
    supabaseClient.from("profiles").insert({
      id: user.id,
      full_name: nameFromForm || nameFromMetadata || user.email,
      lab: "Pending assignment",
      role: "pending",
    }),
    5000,
    "Supabase took too long to create this profile."
  );
}

function fromSupabaseRow(row) {
  return {
    id: row.id,
    displayId: row.display_id,
    lab: displayLabName(row.lab),
    program: row.program,
    project: row.project,
    requisitionerName: row.requisitioner_name || "",
    requisitionerSection: displayLabName(row.requisitioner_section || ""),
    requiredAssistance: row.required_assistance || "",
    stage: row.stage,
    status: row.status,
    priority: row.priority,
    assignee: row.assignee,
    received: row.received,
    target: row.target,
    updated: row.updated,
    serverUpdatedAt: row.updated_at || "",
    notes: row.notes,
    nextStep: row.next_step,
  };
}

function toSupabaseRow(record) {
  return {
    id: record.id,
    display_id: record.displayId,
    lab: record.lab,
    program: record.program,
    project: record.project,
    requisitioner_name: record.requisitionerName,
    requisitioner_section: record.requisitionerSection,
    required_assistance: record.requiredAssistance,
    stage: record.stage,
    status: record.status,
    priority: record.priority,
    assignee: record.assignee,
    received: record.received,
    target: record.target,
    updated: record.updated,
    notes: record.notes,
    next_step: record.nextStep,
  };
}

function fillSelect(select, values, allLabel = null) {
  const options = allLabel ? [allLabel, ...values] : values;
  select.innerHTML = options.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
}

function normalizeAssigneeValues(values) {
  const seen = new Set();
  return values
    .map((value) => String(value || "").trim())
    .filter((value) => {
      if (!value) return false;
      const key = value.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function parseAssignees(value) {
  const values = Array.isArray(value) ? value : String(value || "").split(",");
  return normalizeAssigneeValues(values);
}

function serializeAssignees(values) {
  return normalizeAssigneeValues(values).join(", ");
}

function renderAssigneeOptions(value = "") {
  const selected = parseAssignees(value);
  const selectedKeys = new Set(selected.map((name) => name.toLocaleLowerCase()));
  const staffKeys = new Set(staffOptions.map((name) => name.toLocaleLowerCase()));
  const legacyValues = selected.filter((name) => !staffKeys.has(name.toLocaleLowerCase()));
  const optionValues = [...staffOptions, ...legacyValues];

  els.assigneeOptions.innerHTML = optionValues
    .map((name, index) => {
      const checked = selectedKeys.has(name.toLocaleLowerCase()) ? " checked" : "";
      const legacy = staffKeys.has(name.toLocaleLowerCase())
        ? ""
        : '<small class="assignee-legacy-label">Legacy</small>';
      return `
        <label class="assignee-option" for="assigneeOption${index}">
          <input id="assigneeOption${index}" type="checkbox" value="${escapeHtml(name)}"${checked} />
          <span class="assignee-option-copy">
            <span>${escapeHtml(name)}</span>
            ${legacy}
          </span>
        </label>
      `;
    })
    .join("");

  clearAssigneeValidation();
}

function selectedAssignees() {
  return [...els.assigneeOptions.querySelectorAll('input[type="checkbox"]:checked')]
    .map((checkbox) => checkbox.value);
}

function clearAssigneeValidation() {
  els.assigneeOptions.setAttribute("aria-invalid", "false");
  els.assigneeError.classList.add("hidden");
}

function validateAssigneeSelection({ focus = false } = {}) {
  const isValid = selectedAssignees().length > 0;
  els.assigneeOptions.setAttribute("aria-invalid", String(!isValid));
  els.assigneeError.classList.toggle("hidden", isValid);
  if (!isValid && focus) {
    els.assigneeOptions.querySelector('input[type="checkbox"]')?.focus();
  }
  return isValid;
}

function uniqueValues(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function hasOption(select, value) {
  return [...select.options].some((option) => option.value === value);
}

function setSelectValue(select, value) {
  if (!select) return;
  const normalized = value || "";
  if (normalized && !hasOption(select, normalized)) {
    select.insertAdjacentHTML(
      "beforeend",
      `<option value="${escapeHtml(normalized)}">${escapeHtml(normalized)}</option>`
    );
  }
  select.value = normalized;
}

function matches(filterValue, itemValue) {
  return !filterValue || filterValue === "All" || filterValue === itemValue;
}

function stageProgress(stage) {
  const index = stages.indexOf(stage);
  if (index < 0) return 0;
  return Math.round(((index + 1) / stages.length) * 100);
}

function nextDisplayId() {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^GIU-${year}-(\\d+)$`);
  const highest = requests.reduce((max, item) => {
    const match = pattern.exec(item.displayId || "");
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  return `GIU-${year}-${String(highest + 1).padStart(3, "0")}`;
}

async function reserveNextDisplayId() {
  if (supabaseClient) {
    const reserved = await reserveDisplayIdDirect(new Date().getFullYear());
    if (reserved.data) return reserved;
    return {
      data: "",
      error: reserved.error || { message: "The tracker could not reserve the next request ID." },
    };
  }

  return { data: nextDisplayId(), error: null };
}

async function reserveDisplayIdDirect(year) {
  const config = window.GIU_SUPABASE_CONFIG;
  const tokenResult = await getAccessToken(
    "No active Supabase session was found. Please sign in again before creating a request ID."
  );
  const token = tokenResult.token;
  if (!config?.url || !config?.anonKey || !token) {
    return { data: "", error: tokenResult.error || { message: "No active Supabase session was found." } };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${config.url}/rest/v1/rpc/reserve_giu_display_id`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ target_year: year }),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: "",
        error: { message: body?.message || `Supabase returned ${response.status} while reserving a request ID.` },
      };
    }

    return { data: typeof body === "string" ? body : "", error: null };
  } catch (error) {
    return {
      data: "",
      error: {
        message: error.name === "AbortError"
          ? "Supabase took too long to reserve a request ID."
          : error.message,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function hasDuplicateDisplayId(displayId, currentId = "") {
  const normalized = displayId.trim().toLowerCase();
  return requests.some((item) => item.id !== currentId && item.displayId.trim().toLowerCase() === normalized);
}

function stageProgressClass(stage) {
  const progress = stageProgress(stage);
  if (progress >= 100) return "progress-complete";
  if (progress >= 75) return "progress-high";
  if (progress >= 45) return "progress-mid";
  return "progress-low";
}

function statusClass(status) {
  return `status-${status.toLowerCase().replace(/\s+/g, "-")}`;
}

function labClassName(lab) {
  return labColorClassMap.get(displayLabName(lab)) || "lab-default";
}

function dueState(item) {
  if (item.status === "Completed") {
    return {
      label: `Completed ${formatDate(item.updated)}`,
      className: "due-complete",
      rowClass: "is-complete",
    };
  }

  const days = dayDiff(todayString(), item.target);

  if (!Number.isFinite(days)) {
    return {
      label: "No target date",
      className: "due-neutral",
      rowClass: "",
    };
  }

  if (days < 0) {
    return {
      label: `${Math.abs(days)}d overdue`,
      className: "due-overdue",
      rowClass: "is-overdue",
    };
  }

  if (days <= 3) {
    return {
      label: `Due in ${days}d`,
      className: "due-soon",
      rowClass: "is-due-soon",
    };
  }

  return {
    label: `Target ${formatDate(item.target)}`,
    className: "due-ok",
    rowClass: "",
  };
}

function formatDate(value) {
  if (!value) return "N/A";
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value) {
  if (!value) return "N/A";
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function dayDiff(start, end) {
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);
  return Math.round((endDate - startDate) / 86400000);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cssEscape(value) {
  if (window.CSS?.escape) return window.CSS.escape(value);
  return String(value).replace(/["\\]/g, "\\$&");
}

function withTimeout(promise, timeoutMs, message) {
  let timeoutId;
  const timeout = new Promise((resolve) => {
    timeoutId = window.setTimeout(() => resolve({ error: { message } }), timeoutMs);
  });

  return Promise.race([promise, timeout])
    .catch((error) => ({ error: { message: error.message || message } }))
    .finally(() => window.clearTimeout(timeoutId));
}
