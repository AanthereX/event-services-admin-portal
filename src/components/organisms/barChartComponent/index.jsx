/** @format */

import React, { forwardRef } from "react";
import { Bar } from "react-chartjs-2";

const BarChartComponent = forwardRef(({ options, data }, ref) => {
  return (
    <div ref={ref} className={"!h-full !w-full"}>
      <Bar options={options} data={data} />
    </div>
  );
});

BarChartComponent.displayName = "BarChartComponent";
export default BarChartComponent;
