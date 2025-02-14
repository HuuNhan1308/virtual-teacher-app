import { CLEAR_ALL_USER, SET_ALL_USER, SET_EMAIL, SET_FULLNAME, SET_LEVEL } from "./constants";
import { User } from "../../models/user.model";

export const initialUserState: User = {
    id: 0,
    username: '',
    email: '',
    fullname: '',
    level: 0
}

const UserReducer = (state = initialUserState, action: any) => {
    switch (action.type) {
        case SET_ALL_USER:
            return {
                ...state,
                ...action.payload
            }
        case SET_EMAIL:
            return {
                ...state,
                email: action.payload
            }
        case SET_FULLNAME:
            return {
                ...state,
                fullname: action.payload
            }
        case SET_LEVEL:
            return {
                ...state,
                level: action.payload
            }
        case CLEAR_ALL_USER:
            return { ...initialUserState }
        default:
            return state
    }
}

export default UserReducer;
