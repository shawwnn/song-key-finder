export function isEditableSetlistDate(serviceDate: string) {
  const today = new Date();
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  return serviceDate.slice(0, 10) >= date;
}
