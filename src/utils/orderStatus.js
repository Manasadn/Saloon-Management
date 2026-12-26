// Returns the label and colour class for an order
export function getStatus(o) {
  if (o.order_status === "CA") return { label: "Cancelled", cls: "st-red" };
  if (o.order_status === "CP") return { label: "Completed", cls: "st-green" };

  if (o.request_status === "RJ") {
    return { label: "Declined by salon", cls: "st-red" };
  }
  if (o.request_status === "AC") {
    return o.payment_status === "PAID"
      ? { label: "Confirmed", cls: "st-green" }
      : { label: "Accepted, payment pending", cls: "st-orange" };
  }
  if (o.request_status === "RS") {
    return { label: "Waiting for salon", cls: "st-orange" };
  }
  return { label: "Choose a salon", cls: "st-grey" };
}