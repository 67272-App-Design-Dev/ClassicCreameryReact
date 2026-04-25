import React from "react";
import FormattedDate from "./FormattedDate";


function StoreOverview({ store }) {
  const storeData = store.data.attributes;

  return (
    <>
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Store Overview</h5>
          <p>
            <b>Location:</b> {storeData.address}
          </p>
          <p>
            <b>Total Employees: </b> {storeData.num_current_employees}
          </p>
          <p>
            <b>Current Manager: </b> {storeData.current_manager}
          </p>

          <p>
            <b>Status:</b>
            {storeData.active ? " Active" : " Inactive"}
          </p>

        </div>
      </div>
    </>
  );
}

export default StoreOverview;