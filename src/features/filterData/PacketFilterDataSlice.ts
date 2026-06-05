import { createSlice, PayloadAction } from "@reduxjs/toolkit"

const initialState: any = {
    filterData: "",
}

const filterDataPacketSlice = createSlice({
    name: "filterData",
    initialState,
    reducers: {
        addFilterPacketDataData(state, action: PayloadAction<any>) {
            state.filterData = action.payload;
        },
    },
});

export default filterDataPacketSlice.reducer
export const { addFilterPacketDataData } = filterDataPacketSlice.actions
