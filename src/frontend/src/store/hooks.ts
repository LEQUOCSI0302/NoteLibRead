import { useDispatch, useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import type { RootState, AppDispatch } from "./store";

// Hai hook có kiểu dùng thay cho useDispatch/useSelector gốc ở mọi component:
// useAppSelector biết rõ state có những ngăn nào, useAppDispatch gửi được cả thunk.
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
