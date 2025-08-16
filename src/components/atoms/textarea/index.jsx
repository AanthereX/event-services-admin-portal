/**
 * eslint-disable react/prop-types
 *
 * @format
 */

export default function TextArea({
  name,
  value,
  label = null,
  onChange,
  placeholder,
  required,
  error,
  loading,
  selected,
  disabled,
  errorText,
  autoComplete = "off",
  type = "text",
  col,
  className = "",
  row,
  ...props
}) {
  return (
    <div className={"w-full flex flex-col items-start justify-center"}>
      {!!label && (
        <div className={"text-start mt-1 mb-2"}>
          <label
            className={
              "text-c_747474 font-outfit_regular select-none leading-[20px] text-fs_14"
            }
          >
            {label}
          </label>
        </div>
      )}
      <textarea
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`rounded-[10px] border-[0.8px] !resize-none border-c_D1D1D1 ${className} ${
          error && "border border-c_FF3333 font-general_regular font-normal"
        }`}
        required={required}
        disabled={disabled || loading}
        name={name}
        id={name}
        aria-autocomplete={"none"}
        autoComplete={autoComplete}
        autoFocus={false}
        rows={row}
        cols={col}
        {...props}
      />
      {error && <p className={"text-c_FF3333 text-fs_12"}>{errorText}</p>}
    </div>
  );
}
