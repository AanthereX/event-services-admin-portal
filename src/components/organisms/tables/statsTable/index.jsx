/** @format */

import Table from "../../../organisms/table";
import { Icons } from "../../../../assets/icons";
import labels from "../../../../locale";
import UserImage from "../../../atoms/userImage";
import Button from "../../../atoms/button";
import { useNavigate } from "react-router-dom";
import { formatNumberToUSLocale } from "../../../../utils";
import { DynamicRoutes } from "../../../../constants";

const { ChevronRight } = Icons;

const StatsTable = ({
  pageData = {},
  header = [],
  earnings = [],
  filter = "",
  type = "",
  getData = () => {},
  loading,
}) => {
  const navigate = useNavigate();
  return (
    <div>
      <Table
        headers={header}
        notFoundTitle={labels?.noVendorsAddedYet}
        notFoundDescription={labels?.vendorNotFoundDescription}
        listData={earnings}
        loaderContainerClassName={"!h-[300px]"}
        filter={filter}
        loading={loading}
        getData={getData}
        pageData={pageData}
        headerClassName={"!text-c_454545 !font-outfit_light"}
        renderItem={(item, index, pageNumber) => {
          return (
            <tr
              className={
                "!rounded-md min-w-48 text-c_121212 text-[14px] font-outfit_medium border-b-[0.6px] border-c_D4D4D4 last:border-0"
              }
              key={item?.service_id || item?.id}
            >
              <td className={"pl-8 min-w-48 px-3 py-2"}>
                <div
                  className={
                    "flex justify-start items-center gap-3 font-medium text-c_202224"
                  }
                >
                  <span
                    className={
                      "font-outfit_medium whitespace-nowrap text-black"
                    }
                  >
                    {item?.service_name || item?.name || labels.notAvailable}
                  </span>
                </div>
              </td>
              <td
                className={
                  "py-2 px-3 font-outfit_medium text-c_202224 !min-w-28"
                }
              >
                <div className={"flex justify-start items-center gap-2"}>
                  <UserImage image={item?.userImage || Icons.DefaultAvatar} />
                  <span className={"whitespace-nowrap"}>
                    {item?.userName || labels.notAvailable}
                  </span>
                </div>
              </td>
              <td
                className={
                  "min-w-20 px-3 whitespace-nowrap py-2 font-outfit_medium text-c_202224"
                }
              >
                {item?.bookingCount || labels.notAvailable}
              </td>
              <td
                className={
                  "min-w-20 px-3 py-2 font-outfit_medium text-c_202224"
                }
              >
                {`${formatNumberToUSLocale(Number(item?.totalRevenue))} ${
                  labels.omanCurrency
                }` || labels.notAvailable}
              </td>
              <td
                className={
                  "min-w-20 px-3 min-h-[100%] py-4 gap-2 flex items-center"
                }
              >
                <Button
                  onClick={() =>
                    navigate(`${DynamicRoutes.STATSDETAILS}/${item?.service_id ?? item?.id}`, {
                      state: {
                        ...item,
                        isServiceOrVenue: type,
                      },
                    })
                  }
                  img={ChevronRight}
                  imgClassName={"!w-[14px] !h-[14px]"}
                  className={`!w-6 !h-6 flex justify-center items-center !bg-transparent !p-0`}
                />
              </td>
            </tr>
          );
        }}
      />
    </div>
  );
};

export default StatsTable;
