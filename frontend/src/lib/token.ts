export const getToken = () => {
  if (typeof document === "undefined") return "";

  const cookies = document.cookie.split("; ");
  const cookie = cookies.find((item) => item.startsWith("token="));

  return cookie?.replace("token=", "") ?? "";
};
