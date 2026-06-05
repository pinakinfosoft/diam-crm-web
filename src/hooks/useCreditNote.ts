import { useAppDispatch, useAppSelector } from './redux';
import { 
    setCreditNoteData, 
    setCreditNoteLoading, 
    setCreditNoteError, 
    clearCreditNoteData 
} from '../features/creditNote/CreditNoteSlice';

export const useCreditNote = () => {
    const dispatch = useAppDispatch();
    const { currentCreditNote, loading, error } = useAppSelector(state => state.creditNote);

    const storeCreditNote = (creditNoteData: any) => {
        dispatch(setCreditNoteData(creditNoteData));
    };

    const setLoading = (isLoading: boolean) => {
        dispatch(setCreditNoteLoading(isLoading));
    };

    const setError = (errorMessage: string) => {
        dispatch(setCreditNoteError(errorMessage));
    };

    const clearCreditNote = () => {
        dispatch(clearCreditNoteData());
    };

    return {
        currentCreditNote,
        loading,
        error,
        storeCreditNote,
        setLoading,
        setError,
        clearCreditNote,
    };
};
