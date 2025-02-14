import React, { createContext, useReducer } from "react";
import UserReducer, { initialUserState } from "./UserReducer/reducer";
import { User } from "../models/user.model";

export const UserContext = createContext({
    userState: initialUserState,
    userDispatch: ({type, payload}: {type: string, payload: any}) => {}
})

const UserContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [userState, userDispatch] = useReducer(UserReducer, initialUserState)

    const value = {
        userState,
        userDispatch
    }

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export default UserContextProvider;


