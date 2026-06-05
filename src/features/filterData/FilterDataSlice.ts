import { createSlice, PayloadAction } from "@reduxjs/toolkit"

const initialState: any = {
    filterData: "",
}

const filterDataSlice = createSlice({
    name: "filterData",
    initialState,
    reducers: {
        addFilterDataData(state, action: PayloadAction<any>) {
            state.filterData = action.payload;
        },
    },
});

export default filterDataSlice.reducer
export const { addFilterDataData } = filterDataSlice.actions
