const express = require('express')
const router = express.Router()
const multer = require('multer');
const { UploadSinglePDF, FetchPDFbyID, FetchAllPDFMetaData } = require('../Controllers/FileController');
const upload = multer({ storage: multer.memoryStorage() });


router.post("/upload", upload.single("pdfUpload"), UploadSinglePDF) //Single PDF upload
router.get("/id/:id", FetchPDFbyID); //PDF fetch by ID
router.get("/all", FetchAllPDFMetaData); //Fetch all PDF metadata

module.exports = router