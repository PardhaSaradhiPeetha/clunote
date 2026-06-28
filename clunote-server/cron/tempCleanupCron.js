const cron = require("node-cron");
const TempFiles = require("../models/TempFilesService");

const schedule = "0 */3 * * *";
const timezone = "UTC";

const nowIso = () => new Date().toISOString();

const runTempCleanup = async () => {
  console.log(`[${nowIso()}] cron-job running: temp cleanup`);

  try {
    const deleted = await TempFiles.deleteExpired();
    console.log(`[${nowIso()}] Temp cleanup cron completed. Deleted ${deleted} expired file(s).`);
  } catch (err) {
    console.error(`[${nowIso()}] Temp cleanup cron failed:`, err);
  }
};

const startTempCleanupCron = async () => {
  console.log(`[${nowIso()}] cron-job started: temp cleanup. Schedule: "${schedule}" (${timezone})`);

  await runTempCleanup();

  return cron.schedule(schedule, runTempCleanup, {
    timezone,
  });
};

module.exports = {
  runTempCleanup,
  startTempCleanupCron,
};
