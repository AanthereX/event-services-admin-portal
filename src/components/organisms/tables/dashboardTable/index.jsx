/** @format */

import React from "react";
import labels from "../../../../locale";
import moment from "moment";
import { Icons } from "../../../../assets/icons";
import Button from "../../../atoms/button";
import Table from "../../table";
import ButtonBadgeList from "../../../molecules/buttonBadgelist";
import { useNavigate } from "react-router-dom";
import { DynamicRoutes } from "../../../../constants";
import UserImage from "../../../atoms/userImage";

const DashboardTable = ({
  pageData = {},
  setEdit = () => {},
  setShowDeleteModal = () => {},
  search,
  setSearch,
  loading,
  setLoading,
  events,
  setEvents = () => {},
  count,
  setCount,
  value,
  getData = () => {},
  onStatusChange = () => {},
}) => {
  const navigate = useNavigate();
  const { ChevronRight } = Icons;

  return (
    <div>
      <Table
        headers={labels?.dashboardTableHeaderData}
        notFoundTitle={labels?.noEventsFound}
        notFoundDescription={labels?.noEventsDescription}
        loading={loading}
        listData={events}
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
              <td
                className={
                  "px-8 py-2 font-outfit_regular text-c_202224 !min-w-24"
                }
              >
                <div className={"flex items-center gap-2"}>
                  <span className={"md:pr-0 pr-4"}>{`${
                    item?.name ?? labels.notAvailable
                  }`}</span>
                </div>
              </td>
              <td className="min-w-48 px-3 py-2">
                <div className="flex items-center gap-2">
                  <UserImage image={item?.user?.image || Icons.DefaultAvatar} />
                  <span className="md:pr-0 pr-4">
                    {item?.user
                      ? `${item?.user?.fullName}`
                      : labels.notAvailable}
                  </span>
                </div>
              </td>
              <td
                className={
                  "min-w-fit px-3 truncate py-2 font-outfit_regular text-c_202224"
                }
              >
                <div className="flex flex-row items-start justify-start flex-wrap py-2 gap-2">
                  {!!item?.venueBooking?.length
                    ? item?.venueBooking
                        ?.find((val) => val)
                        ?.venueBookingDetails?.map((item) => {
                          return (
                            <ButtonBadgeList
                              key={item?.id}
                              data={item?.venueAvailability?.date ?? []}
                              btnClassName={
                                "!min-h-[22px] !text-fs_14 !px-[6px] !py-[4px]"
                              }
                            />
                          );
                        })
                    : labels.notAvailable}
                </div>
              </td>
              <td
                className={
                  "px-3 py-4 gap-2 h-full flex items-center justify-start"
                }
              >
                <Button
                  onClick={() =>
                    navigate(`${DynamicRoutes.EVENTSDETAILS}/${item?.id}`, {
                      state: {
                        data: item,
                      },
                    })
                  }
                  img={ChevronRight}
                  imgClassName={"!w-3 !h-3"}
                  className={
                    "!w-5 !h-5 flex justify-center items-center !bg-transparent"
                  }
                />
              </td>
            </tr>
          );
        }}
      />
    </div>
  );
};

export default DashboardTable;
