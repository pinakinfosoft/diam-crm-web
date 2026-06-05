import { createSlice, PayloadAction } from "@reduxjs/toolkit"

const initialState: any = {
    filterData: "",
}

const stockSearchFilterSlice = createSlice({
    name: "stockSearchFilter",
    initialState,
    reducers: {
        addStockSearchFilterData(state, action: PayloadAction<any>) {
            state.filterData = action.payload;
        },
    },
});

export default stockSearchFilterSlice.reducer
export const { addStockSearchFilterData } = stockSearchFilterSlice.actions
