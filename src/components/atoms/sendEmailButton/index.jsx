/** @format */

import { Fragment } from "react";
import { MdMailOutline } from "react-icons/md";
import Link from "../link";

const SendEmailButton = ({
  label = "Contact Email",
  size = 20,
  color = "#FFF",
  email = "",
}) => {
  return (
    <Fragment>
      <Link
        className={
          "!w-fit !h-fit flex items-center justify-center !whitespace-nowrap gap-2 px-6 py-0.5 bg-c_primary rounded-full !no-underline !text-white"
        }
        href={`mailto:${email}`}
      >
        <MdMailOutline size={size} color={color} />
        {label}
      </Link>
    </Fragment>
  );
};

export default SendEmailButton;
