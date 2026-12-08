const defaultWorkingHours = { start: '09:00', end: '13:00' };
const timeSlots = Array.from({ length: 48 }, (_, index) =>
  String(Math.floor(index / 2)).padStart(2, '0') + (index % 2 ? ':30' : ':00'));
const closingTimes = [...timeSlots, '24:00'];

function validWorkingHours(hours) {
  return !!hours && timeSlots.includes(hours.start) && closingTimes.includes(hours.end) && hours.start < hours.end;
}

function slotsFor({ start, end } = defaultWorkingHours) {
  return timeSlots.filter(slot => slot >= start && slot < end);
}

module.exports = { defaultWorkingHours, timeSlots, closingTimes, validWorkingHours, slotsFor };
