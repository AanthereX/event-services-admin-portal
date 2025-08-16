import React, { Fragment } from "react";
import labels from "../../../locale";
import Heading from "../../atoms/heading";
import Table from "../table";

const PrintSalesReportTable = React.forwardRef(
  ({ data, selectedActivity, renderItem, headers }, ref) => {
    return (
      <Fragment>
        <div ref={ref} className={"!w-full !h-full"}>
          <Heading
            className={
              "!text-center font-outfit_medium md:!text-fs_24 !text-fs_24 !text-c_202224 md:!text-c_202224"
            }
          >
            {selectedActivity?.value === "weekly"
              ? labels.weeklyEarningsRecords
              : selectedActivity?.value === "monthly"
              ? labels.monthlyEarningsRecords
              : labels.yearlyEarningsRecords}
          </Heading>
          <Table
            containerClassName={"!w-full !h-full"}
            tableHeadClassName={"!min-h-[30px] !h-[30px]"}
            headerBgTransparent
            headers={headers}
            listData={data}
            headerClassName={
              "!py-0 !pr-0 !pb-2 !min-h-[40px] !h-[40px] !text-c_606060 !border-b !border-c_9B9B9B"
            }
            renderItem={renderItem}
          />
        </div>
      </Fragment>
    );
  }
);

PrintSalesReportTable.displayName = "PrintSalesReportTable";

export default PrintSalesReportTable;
