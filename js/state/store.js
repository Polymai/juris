const listeners = new Set();

const initialState = {
  booted: false,
  route: { id: "landing", params: {} },
  theme: "light",
  authMode: "signin",
  session: null,
  user: null,
  profile: null,
  preferences: null,
  needsProfile: false,
  drawerOpen: false,
  loading: false,
  overlay: "",
  error: "",
  notice: "",
  selectedMatterId: "",
  activeConversationId: "",
  companyCheckProgress: null,
  data: {
    matters: [],
    conversations: [],
    messages: [],
    documents: [],
    reviews: [],
    companyReports: [],
    agreements: [],
    usage: null,
    payments: []
  }
};

let state = structuredClone(initialState);

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  for (const listener of listeners) listener(state);
}

export function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

export function updateData(patch) {
  state = { ...state, data: { ...state.data, ...patch } };
  emit();
}

export function resetAppState() {
  state = structuredClone(initialState);
  emit();
}

export function setRoute(route) {
  state = { ...state, route, drawerOpen: false, error: "" };
  emit();
}

export function setOverlay(message) {
  state = { ...state, overlay: message || "" };
  emit();
}

export function setNotice(message) {
  state = { ...state, notice: message || "", error: "" };
  emit();
}

export function setError(message) {
  state = { ...state, error: message || "", notice: "" };
  emit();
}
