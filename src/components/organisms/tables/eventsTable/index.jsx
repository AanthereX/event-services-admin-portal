/** @format */

import React from "react";
import labels from "../../../../locale";
import ToggleSwitch from "../../../atoms/toggleSwitch";
import Table from "../../../organisms/table";
import UserImage from "../../../atoms/userImage";
import Button from "../../../atoms/button";
import { Icons } from "../../../../assets/icons";
import { useNavigate } from "react-router-dom";
import { DynamicRoutes } from "../../../../constants";
import ButtonBadgeList from "../../../molecules/buttonBadgelist";
const { ChevronRight, DefaultAvatar } = Icons;

const EventsTable = ({
  pageData = {},
  setEdit = () => {},
  setShowDeleteModal = () => {},
  search,
  setSearch,
  loading,
  setLoading,
  events,
  setEvents,
  count,
  setCount,
  value,
  getData = () => {},
  onStatusChange = () => {},
}) => {
  const navigate = useNavigate();
  return (
    <Table
      headers={labels?.eventHeader}
      notFoundTitle={labels?.eventNotFound}
      notFoundDescription={labels?.eventNotFoundDescription}
      loading={loading}
      listData={events}
      pageData={pageData}
      getData={getData}
      headerClassName={"!text-c_454545 !font-outfit_light"}
      renderItem={(item, index, pageNumber) => {
        return (
          <tr
            className={
              "!rounded-md min-w-48 text-c_121212 text-[14px] font-outfit_medium border-b-[0.6px] border-c_D4D4D4 last:border-0"
            }
            key={item?.id}
          >
            <td
              className={"pl-8 py-2 font-outfit_medium text-c_202224 !min-w-24"}
            >
              <div className={"flex items-center gap-2"}>
                <span className={"md:pr-0 pr-4"}>
                  {item?.name ?? labels.notAvailable}
                </span>
              </div>
            </td>
            <td className={"min-w-48 px-3 py-2"}>
              <div className={"flex items-center gap-2"}>
                <UserImage image={item?.user?.image ?? DefaultAvatar} />
                <span className={"md:pr-0 pr-4"}>
                  {item?.user?.fullName ?? labels.notAvailable}
                </span>
              </div>
            </td>
            <td
              className={
                "min-w-fit px-3 truncate py-2 font-outfit_regular text-c_202224"
              }
            >
              <div className="flex items-start justify-start flex-wrap py-2 gap-2">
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
                "min-w-40 px-3 truncate py-2 font-outfit_medium text-c_202224"
              }
            >
              {!!item?.startTime && !!item?.endTime
                ? `${item?.startTime} - ${item?.endTime}`
                : labels.notAvailable}
            </td>
            <td
              className={
                "min-w-20 px-3 capitalize truncate py-2 font-outfit_medium text-c_202224"
              }
            >
              {item?.eventType ?? labels.notAvailable}
            </td>

            <td className={`min-w-20 px-3 py-2 font-outfit_medium capitalize`}>
              <ToggleSwitch
                status={!!item?.visibility ? true : false}
                onStatusChange={() => onStatusChange(item?.id)}
              />
            </td>

            <td className={"min-w-20 px-3 min-h-full py-4 gap-2"}>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() =>
                    navigate(`${DynamicRoutes.EVENTSDETAILS}/${item?.id}`, {
                      state: {
                        data: item,
                      },
                    })
                  }
                  img={ChevronRight}
                  imgClassName={"!w-[14px] !h-[14px]"}
                  className={
                    "!w-6 !h-6 flex justify-center items-center !bg-transparent !p-0"
                  }
                />
              </div>
            </td>
          </tr>
        );
      }}
    />
  );
};

export default EventsTable;
