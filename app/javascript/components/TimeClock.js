import React from "react";
import { get, put } from "../api";
import FormattedDate from "./FormattedDate";

function TimeClock({ compact = false, onShiftUpdate }) {
  const [shift, setShift] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [actionLoading, setActionLoading] = React.useState(false);

  React.useEffect(() => {
    get("/v1/current_shift")
      .then((response) => {
        setShift(response.data || null);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load shift data.");
        setLoading(false);
      });
  }, []);

  function handleClockIn() {
    setActionLoading(true);
    setError(null);
    put("/v1/clock_in")
      .then((response) => {
        setShift(response.data);
        if (onShiftUpdate) onShiftUpdate(response.data);
        setActionLoading(false);
      })
      .catch((err) => {
        setError(err.error || "Could not start shift. Please try again.");
        setActionLoading(false);
      });
  }

  function handleClockOut() {
    setActionLoading(true);
    setError(null);
    put("/v1/clock_out")
      .then((response) => {
        setShift(response.data);
        if (onShiftUpdate) onShiftUpdate(response.data);
        setActionLoading(false);
      })
      .catch((err) => {
        setError(err.error || "Could not end shift. Please try again.");
        setActionLoading(false);
      });
  }

  if (loading) return <div>Loading...</div>;

  const cardStyle =
    shift?.attributes.status === "pending" ? { backgroundColor: "#f2b24c" } :
    shift?.attributes.status === "started" ? { backgroundColor: "#e8f5e9" } :
    {};

  const card = (
    <div className="card" style={cardStyle}>
      <div className="card-body">
        <h4 className="card-title">Time Clock</h4>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {!shift ? (
          <p className="text-muted">You have no shift scheduled for today.</p>
        ) : (
          <ShiftDisplay
            shift={shift}
            actionLoading={actionLoading}
            onClockIn={handleClockIn}
            onClockOut={handleClockOut}
          />
        )}
      </div>
    </div>
  );

  if (compact) return card;

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-12 col-md-6">
        {card}
      </div>
    </div>
  );
}

function ShiftDisplay({ shift, actionLoading, onClockIn, onClockOut }) {
  const attr = shift.attributes;

  return (
    <>
      <p><b>Employee:</b> {attr.employee}</p>
      <p><b>Store:</b> {attr.store}</p>
      <p><b>Date:</b> {FormattedDate(attr.date)}</p>

      <hr />

      {attr.status === "pending" && (
        <>
          <p><b>Scheduled Start:</b> {attr.start_time}</p>
          <p>
            <b>Status:</b>{" "}
            <span className="badge bg-secondary">Pending</span>
          </p>
          <button
            className="btn btn-success"
            onClick={onClockIn}
            disabled={actionLoading}
          >
            {actionLoading ? "Starting..." : "Start Shift"}
          </button>
        </>
      )}

      {attr.status === "started" && (
        <>
          <p><b>Started At:</b> {attr.start_time}</p>
          <p>
            <b>Status:</b>{" "}
            <span className="badge bg-success">In Progress</span>
          </p>
          <button
            className="btn btn-danger"
            onClick={onClockOut}
            disabled={actionLoading}
          >
            {actionLoading ? "Ending..." : "End Shift"}
          </button>
        </>
      )}

      {attr.status === "finished" && (
        <>
          <p><b>Started At:</b> {attr.start_time}</p>
          <p><b>Ended At:</b> {attr.end_time}</p>
          <p>
            <b>Status:</b>{" "}
            <span className="badge bg-primary">Complete</span>
          </p>
          <p className="text-muted mt-2">Your shift is complete. Have a great day!</p>
        </>
      )}
    </>
  );
}

export default TimeClock;
