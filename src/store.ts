import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import FilterDataReducer from '../src/features/filterData/FilterDataSlice';
import FilterDataPacketReducer from '../src/features/filterData/PacketFilterDataSlice';
import StockSearchFilterReducer from '../src/features/filterData/StockSearchFilterSlice';
import CreditNoteReducer from '../src/features/creditNote/CreditNoteSlice';

const persistConfig = {
    key: "root",
    version: 1,
    storage,
};

const rootReducer = combineReducers({
    filterData: FilterDataReducer,
    filterDataPacket: FilterDataPacketReducer,
    stockSearchFilter: StockSearchFilterReducer,
    creditNote: CreditNoteReducer
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
    reducer: persistedReducer,

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;