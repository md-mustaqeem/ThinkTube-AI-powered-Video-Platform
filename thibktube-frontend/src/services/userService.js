import API from "./api";

//  REGISTER (file + data)
export const createUser = (formData) => {
  return API.post("/users/save", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

//  LOGIN (simple JSON)
export const loginUser = (data) => {
  return API.post("/users/login", data);
};

//  CHANNEL CREATE (file + data)
export const createChannel = (formData) => {
  return API.post("/channels/create", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
