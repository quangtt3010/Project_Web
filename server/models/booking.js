import mongoose from 'mongoose';

const addonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courtId: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    totalPrice: { type: Number, required: true, min: 0 },

    customerName: { type: String, trim: true, maxlength: 100 },
    phone: { type: String, trim: true },
    playerCount: { type: Number, min: 1, max: 50 },
    note: { type: String, trim: true, maxlength: 500 },
    paymentMethod: {
      type: String,
      enum: ['at_court', 'deposit'],
      default: 'at_court',
    },
    addons: { type: [addonSchema], default: [] },

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
  },
  { timestamps: true, id: false, toJSON: { virtuals: true } }
);

bookingSchema.virtual('bookingCode').get(function () {
  return `NS-${this._id.toString().slice(-6).toUpperCase()}`;
});

bookingSchema.index({ courtId: 1, date: 1, startTime: 1 });

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);