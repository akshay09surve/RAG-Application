const { GridFSBucket } = require("mongodb");
const { getDBclient, connectMongoDB } = require("../DB/MongoDB");

let bucket;

const initGridFS = async (db) => {
    if (!db) {
        db = await connectMongoDB();
    }
    bucket = new GridFSBucket(db, {
        bucketName: "uploads",
    });
    console.log("GridFSBucket initialized");
    return bucket
};

const getBucket = () => {
  if (!bucket) {
      console.log("GridFS not initialized. Call initGridFS first.");
      initGridFS()
  }
  return bucket;
};

module.exports = { initGridFS, getBucket };