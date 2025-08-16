/** @format */

import Paragraph from "../../atoms/paragraph";
import { Icons } from "../../../assets/icons";
import labels from "../../../locale";
import Button from "../../atoms/button";
import { CardTypes } from "../../../constants";
import Image from "../../atoms/image";
import { kFormatter } from "../../../utils";
const { ChevronRightLight } = Icons;

const InvitationsCard = ({
  _unqkey,
  data,
  onNextClick,
  pageData,
  isLoading = false,
  footerVisible = true,
  headingClassname = "",
  containerClassname = "",
  locationHeadingClassname = "",
  iconsTextClassname = "",
  showMonetaryGiftModal,
  setShowMonetaryGiftModal = () => {},
  imageCardHeight = "!h-[150px]",
  totalMonetaryGiftCount,
  invitationCard = false,
}) => {
  return (
    <div
      key={_unqkey}
      className={`p-3 rounded-[14px] ${
        footerVisible ? "border-c_E4DFDF border" : ""
      }`}
    >
      <Image
        src={data?.invitation_image || data?.image}
        alt={"image"}
        className={`${
          data?.type === CardTypes.UPLOAD ||
          data?.invitation_type === CardTypes.UPLOAD
            ? `!w-full ${imageCardHeight}`
            : `!w-full ${imageCardHeight}`
        } text-white !p-0 rounded-[14px] ${containerClassname}`}
      />

      {footerVisible ? (
        <div className={"flex items-center gap-1 justify-between pt-3"}>
          <div className={"flex flex-col items-start justify-start gap-0"}>
            <Paragraph
              className={
                "text-fs_14 mb-2 whitespace-nowrap font-outfit_medium md:text-fs_14"
              }
            >
              {invitationCard
                ? labels.totalMonetaryGifts
                : labels.totalMonetaryGift}
            </Paragraph>
            <Paragraph
              className={
                "text-fs_14 mb-2 font-outfit_medium whitespace-nowrap md:text-fs_14 text-c_primary"
              }
            >
              {invitationCard &&
              (!!data?.invitation_sendMonetaryGift || !!data?.sendMonetaryGift)
                ? `${kFormatter(data?.amount)} ${labels.omanCurrency}`
                : !invitationCard && !!data?.monetoryGiftCount
                ? `${data?.monetoryGiftCount} `
                : `0 ${labels.omanCurrency}`}
            </Paragraph>
          </div>
          <Button
            disabled={
              !!invitationCard
                ? !data?.amount
                : data?.monetoryGiftCount === 0 ||
                  (isLoading && data?.id === showMonetaryGiftModal?.id) ||
                  (isLoading &&
                    data?.invitation_id ===
                      showMonetaryGiftModal?.invitation_id)
            }
            onClick={() => {
              setShowMonetaryGiftModal({
                ...data,
              });
              onNextClick(1, invitationCard ? data?.invitation_id : data?.id);
            }}
            title={<img src={ChevronRightLight} alt={"right-arrow-icon"} />}
            img={ChevronRightLight}
            isLoading={
              !!invitationCard
                ? isLoading &&
                  data?.invitation_id === showMonetaryGiftModal?.invitation_id
                : isLoading && data?.id === showMonetaryGiftModal?.id
            }
            imgClassName={"!w-[14px] !h-[14px]"}
            className={`!w-8 !h-8 flex items-center bg-c_primary justify-center mb-1`}
          />
        </div>
      ) : null}
    </div>
  );
};

export default InvitationsCard;
