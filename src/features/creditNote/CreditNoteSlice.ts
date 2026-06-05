import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CreditNoteData {
    id: string;
    credit_note_number: string;
    credited_amount: string;
    remaining_amount: string;
    issue_date: string;
    status: string;
    reason?: string;
    created_at: string;
    customer: {
        id: string;
        company_name: string;
    };
    original_invoice: {
        id: string;
        invoice_number: string;
    };
}

interface CreditNoteState {
    currentCreditNote: CreditNoteData | null;
    loading: boolean;
    error: string | null;
}

const initialState: CreditNoteState = {
    currentCreditNote: null,
    loading: false,
    error: null,
};

const creditNoteSlice = createSlice({
    name: 'creditNote',
    initialState,
    reducers: {
        setCreditNoteData: (state, action: PayloadAction<CreditNoteData>) => {
            state.currentCreditNote = action.payload;
            state.error = null;
        },
        setCreditNoteLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setCreditNoteError: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
            state.loading = false;
        },
        clearCreditNoteData: (state) => {
            state.currentCreditNote = null;
            state.error = null;
            state.loading = false;
        },
    },
});

export const {
    setCreditNoteData,
    setCreditNoteLoading,
    setCreditNoteError,
    clearCreditNoteData,
} = creditNoteSlice.actions;

export default creditNoteSlice.reducer;
