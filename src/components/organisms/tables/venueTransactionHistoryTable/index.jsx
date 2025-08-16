/** @format */

import Button from "../../../atoms/button";
import { Icons } from "../../../../assets/icons";
import labels from "../../../../locale";
import UserImage from "../../../atoms/userImage";
import Table from "../../../organisms/table";
import { useNavigate } from "react-router-dom";
import { DynamicRoutes } from "../../../../constants";
import {
  checkTransactionsStatus,
  kFormatter,
  returnStatusColor,
} from "../../../../utils";
import moment from "moment";

const VenueTransactionHistoryTable = ({
  pageData = {},
  search,
  setSearch,
  loading,
  setLoading,
  transactions,
  setAllTransactions,
  count,
  setCount,
  value,
  getData = () => {},
  onStatusChange = () => {},
  type = "",
  date = "",
  paymentStatus = "",
}) => {
  const navigate = useNavigate();
  const {
    ChevronRight,
    EditIcon,
    CrossIcon,
    CheckIcon,
    deleteIconRed,
    deleteIconRedWithoutBg,
  } = Icons;

  const amountAfterSubtractCardAmount = (_amount) => {
    const cardAmount = 20;
    const afterSubtract = Number(_amount) - Number(cardAmount);
    return `${kFormatter(afterSubtract)} ${labels.omanCurrency}`;
  };

  return (
    <div>
      <Table
        headers={labels?.venueTransactionHeader}
        notFoundTitle={labels?.noRequestFound}
        notFoundDescription={labels?.noRequestDescription}
        type={type}
        date={date}
        paymentStatus={paymentStatus}
        loading={loading}
        listData={transactions}
        pageData={pageData}
        getData={getData}
        headerClassName={"!text-c_454545 !font-outfit_light"}
        renderItem={(item, index, pageNumber) => {
          return (
            <tr
              className={
                "!rounded-md min-w-48 text-c_121212 text-[14px] font-outfit_regular border-b-[0.6px] border-c_D4D4D4 last:border-0"
              }
              key={item?.id}
            >
              <td className={"px-8 py-2 font-outfit_regular text-c_202224"}>
                <div className={"flex items-center gap-2"}>
                  <span className={"md:pr-0 pr-4"}>{`${
                    item?.transactionId || labels.notAvailable
                  }`}</span>
                </div>
              </td>
              <td className={"min-w-20 px-3 py-2"}>
                <span className={"font-outfit_regular truncate text-black"}>
                  {item?.venues?.name || labels.notAvailable}
                </span>
              </td>
              <td className={"min-w-20 px-3 py-2"}>
                <span className={"font-outfit_regular truncate text-black"}>
                  {item?.event?.name || labels.notAvailable}
                </span>
              </td>
              <td
                className={
                  "min-w-fit px-3 py-2 font-outfit_regular text-c_202224"
                }
              >
                <div className={"flex items-center gap-2"}>
                  <UserImage
                    image={item?.event?.user?.image || Icons.DefaultAvatar}
                    alt={`${item?.event?.user?.fullName}-avatar`}
                  />
                  <span className={"whitespace-nowrap"}>{`${
                    `${item?.event?.user?.fullName}` || labels.notAvailable
                  }`}</span>
                </div>
              </td>
              <td className={"min-w-20 px-3 py-2"}>
                <div
                  className={
                    "flex justify-start items-center gap-3 font-medium text-c_202224"
                  }
                >
                  <span className={"font-outfit_regular truncate text-black"}>
                    {`${amountAfterSubtractCardAmount(item?.amount)}` ||
                      labels.notAvailable}
                  </span>
                </div>
              </td>
              <td
                className={
                  "min-w-20 px-3 truncate py-2 font-outfit_regular text-c_202224"
                }
              >
                {moment(item?.createdAt).format("DD-MM-YYYY") ||
                  labels.notAvailable}
              </td>
              <td
                className={`min-w-20 px-3 truncate py-2 font-outfit_regular ${returnStatusColor(
                  item?.status
                )}`}
              >
                {checkTransactionsStatus(item?.status, labels)}
              </td>
              <td
                className={"min-w-20 px-3 py-2 font-outfit_regular capitalize"}
              >
                <div className={"flex items-center gap-1"}>
                  <Button
                    onClick={() =>
                      navigate(
                        `${DynamicRoutes.EVENTSDETAILS}/${item?.event?.id}`,
                        {
                          state: {
                            data: item,
                            from: "venue",
                          },
                        }
                      )
                    }
                    img={ChevronRight}
                    imgClassName={"!w-[12px] !h-[12px]"}
                    className={`!w-6 !h-6 flex justify-center items-center !bg-transparent !p-0`}
                  />
                </div>
              </td>
            </tr>
          );
        }}
      />
    </div>
  );
};

export default VenueTransactionHistoryTable;
