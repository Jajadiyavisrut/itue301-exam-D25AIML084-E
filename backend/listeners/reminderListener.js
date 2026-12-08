const { setTimeout: wait } = require('node:timers/promises');
const appointmentEvents = require('../events/appointmentEvents');

async function sendReminder({ appointmentNo }) {
  try {
    console.log(`[REMINDER] start [${new Date().toISOString()}] ${appointmentNo}`);
    await wait(2000);
    console.log(`[REMINDER] done [${new Date().toISOString()}] ${appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] error [${new Date().toISOString()}] ${appointmentNo}`, error.name);
  }
}

function registerReminderListener() {
  if (!appointmentEvents.listeners('appointment-booked').includes(sendReminder)) {
    appointmentEvents.on('appointment-booked', sendReminder);
  }
}

module.exports = registerReminderListener;
