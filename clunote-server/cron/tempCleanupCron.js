const cron = require("node-cron");
const TempFiles = require("../models/TempFilesService");

const schedule = "0 */3 * * *";
const timezone = "UTC";

const runTempCleanup = async () => {
  console.log(`Temp cleanup started - (${timezone})`);

  try {
    const deleted = await TempFiles.deleteExpired();
    console.log(`Temp cleanup completed. Deleted ${deleted} expired file(s).`);
  } catch (err) {
    console.error("Temp cleanup failed:", err);
  }
};

const startTempCleanupCron = async () => {
  await runTempCleanup();
  return cron.schedule(schedule, runTempCleanup, {
    timezone,
  });
};

module.exports = {
  runTempCleanup,
  startTempCleanupCron,
};
