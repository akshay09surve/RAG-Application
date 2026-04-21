const { MongoClient } = require('mongodb');
const { MONGODB_URL } = require('../../config');
require('dotenv').config()

const uri = MONGODB_URL;

let db 

async function connectMongoDB(dbName='') {
    try {
        const client = new MongoClient(uri)
        await client.connect();
        db = dbName ? client.db(dbName) : client.db()
        console.log(typeof db, db.constructor.name);
        console.log('MongoDB connected successfully.')
        return db
    } catch (err) {
        console.error("MongoDB connection error:", err);
        return false
    }
}

async function getDBclient() {
    if (!db) {
        db = await connectMongoDB()
        return db
    }
    return db;
}

module.exports = {connectMongoDB,getDBclient}