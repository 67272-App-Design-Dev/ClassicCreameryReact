# Employee.js Explained

This document walks through `app/javascript/components/Employee.js` and shows how it connects to its three subcomponents: `EmployeeOverview`, `EmployeeAssignments`, and `EmployeeShifts`. It assumes you've seen React before — you know what a component, JSX, and props are — but are still getting comfortable with hooks like `useState` and `useEffect`.

---

## The big picture

`Employee` is a "spotlight" page for a single employee. It fetches one big JSON payload from the Rails backend at `/v1/spotlight/:id` and then splits the data across three cards arranged in a two‑column Bootstrap grid:

```
┌──────────────────────────┬──────────────────────────┐
│  Employee Overview       │                          │
│  (phone, DOB, role...)   │                          │
│                          │  Recent Shifts           │
│  Assignment History      │  (table + add form)      │
│  (store, level, dates)   │                          │
└──────────────────────────┴──────────────────────────┘
```

`Employee` itself is a **container**: it owns the data fetch and the layout but renders almost no UI directly. Its only visible contribution is the `<h4>` heading at the top. Everything else is delegated to subcomponents.

Note that the container has a call to get all the data to populate all three components in a single call to the API.  You designed the endpoint for 'spotlight', and now you get to use it to efficiently query the backend for the data React needs.  Instead of each component having to make it's own query, the container does it once and shares that data with each component as a prop.

---

## The imports (lines 1–5)

```js
import React from "react";
import { get } from "../api";
import EmployeeOverview from "./EmployeeOverview";
import EmployeeAssignments from "./EmployeeAssignments";
import EmployeeShifts from "./EmployeeShifts";
```

- `React` for hooks (`React.useState`, `React.useEffect`).
- `get` is a thin `fetch` wrapper from `app/javascript/api.js` that handles JSON and CSRF headers.
- The three subcomponents — each lives in its own file and gets its slice of the data as props.

Notice there's no `put`, `post`, or `destroy` here. `Employee` only reads; any mutations (like adding or deleting a shift) happen inside `EmployeeShifts`.

---

## The component signature (line 7)

```js
function Employee({ employeeId }) {
```

`Employee` takes exactly one prop: `employeeId`. Whoever mounts this component (probably a route handler or dashboard page) is responsible for knowing which employee to show. `Employee` doesn't care where that ID came from — it just uses it to build an API URL.

---

## State (lines 8–10)

```js
const [employee, setEmployee] = React.useState(null);
const [loading, setLoading]   = React.useState(true);
const [error, setError]       = React.useState(null);
```

Three pieces of state, each with its own setter:

| State | Starts as | What it holds |
|---|---|---|
| `employee` | `null` | The full JSON payload from the server |
| `loading` | `true` | Are we still fetching? |
| `error` | `null` | An error message if the fetch fails |

This is a classic "fetch-once-and-show" pattern: until the data arrives, show a placeholder; if the request fails, show an error; otherwise render the real UI.

---

## The fetch (lines 12–22)

```js
React.useEffect(() => {
  get(`/v1/spotlight/${employeeId}`)
    .then((response) => {
      setEmployee(response);
      setLoading(false);
    })
    .catch(() => {
      setError("Failed to load employee data.");
      setLoading(false);
    });
}, [employeeId]);
```

`useEffect` runs code **after** a render. The second argument is the **dependency array** — React re‑runs the effect any time a value in that array changes. Here it's `[employeeId]`, meaning:

- The effect runs once when the component first mounts.
- It runs again if the parent ever passes a different `employeeId` (say, the user clicks a different employee in a list without unmounting the page). The UI will briefly show "Loading..." again and then render the new employee.

The promise chain is standard: on success, store the response and flip loading off; on failure, store an error message and still flip loading off so the user isn't stuck staring at "Loading..." forever.

One thing worth calling out: we save the **whole response** into `employee` rather than pulling out just `response.data`. That's because the JSON:API payload has both a top‑level `data` object and potentially other metadata — keeping it intact lets us pass `employee` straight to `EmployeeOverview` without reshaping it.

---

## Early returns (lines 24–25)

```js
if (loading) return <div>Loading...</div>;
if (error) return <div className="alert alert-danger">{error}</div>;
```

Two **early returns**. They short‑circuit rendering before we try to use `employee.data.attributes`, which would throw if `employee` were still `null`. This is a very common React pattern for guarding against "data isn't here yet."

The order matters a little: `loading` takes priority, so even if an error occurred we'd never see the placeholder "Loading..." followed immediately by the error — `loading` is always flipped off in the same `.then`/`.catch` that sets the error.

---

## Extracting the attributes (line 27)

```js
const employeeData = employee.data.attributes;
```

The Rails API returns JSON:API‑shaped payloads that look roughly like:

```json
{
  "data": {
    "id": "42",
    "attributes": {
      "name": "Alex Kim",
      "phone": "...",
      "date_of_birth": "...",
      "role": "...",
      "current_store": "...",
      "active": true,
      "assignment_history": [ ... ],
      "shifts_at_current_assignment": [ ... ]
    }
  }
}
```

Aliasing `employee.data.attributes` to `employeeData` just saves us from typing that chain over and over in the JSX below.

---

## The render (lines 29–49)

```jsx
return (
  <>
    <h4>
      Employee #{employee.data.id}: {employeeData.name}
    </h4>

    <div className="row mt-3">
      <div className="col-12 col-lg-6">
        <div className="mt-2">
          <EmployeeOverview employee={employee} />
        </div>
        <div className="mt-2">
          <EmployeeAssignments assignments={employeeData.assignment_history} />
        </div>
      </div>
      <div className="col-12 col-lg-6 mt-2">
        <EmployeeShifts
          employeeId={employee.data.id}
          shifts={employeeData.shifts_at_current_assignment}
        />
      </div>
    </div>
  </>
);
```

A few things to notice:

- **`<>...</>`** is a React fragment. It lets us return the heading and the row side‑by‑side without wrapping them in a needless `<div>`.
- **The Bootstrap grid**: one `row` with two columns. On small screens they stack (`col-12`); on large screens they sit side by side (`col-lg-6` = half width). The left column holds two stacked cards; the right column holds one taller card.
- **Each child gets exactly the data it needs** — no more. The whole `employee` object goes to `EmployeeOverview`; just the `assignment_history` array goes to `EmployeeAssignments`; the shifts array and the employee ID go to `EmployeeShifts`. This is the most important design idea in this file.

---

## How `Employee` connects to `EmployeeOverview`

**Prop passed:** the whole `employee` object.

Inside `EmployeeOverview.js`:

```js
function EmployeeOverview({ employee }) {
  const data = employee.data.attributes;
  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Employee Overview</h5>
        <p><b>Phone:</b> {data.phone}</p>
        <p><b>Date of Birth:</b> {data.date_of_birth}</p>
        <p><b>Role:</b> {data.role}</p>
        <p><b>Current Store:</b> {data.current_store}</p>
        <p><b>Status:</b> {data.active ? "Active" : "Inactive"}</p>
      </div>
    </div>
  );
}
```

This is a **purely presentational** component. No state, no effects, no event handlers — it takes data in, renders markup out. Note the small touch `{data.active ? "Active" : "Inactive"}`: the API sends a boolean, and we turn it into human‑readable text inline with a ternary.

Because it receives the whole `employee` object, it does its own `employee.data.attributes` lookup. That's a minor duplication — `Employee` could have passed `employee.data.attributes` directly — but keeping the shape consistent across children is a reasonable choice and makes this component easy to reuse anywhere else that has a full employee payload.

---

## How `Employee` connects to `EmployeeAssignments`

**Prop passed:** just the `assignment_history` array.

Inside `EmployeeAssignments.js`, the component is also stateless. It does two interesting things:

### 1. An empty‑state early return (lines 5–14)

```js
if (assignments.length === 0) {
  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Assignment History</h5>
        <p>No assignment history.</p>
      </div>
    </div>
  );
}
```

New employees will have no assignments yet, so rather than render an empty table, we render a "No assignment history." card. The early return keeps the main table code below uncluttered by `if/else` branches.

### 2. Mapping an array to table rows (lines 30–40)

```jsx
{assignments.map((assignment) => {
  const attr = assignment.data.attributes;
  return (
    <tr key={`assignment-${assignment.data.id}`}>
      <td>{attr.store}</td>
      <td>{attr.pay_grade}</td>
      <td>{FormattedDate(attr.start_date)}</td>
      <td>{attr.end_date ? FormattedDate(attr.end_date) : "Current"}</td>
    </tr>
  );
})}
```

This is the standard React pattern for rendering a list: call `.map()` on the array and return one element per item.

- The **`key` prop** is required when rendering a list. React uses it to track which row is which across renders. `` `assignment-${assignment.data.id}` `` guarantees uniqueness.
- `FormattedDate(...)` is a small helper that turns `"2026-04-24"` into `"04/24/26"`.
- The **`end_date ? ... : "Current"`** ternary handles open‑ended assignments: if there's no end date, the assignment is ongoing, so we print "Current".

`Employee` doesn't know or care how `EmployeeAssignments` renders its data. It just hands over the array and trusts the child to do the right thing.

---

## How `Employee` connects to `EmployeeShifts`

This is the most interesting connection, because `EmployeeShifts` is **not** stateless. It's an interactive component that owns its own state and talks to the server.

**Props passed:**
- `employeeId` — used when POSTing a new shift to `/v1/employees/:id/add_shift`.
- `shifts` — the initial list of shifts at the current assignment.

### Initial state seeded from props (line 6)

```js
const [shiftList, setShiftList] = React.useState(shifts);
```

This line is subtle and important. `useState(shifts)` uses the `shifts` prop as the **initial value** of `shiftList`. From that point on, `shiftList` is owned by `EmployeeShifts` — if a new shift gets added or deleted, we update `shiftList` directly, not `shifts`.

This is a deliberate design choice:

- `Employee` fetches the data once and then hands it off.
- `EmployeeShifts` manages the day‑to‑day churn of adding and deleting shifts locally.
- The two stay loosely coupled — `Employee` doesn't need to know about the add form or the delete button.

The tradeoff: if the user adds a shift in `EmployeeShifts` and then the parent re‑fetches for some reason, the parent's `shifts` prop might be out of sync with `shiftList`. For this app that's fine; there's no re‑fetch after mount.

### Five more state variables (lines 7–11)

```js
const [showForm, setShowForm]     = React.useState(false);
const [date, setDate]             = React.useState("");
const [startTime, setStartTime]   = React.useState("09:00");
const [saving, setSaving]         = React.useState(false);
const [formError, setFormError]   = React.useState(null);
```

- `showForm` toggles the "Add Shift" form between visible and a single button.
- `date` and `startTime` are **controlled inputs** — the JSX below reads `value={date}` and `onChange={(e) => setDate(e.target.value)}`, which is React's standard pattern for forms.
- `saving` disables the submit button and changes its label to "Saving…" while a request is in flight.
- `formError` holds any server validation error to display above the form.

### Recent shifts, newest first (line 13)

```js
const recentShifts = shiftList.slice(-10).reverse();
```

`.slice(-10)` grabs the last 10 items; `.reverse()` flips them so newest is on top. This happens on every render, which is fine for a list of 10.

### Submitting the form (lines 15–35)

```js
function handleSubmit(e) {
  e.preventDefault();
  setSaving(true);
  setFormError(null);
  post(`/v1/employees/${employeeId}/add_shift`, {
    shift: { date, start_time: startTime },
  })
    .then((newShift) => {
      setShiftList([...shiftList, newShift]);
      setShowForm(false);
      setDate("");
      setStartTime("09:00");
      setSaving(false);
    })
    .catch((err) => {
      setFormError(
        err.errors ? err.errors.join(", ") : "Failed to create shift."
      );
      setSaving(false);
    });
}
```

Walk through it:

1. **`e.preventDefault()`** stops the browser from doing a full page reload (the default form behavior).
2. Flip `saving` on and clear any stale error.
3. POST the new shift. `employeeId` came from the parent — this is the one place `Employee` actually gets used after the initial fetch.
4. On success, append the new shift to `shiftList` using the spread operator: `[...shiftList, newShift]`. Never mutate arrays in React state directly (no `shiftList.push(...)` — you need a brand‑new array for React to notice the change). Then reset the form and close it.
5. On failure, show the server's validation errors if present, otherwise a generic message.

### Deleting a shift (lines 37–43)

```js
function handleDelete(shiftId) {
  destroy(`/v1/shifts/${shiftId}`)
    .then(() => {
      setShiftList(shiftList.filter((s) => s.data.id !== shiftId));
    })
    .catch(() => {});
}
```

Again, the update is immutable: `.filter(...)` returns a new array containing everything except the deleted shift. The empty `.catch(() => {})` silently swallows errors, which is a reasonable choice here (the delete button only appears for "pending" shifts, which are safe to delete).

### Connecting the delete button (lines 80–89)

```jsx
{attr.status === "pending" && (
  <button
    className="btn btn-sm p-0 border-0 bg-transparent"
    style={{ color: "#c62828", lineHeight: 1 }}
    title="Remove shift"
    onClick={() => handleDelete(shift.data.id)}
  >
    <i className="bi bi-x-circle"></i>
  </button>
)}
```

- **`status === "pending" && (...)`** means the button only appears for shifts that haven't started yet. Started or finished shifts can't be deleted from the UI.
- **`onClick={() => handleDelete(shift.data.id)}`** wraps the call in an arrow function so the shift ID is closed over. If you wrote `onClick={handleDelete(shift.data.id)}` (no arrow), it would call `handleDelete` immediately during render — a very common React mistake.

### Showing vs. hiding the form (lines 98–179)

```jsx
{showForm ? (
  <div className="mt-3 p-3 rounded" style={{...}}>
    {/* the form */}
  </div>
) : (
  <div className="mt-2">
    <button className="btn btn-sm btn-primary" onClick={() => setShowForm(true)}>
      <i className="bi bi-plus-circle me-1"></i>Add Shift
    </button>
  </div>
)}
```

A single ternary swaps between "form is open" and "just the Add Shift button." Clicking "Add Shift" flips `showForm` to `true`; clicking Cancel or submitting successfully flips it back to `false`.

Inside the form, the inputs are fully controlled:

```jsx
<input
  type="date"
  value={date}
  onChange={(e) => setDate(e.target.value)}
  required
/>
```

React owns the value; every keystroke updates state; the UI is always a pure function of that state. This is the single most important React pattern for forms.

---

## Putting it all together — the full lifecycle

1. **Parent mounts `<Employee employeeId={42} />`.**
2. **First render:** state is `employee: null, loading: true, error: null`. The component returns `<div>Loading...</div>` and stops.
3. **Effect fires:** GET to `/v1/spotlight/42`.
4. **Response arrives.** `setEmployee(response)` and `setLoading(false)` trigger a re‑render.
5. **Second render:** loading is false, no error, `employee` is populated. React returns the full JSX: the `<h4>` heading and the row of three children.
6. **Each child mounts in turn:**
   - `EmployeeOverview` renders a static card. Done.
   - `EmployeeAssignments` either renders the empty‑state card or maps the history to table rows. Done.
   - `EmployeeShifts` seeds `shiftList` from the `shifts` prop and sets up its own state. It renders the recent shifts table and the "Add Shift" button.
7. **User interactions all happen inside `EmployeeShifts`:**
   - Clicking "Add Shift" sets `showForm: true` → re‑render shows the form.
   - Typing in the date/time inputs updates `date` / `startTime` → re‑renders keep the inputs in sync.
   - Submitting POSTs and, on success, appends to `shiftList` → re‑render shows the new row at the top of the table.
   - Clicking the red × on a pending shift DELETEs and filters it out of `shiftList` → re‑render removes the row.
8. **`Employee` is never re‑rendered** through any of these — the parent is idle after its initial fetch. Each child handles its own slice of the world.

---

## Things to take away as a React learner

- **Container / presentational split.** `Employee` fetches and lays out; the children render. Separating "I know how to talk to the server" from "I know how to draw a table" makes each piece easier to reason about.
- **Pass children the narrowest prop you can.** `EmployeeAssignments` doesn't need the whole employee — just the history array. Narrow props = clearer components.
- **State lives where the actions are.** `EmployeeShifts` owns `shiftList` because it's the one adding and removing shifts. Pushing that state up to `Employee` would make the parent re‑render on every keystroke in the form.
- **`useEffect` with `[dep]` runs again when `dep` changes.** Here, a new `employeeId` triggers a re‑fetch.
- **Immutable updates.** Use `[...arr, newItem]` and `arr.filter(...)` instead of `push` or `splice` — React compares references, not contents, to decide whether to re‑render.
- **Controlled inputs.** `value={date}` + `onChange={...setDate}` is React's standard form pattern. The value on screen is always whatever state says it is, which makes validation, resets, and "Saving…" labels trivial.
- **Early returns keep render code flat.** Guard against `loading` and `error` at the top, then write the happy‑path JSX without nested `if`s.
