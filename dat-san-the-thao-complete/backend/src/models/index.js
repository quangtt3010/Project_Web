const User = require('./User');
const Court = require('./Court');
const Booking = require('./Booking');

User.hasMany(Court, { foreignKey: 'owner_id', as: 'courts' });
Court.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Court.hasMany(Booking, { foreignKey: 'court_id', as: 'bookings' });
Booking.belongsTo(Court, { foreignKey: 'court_id', as: 'court' });

module.exports = { User, Court, Booking };
