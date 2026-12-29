export const emptyLocation = {
  stateId: "",
  stateName: "",
  cityId: "",
  cityName: "",
  areaId: "",
  areaName: "",
};

export const isLocationComplete = (l) => !!(l.stateId && l.cityId && l.areaId);

// Fields saved on the customer document
export const locationToFields = (l) => ({
  state_id: l.stateId,
  city_id: l.cityId,
  area_id: l.areaId,
  state_name: l.stateName,
  city_name: l.cityName,
  area_name: l.areaName,
  location: `${l.areaName}, ${l.cityName}`,
});

export const fieldsToLocation = (d) => ({
  stateId: d.state_id || "",
  stateName: d.state_name || "",
  cityId: d.city_id || "",
  cityName: d.city_name || "",
  areaId: d.area_id || "",
  areaName: d.area_name || "",
});