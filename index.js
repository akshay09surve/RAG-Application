const express = require('express')
const bodyparser = require('body-parser')
// const fs = require('fs')
const multer = require('multer')
const { ObjectId } = require("mongodb");
const { connectMongoDB } = require('./src/DB/MongoDB')
const { initGridFS } = require('./src/General_config/fileUpload')
const { getBucket } = require("./src/General_config/fileUpload");
// const { PDFParse } = require('pdf-parse')
const app = express()

app.use(express.urlencoded({ extended: false }))
app.use(express.json())
app.use(bodyparser.json())
const upload = multer({ storage: multer.memoryStorage() });

//Route to check liveness of server
app.get('/liveness', (req, res) => {
  try {    
    res.status(200).send({
        code: 200,
        Message: 'Application is live',
        Time: new Date()
    })
  } catch (error) {
    res.status(400).send({
        code: 400,
        Message: error.message,
        error,
        Time: new Date()
    })
  }
})

//PDF upload route
app.post('/upload', upload.single("pdfUpload"), async (req, res) => {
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
  
    uploadStream.on("finish", () => {
      res.json({
        message: "File uploaded",
        filename: req.file.originalname,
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
})

//PDF fetch route
app.get("/file/id/:id", async (req, res) => {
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
});

async function StartServer() {
    try {        
      let connectionStatus = await connectMongoDB()
      let fileUploadLive = await initGridFS(connectionStatus)
        if (connectionStatus && fileUploadLive) {   
            const PORT = 3000
            app.listen(PORT, () => {
                console.log(`Server is running on ${PORT}`)
            })
        }
    } catch (error) {
        console.log(error)
    }
}

if (require.main == module) {
    StartServer()
}