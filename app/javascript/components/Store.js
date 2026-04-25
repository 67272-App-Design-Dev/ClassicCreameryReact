import React from "react";
// import PropTypes from "prop-types";
import { get } from "../api";
import StoreOverview from "./StoreOverview";
import Assignments from "./Assignments";
import Shifts from "./Shifts"


function Store({ storeId }) {
  const [store, setStore] = React.useState();

  // load investigation data
  React.useEffect(() => {
    get(`/v1/stores/${storeId}`).then((response) => {
      console.log(response);
      setStore(response);
    });
  }, [storeId, setStore]);

  if (!store) {
    return <>loading...</>;
  }

  const storeData = store.data.attributes;

  return (
    <>
      <h4>
        Store #{store.data.id}: {storeData.name}
      </h4>

      <div className="row mt-3">
        <div className="col-12 col-lg-6">
          {/* Left column: Store Overview and Employees stacked */}
          <div className="mt-2">
            <StoreOverview store={store} />
          </div>
          <div className="mt-2">
            <Assignments
              assignments={storeData.list_current_assignments}
              storeId={storeId}
            />
          </div>
        </div>
        <div className="col-12 col-lg-6 mt-2">
          {/* Right column: Shifts */}
          <Shifts shifts={storeData.shifts_today} />
        </div>
      </div>
      
    </>
  );
}

// Store.propTypes = {
//   storeId: PropTypes.string.isRequired,
// };
export default Store;