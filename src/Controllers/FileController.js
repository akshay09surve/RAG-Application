const { getDBclient } = require("../DB/MongoDB");
const { getBucket } = require("../General_config/fileUpload");
const { ObjectId } = require("mongodb");

const UploadSinglePDF = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send("No file uploaded");
        }
        
        if (req.file.mimetype !== "application/pdf") {
            return res.status(400).send("Only PDF allowed");
        }
    
        const bucket = getBucket()

        const uploadStream = bucket.openUploadStream(req.file.originalname, {
            contentType: req.file.mimetype,
        });
        
        uploadStream.end(req.file.buffer);
    
        uploadStream.on("finish", async () => {
            const DBclient = await getDBclient()

            const fileDoc = {
                filename: req.file.originalname,
                filetype: req.file.mimetype,
                filesize: req.file.size,
                fileId: uploadStream.id,
            }

            await DBclient.collection("Files").insertOne(fileDoc);
            
            res.json({
                message: "File uploaded",
                filename: req.file.originalname,
                filesize: req.file.size,
                fileId: uploadStream.id,
            });
        });
        
        uploadStream.on("error", (err) => {
            res.status(500).send(err.message);
        });
    } catch (error) {
        res.status(400).send({
            code: 400,
            Message: error.message,
            error,
            Time: new Date()
        })
    }
}

const FetchAllPDFMetaData = async (req, res) => {
    try {
        const DBclient = await getDBclient()

        const fileMetaData = await DBclient.collection("Files").find({}).toArray()

        if (fileMetaData && fileMetaData.length > 0) {
            res.status(200).send({
                code: 200,
                Message: 'Successful',
                Data: fileMetaData
            })
        }

    } catch (error) {
        res.status(400).send({
            code: 400,
            Message: error.message,
            Data:[],
            error,
            Time: new Date()
        })
    }
}

const FetchPDFbyID = async (req, res) => {
    try {
        const bucket = getBucket();
        
        const downloadStream = bucket.openDownloadStream(
            new ObjectId(req.params.id)
        );

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": "inline"
        });

        downloadStream.on("error", () => {
            res.status(404).send("File not found");
        });

        downloadStream.pipe(res);
    } catch (error) {
        res.status(400).send({
            code: 400,
            Message: error.message,
            error,
            Time: new Date()
        })
    }
}

module.exports = {UploadSinglePDF, FetchPDFbyID, FetchAllPDFMetaData}