/** @format */

const Link = ({
  href = "#",
  children,
  className = "",
  target = "_blank",
  rel = "noopener noreferrer",
  ...rest
}) => {
  return (
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? rel : undefined}
      className={`text-c_0E73D0 underline hover:text-c_0E73D0 ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
};

export default Link;
