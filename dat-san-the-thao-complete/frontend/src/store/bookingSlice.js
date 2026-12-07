import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // { courtId, courtName, sportType, date, startTime, endTime, price }
};

export function makeSlotKey(item) {
  return `${item.courtId}__${item.date}__${item.startTime}__${item.endTime}`;
}

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    toggleSlot(state, action) {
      const slot = action.payload;
      const key = makeSlotKey(slot);
      const idx = state.items.findIndex((i) => makeSlotKey(i) === key);
      if (idx >= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items.push(slot);
      }
    },
    removeSlot(state, action) {
      const key = action.payload;
      state.items = state.items.filter((i) => makeSlotKey(i) !== key);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { toggleSlot, removeSlot, clearCart } = bookingSlice.actions;
export const selectCartItems = (state) => state.booking.items;
export const selectCartCount = (state) => state.booking.items.length;
export const selectCartTotal = (state) =>
  state.booking.items.reduce((sum, item) => sum + Number(item.price || 0), 0);

export default bookingSlice.reducer;
