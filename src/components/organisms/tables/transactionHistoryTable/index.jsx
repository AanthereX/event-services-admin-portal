/** @format */

import Button from "../../../atoms/button";
import { Icons } from "../../../../assets/icons";
import labels from "../../../../locale";
import UserImage from "../../../atoms/userImage";
import Table from "../../../organisms/table";
import { useNavigate } from "react-router-dom";
import { DynamicRoutes } from "../../../../constants";
import moment from "moment";
import {
  checkTransactionsStatus,
  formatNumberToUSLocale,
  returnStatusColor,
} from "../../../../utils";

const TransactionHistoryTable = ({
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

  return (
    <div>
      <Table
        headers={labels?.transactionHeader}
        notFoundTitle={labels?.noRequestFound}
        notFoundDescription={labels?.noRequestDescription}
        loading={loading}
        listData={transactions}
        pageData={pageData}
        getData={getData}
        headerClassName={"!text-c_454545 !font-outfit_light"}
        renderItem={(item, index, pageNumber) => {
          return (
            <tr
              className="!rounded-md min-w-48 text-c_121212 text-[14px] font-outfit_regular border-b-[0.6px] border-c_D4D4D4 last:border-0"
              key={item?.id}
            >
              <td className={`px-8 py-2 font-outfit_regular text-c_202224`}>
                <div className="flex items-center gap-2">
                  <span className="md:pr-0 pr-4">{`${item?.requestId}`}</span>
                </div>
              </td>
              <td className="min-w-20 px-3 py-2">
                <span className="font-outfit_regular truncate text-black">
                  {item?.eventName}
                </span>
              </td>
              <td
                className={`min-w-20 px-3 py-2 font-outfit_regular text-c_202224`}
              >
                <div className={"flex items-center gap-2"}>
                  <UserImage />
                  <span
                    className={"md:pr-0 pr-4"}
                  >{`${item?.provider?.name}`}</span>
                </div>
              </td>
              <td className="min-w-20 px-3 py-2">
                <div
                  onClick={() => {}}
                  className="cursor-pointer flex justify-start items-center gap-3 font-medium  text-c_202224"
                >
                  <span className="font-outfit_regular truncate text-black">
                    {`${formatNumberToUSLocale(item?.total)} ${
                      labels.omanCurrency
                    }`}
                  </span>
                </div>
              </td>
              <td className="min-w-20 px-3 truncate py-2 font-outfit_regular text-c_202224">
                {moment(item?.createdAt).format("DD-MM-YYYY")}
              </td>
              <td
                className={`min-w-20 px-3 truncate py-2 font-outfit_regular ${returnStatusColor(
                  item?.status,
                )}`}
              >
                {checkTransactionsStatus(item?.status, labels)}
              </td>

              <td
                className={`min-w-20 px-3 py-2 font-outfit_regular capitalize`}
              >
                <div className={"flex items-center gap-1"}>
                  <Button
                    onClick={() =>
                      navigate(
                        `${DynamicRoutes.TRANSACTIONDETAILS}/${item?.id}`,
                        {
                          state: {
                            ...item,
                          },
                        },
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

export default TransactionHistoryTable;
