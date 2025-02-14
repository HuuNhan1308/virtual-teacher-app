import { decode as atob, encode as btoa } from "base-64";
import { jwtDecode, JwtPayload } from "jwt-decode";
if (!global.btoa) {
  global.btoa = btoa;
}
if (!global.atob) {
  global.atob = atob;
}

export interface CustomJwtPayload extends JwtPayload {
    id: string;
    email: string;
    fullname: string;
    level: number;
}

export const checkExpiredToken = (token: string) => {
  const decodedToken: CustomJwtPayload = jwtDecode(token);
  const dateNow = Date.now() / 1000;

  if (decodedToken.exp && decodedToken?.exp < dateNow) return true;
  else return false;
};

export const checkNearExpiredToken = (token: string) => {
  const decodedToken: CustomJwtPayload = jwtDecode(token);
  const dateNow = Date.now() / 1000;

  if (decodedToken.exp && decodedToken?.exp - dateNow < 60) return true;
  else return false;
};


export const decodeToken = (token: string) => {
  const decodedToken: CustomJwtPayload = jwtDecode(token);
  return decodedToken.id;
};